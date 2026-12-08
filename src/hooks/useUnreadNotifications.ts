import { useCallback, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from 'expo-router';
import { useAuthStore } from '@/context/AuthContext';
import {
  fetchUnreadOfferCount,
  fetchVisitedCafeIds,
  subscribeToCafeOffers,
} from '@/services/cafePassApi';

const KEY_PREFIX = 'cafepass_notif_seen_';

function storageKey(userId: string, cafeId?: string): string {
  return cafeId ? `${KEY_PREFIX}${userId}_${cafeId}` : `${KEY_PREFIX}${userId}_global`;
}

export async function markNotificationsRead(userId?: string | null, cafeId?: string) {
  if (!userId) return;
  try {
    const nowIso = new Date().toISOString();
    await AsyncStorage.setItem(storageKey(userId, cafeId), nowIso);
  } catch (err) {
    console.warn('[notifications] Failed to save seen timestamp:', err);
  }
}

export function useUnreadNotifications(cafeId?: string) {
  const { session } = useAuthStore();
  const userId = session?.user?.id;
  const [unreadCount, setUnreadCount] = useState(0);

  const refreshUnread = useCallback(async () => {
    if (!userId) {
      setUnreadCount(0);
      return;
    }
    try {
      const sinceIso = await AsyncStorage.getItem(storageKey(userId, cafeId));
      const count = await fetchUnreadOfferCount(sinceIso, cafeId, userId);
      setUnreadCount(count);
    } catch (err) {
      console.warn('[notifications] Failed to refresh unread count:', err);
    }
  }, [userId, cafeId]);

  useFocusEffect(
    useCallback(() => {
      void refreshUnread();
    }, [refreshUnread])
  );

  useEffect(() => {
    if (!userId) return;

    let active = true;
    const unsubscribe = subscribeToCafeOffers(async (offer) => {
      if (!active || !offer?.cafe_id) return;
      if (cafeId && offer.cafe_id !== cafeId) return;

      const visited = await fetchVisitedCafeIds(userId);
      if (active && visited.includes(offer.cafe_id)) {
        setUnreadCount((prev) => prev + 1);
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [userId, cafeId]);

  return { unreadCount, refreshUnread };
}
