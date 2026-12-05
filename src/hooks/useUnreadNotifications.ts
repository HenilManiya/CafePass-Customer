import { useCallback, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from 'expo-router';
import { fetchUnreadOfferCount, subscribeToCafeOffers } from '@/services/cafePassApi';

const KEY_PREFIX = 'cafepass_notif_seen_';

function storageKey(cafeId?: string): string {
  return cafeId ? `${KEY_PREFIX}${cafeId}` : `${KEY_PREFIX}global`;
}

export async function markNotificationsRead(cafeId?: string) {
  try {
    const nowIso = new Date().toISOString();
    await AsyncStorage.setItem(storageKey(cafeId), nowIso);
  } catch (err) {
    console.warn('[notifications] Failed to save seen timestamp:', err);
  }
}

export function useUnreadNotifications(cafeId?: string) {
  const [unreadCount, setUnreadCount] = useState(0);

  const refreshUnread = useCallback(async () => {
    try {
      const sinceIso = await AsyncStorage.getItem(storageKey(cafeId));
      const count = await fetchUnreadOfferCount(sinceIso, cafeId);
      setUnreadCount(count);
    } catch (err) {
      console.warn('[notifications] Failed to refresh unread count:', err);
    }
  }, [cafeId]);

  useFocusEffect(
    useCallback(() => {
      void refreshUnread();
    }, [refreshUnread])
  );

  useEffect(() => {
    const unsubscribe = subscribeToCafeOffers((offer) => {
      if (!cafeId || offer?.cafe_id === cafeId) {
        setUnreadCount((prev) => prev + 1);
      }
    });
    return unsubscribe;
  }, [cafeId]);

  return { unreadCount, refreshUnread };
}

