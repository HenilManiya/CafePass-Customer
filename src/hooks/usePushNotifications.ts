import { useEffect, useState } from 'react';
import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import Constants from 'expo-constants';
import {
  fetchVisitedCafeIds,
  saveCustomerPushToken,
  subscribeToCafeOffers,
} from '@/services/cafePassApi';
import { OfferBannerData } from '@/components/ui/OfferNotificationBanner';

if (Platform.OS !== 'web') {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
}

export function usePushNotifications(userId?: string | null) {
  const [liveOffer, setLiveOffer] = useState<(OfferBannerData & { cafeId?: string }) | null>(null);

  useEffect(() => {
    if (!userId || Platform.OS === 'web') return;

    let cancelled = false;
    async function registerToken() {
      try {
        if (Platform.OS === 'android') {
          await Notifications.setNotificationChannelAsync('default', {
            name: 'CafePass Offers',
            importance: 5,
            vibrationPattern: [0, 250, 250, 250],
            lightColor: '#E5A973',
          });
        }

        const { status: existingStatus } = await Notifications.getPermissionsAsync();
        let finalStatus = existingStatus;
        if (existingStatus !== 'granted') {
          const { status } = await Notifications.requestPermissionsAsync();
          finalStatus = status;
        }
        if (finalStatus !== 'granted') return;

        const projectId =
          Constants?.expoConfig?.extra?.eas?.projectId ?? Constants?.easConfig?.projectId;
        const tokenRes = await Notifications.getExpoPushTokenAsync(
          projectId ? { projectId } : undefined
        );
        if (!cancelled && tokenRes?.data && userId) {
          await saveCustomerPushToken(tokenRes.data, userId);
        }
      } catch (err) {
        console.warn('[push] Token registration skipped:', err);
      }
    }

    void registerToken();
    return () => {
      cancelled = true;
    };
  }, [userId]);

  useEffect(() => {
    if (!userId) return;

    let active = true;
    const unsubscribe = subscribeToCafeOffers(async (offer) => {
      if (!active || !offer?.message || !offer?.cafe_id) return;

      const visited = await fetchVisitedCafeIds(userId);
      if (!active || !visited.includes(offer.cafe_id)) return;

      setLiveOffer({
        cafeId: offer.cafe_id,
        cafeName: offer.cafe_name || 'CafePass Partner',
        cafeLogoUrl: offer.cafe_logo_url,
        title: offer.title,
        message: offer.message,
        imageUrl: offer.image_url,
        timeLabel: 'just now',
      });

      if (Platform.OS !== 'web') {
        void Notifications.scheduleNotificationAsync({
          content: {
            title: `CafePass • ${offer.cafe_name || 'CafePass'}: ${offer.title || 'New Offer'}`,
            body: offer.message,
            data: { cafe_id: offer.cafe_id },
            sound: 'default',
          },
          trigger: null,
        }).catch((err) => console.warn('[push] Local notification failed:', err));
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [userId]);

  return {
    liveOffer,
    dismissOffer: () => setLiveOffer(null),
  };
}
