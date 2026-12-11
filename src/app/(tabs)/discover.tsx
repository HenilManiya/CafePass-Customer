import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  StyleSheet,
  Platform,
} from 'react-native';
import { openCafeLocation } from '@/utils/linking';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useScreenSize } from '@/hooks/useScreenSize';
import { CAFES_PAGE_SIZE, fetchActiveCafes } from '@/services/cafePassApi';
import { HomeHeader } from '@/components/ui/HomeHeader';
import { LinearGradient } from '@/components/LinearGradient';
import { CafeHeader } from '@/components/CafeHeader';
import { StatusState } from '@/components/ui/StatusState';
import { MapPin, Search, Coffee, X } from '@/components/Icon';
import { Colors } from '@/constants/Colors';

export default function DiscoverCafesScreen() {
  const router = useRouter();
  const { isCompactH } = useScreenSize();

  const [cafes, setCafes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [page, setPage] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(searchQuery.trim()), 350);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const loadCafes = useCallback(
    async (targetPage: number, mode: 'initial' | 'refresh' | 'more', queryText: string) => {
      if (mode === 'initial') setLoading(true);
      else if (mode === 'refresh') setRefreshing(true);
      else setLoadingMore(true);

      try {
        const result = await fetchActiveCafes({
          query: queryText,
          page: targetPage,
          pageSize: CAFES_PAGE_SIZE,
        });
        setPage(targetPage);
        setHasMore(result.hasMore);
        setCafes((prev) => {
          if (targetPage === 0) return result.items;
          const seen = new Set(prev.map((c) => c.id));
          return [...prev, ...result.items.filter((c) => !seen.has(c.id))];
        });
      } catch (err) {
        console.error('[discover] Failed to load cafes:', err);
      } finally {
        if (mode === 'initial') setLoading(false);
        else if (mode === 'refresh') setRefreshing(false);
        else setLoadingMore(false);
      }
    },
    []
  );

  useEffect(() => {
    void loadCafes(0, 'initial', debouncedQuery);
  }, [debouncedQuery, loadCafes]);

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <HomeHeader title="Discover Cafes" />

        <View style={[styles.searchWrapper, isCompactH && { paddingTop: 10 }]}>
          <View style={styles.searchBar}>
            <Search size={18} color={Colors.dark.muted} />
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search cafes, branch, or location..."
              placeholderTextColor={Colors.dark.muted}
              style={[
                styles.searchInput,
                Platform.OS === 'web' ? ({ outlineStyle: 'none' } as any) : null,
              ]}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery('')}>
                <X size={16} color={Colors.dark.muted} />
              </TouchableOpacity>
            )}
          </View>
        </View>

        <FlatList
          data={cafes}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          onEndReached={() => {
            if (!loading && !refreshing && !loadingMore && hasMore) {
              void loadCafes(page + 1, 'more', debouncedQuery);
            }
          }}
          onEndReachedThreshold={0.4}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => loadCafes(0, 'refresh', debouncedQuery)}
              tintColor={Colors.dark.primary}
            />
          }
          ListEmptyComponent={
            <StatusState
              loading={loading}
              icon={<Coffee size={36} color={Colors.dark.primary} />}
              title="No Cafes Found"
              subtitle={
                debouncedQuery
                  ? 'No partner cafes match your search.'
                  : 'Active partner cafes will appear here.'
              }
            />
          }
          ListFooterComponent={
            loadingMore ? (
              <ActivityIndicator size="small" color={Colors.dark.primary} style={styles.footerLoader} />
            ) : undefined
          }
          renderItem={({ item }) => {
            const isCalendar = item.stamp_mode === 'calendar';
            const rewardText = item.reward_title || 'Free Drink';
            const months = Math.max(1, Number(item.calendar_duration_months || 1));
            const hasImage = Boolean(item.image_url);

            return (
              <TouchableOpacity
                activeOpacity={0.9}
                onPress={() => router.push(`/cafe/${item.id}`)}
                style={styles.cardWrapper}
              >
                {hasImage ? (
                  <Image
                    source={{ uri: item.image_url }}
                    style={styles.cardImage}
                    contentFit="cover"
                    cachePolicy="memory-disk"
                    transition={150}
                  />
                ) : (
                  <LinearGradient
                    colors={[Colors.dark.hex_26140b, Colors.dark.hex_1c0f0a]}
                    style={StyleSheet.absoluteFill}
                  />
                )}
                <View style={[styles.cardOverlay, !hasImage && styles.cardOverlaySolid]}>
                  <View style={styles.cardContent}>
                    <View style={styles.cardHeaderRow}>
                      <CafeHeader
                        variant="small"
                        cafeName={item.name}
                        branchName={item.branch_name}
                        logoUrl={item.logo_url || undefined}
                      />
                      <View style={styles.rightHeaderGroup}>
                        <View style={styles.modeBadge}>
                          <Text style={styles.modeBadgeText}>
                            {isCalendar ? `${months}M Plan` : `${item.max_punches || 10} Punches`}
                          </Text>
                        </View>
                        {Boolean(item.location) && (
                          <TouchableOpacity
                            onPress={(e) => {
                              e.stopPropagation?.();
                              openCafeLocation(item.location);
                            }}
                            style={styles.locationIconBtn}
                            hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                          >
                            <MapPin size={12} color={Colors.dark.primary} />
                            <Text style={styles.locationBtnText}>Map ↗</Text>
                          </TouchableOpacity>
                        )}
                      </View>
                    </View>

                    <View style={styles.rewardRow}>
                      <Text style={styles.rewardLabel}>Reward:</Text>
                      <Text style={styles.rewardValue} numberOfLines={1}>
                        {rewardText}
                      </Text>
                    </View>
                  </View>
                </View>
              </TouchableOpacity>
            );
          }}
        />
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safeArea: { flex: 1 },
  searchWrapper: { paddingHorizontal: '4%', paddingTop: 14, paddingBottom: 6 },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.dark.hex_1c0f0a,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.dark.primaryMuted,
    paddingHorizontal: 14,
    height: 46,
    gap: 10,
  },
  searchInput: { flex: 1, color: Colors.dark.text, fontSize: 14 },
  listContent: { paddingHorizontal: '4%', paddingTop: 12, paddingBottom: 120, flexGrow: 1 },
  cardWrapper: {
    borderRadius: 24,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.dark.primaryMuted,
    backgroundColor: Colors.dark.hex_1c0f0a,
    marginBottom: 14,
  },
  cardImage: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, width: '100%', height: '100%' },
  cardOverlay: { width: '100%', backgroundColor: Colors.dark.cardOverlay },
  cardOverlaySolid: { backgroundColor: 'transparent' },
  cardContent: { padding: 18 },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 14,
    gap: 10,
  },
  rightHeaderGroup: {
    flexDirection: 'column',
    alignItems: 'flex-end',
    gap: 6,
  },
  locationIconBtn: {
    flexDirection: 'row',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: Colors.dark.primaryLight,
    borderWidth: 1,
    borderColor: Colors.dark.primaryMuted,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  locationBtnText: { color: Colors.dark.primary, fontSize: 11, fontWeight: '600' },
  modeBadge: {
    backgroundColor: Colors.dark.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Colors.dark.primaryMuted,
  },
  modeBadgeText: { color: Colors.dark.primary, fontSize: 11, fontWeight: 'bold' },
  rewardRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  rewardLabel: { color: Colors.dark.muted, fontSize: 12 },
  rewardValue: { color: Colors.dark.text, fontSize: 13, fontWeight: 'bold', flex: 1 },
  footerLoader: { paddingVertical: 16 },
});

