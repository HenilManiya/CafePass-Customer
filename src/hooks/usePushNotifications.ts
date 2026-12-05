import { useEffect, useState } from 'react';
import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import Constants from 'expo-constants';
import { saveCustomerPushToken, subscribeToCafeOffers } from '@/services/cafePassApi';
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
        if (!cancelled && tokenRes?.data) {
          await saveCustomerPushToken(userId!, tokenRes.data);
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

    const unsubscribe = subscribeToCafeOffers((offer) => {
      if (!offer?.message) return;
      setLiveOffer({
        cafeId: offer.cafe_id,
        cafeName: offer.cafe_name || 'CafePass Partner',
        cafeLogoUrl: offer.cafe_logo_url,
        title: offer.title,
        message: offer.message,
        imageUrl: offer.image_url,
        timeLabel: 'just now',
      });
    });

    return unsubscribe;
  }, [userId]);

  return {
    liveOffer,
    dismissOffer: () => setLiveOffer(null),
  };
}

