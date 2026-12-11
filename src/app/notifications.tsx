import { useCallback, useEffect, useState } from 'react';
import { View, FlatList, RefreshControl, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useAuthStore } from '@/context/AuthContext';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { StatusState } from '@/components/ui/StatusState';
import { OfferNotificationBanner } from '@/components/ui/OfferNotificationBanner';
import { Bell } from '@/components/Icon';
import { fetchCafeOffers } from '@/services/cafePassApi';
import { markNotificationsRead } from '@/hooks/useUnreadNotifications';
import { Colors } from '@/constants/Colors';

function formatOfferTime(iso?: string): string {
  if (!iso) return 'now';
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (diffSec < 60) return 'just now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export default function NotificationsScreen() {
  const router = useRouter();
  const { session } = useAuthStore();
  const userId = session?.user?.id;
  const { cafeId, cafeName } = useLocalSearchParams<{ cafeId?: string; cafeName?: string }>();

  const [offers, setOffers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadOffers = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    try {
      const data = await fetchCafeOffers(cafeId, userId);
      setOffers(data);
      if (!isRefresh) void markNotificationsRead(userId, cafeId);
    } catch (err) {
      console.error('[notifications] Failed to load offers:', err);
    } finally {
      if (isRefresh) setRefreshing(false);
      else setLoading(false);
    }
  }, [cafeId, userId]);

  useEffect(() => {
    void loadOffers();
  }, [loadOffers]);

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ScreenHeader title={cafeName ? `${cafeName} Offers` : 'Notifications'} />

        <FlatList
          data={offers}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => loadOffers(true)}
              tintColor={Colors.dark.primary}
            />
          }
          ListEmptyComponent={
            <StatusState
              loading={loading}
              icon={<Bell size={36} color={Colors.dark.primary} />}
              title="No Notifications Yet"
              subtitle={
                cafeName
                  ? `No offers sent by ${cafeName} yet.`
                  : 'Offers from cafes you visit will appear here.'
              }
            />
          }
          renderItem={({ item }) => (
            <OfferNotificationBanner
              offer={{
                cafeName: item.cafe_name || 'CafePass Partner',
                cafeLogoUrl: item.cafe_logo_url,
                title: item.title,
                message: item.message,
                imageUrl: item.image_url,
                timeLabel: formatOfferTime(item.created_at),
              }}
              onPress={() => {
                if (item.cafe_id) {
                  router.push(`/cafe/${item.cafe_id}`);
                }
              }}
            />
          )}
        />
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safeArea: { flex: 1 },
  listContent: { padding: 16, flexGrow: 1 },
});
