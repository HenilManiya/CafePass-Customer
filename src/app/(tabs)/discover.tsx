import { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  Linking,
  StyleSheet,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useAuthStore } from '@/context/AuthContext';
import { fetchActiveCafes } from '@/services/cafePassApi';
import { LinearGradient } from '@/components/LinearGradient';
import { HomeHeader } from '@/components/ui/HomeHeader';
import { CafeHeader } from '@/components/CafeHeader';
import { StatusState } from '@/components/ui/StatusState';
import { MapPin, Search, Coffee, X } from '@/components/Icon';
import { Colors } from '@/constants/Colors';

export default function DiscoverCafesScreen() {
  const router = useRouter();
  const { session, profile, signOut } = useAuthStore();

  const [cafes, setCafes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      const data = await fetchActiveCafes();
      setCafes(data);
    } catch (err) {
      console.error('[discover] Failed to load cafes:', err);
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function init() {
      try {
        const data = await fetchActiveCafes();
        if (!cancelled) setCafes(data);
      } catch (err) {
        console.error('[discover] Failed to load cafes:', err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void init();
    return () => {
      cancelled = true;
    };
  }, []);

  const query = searchQuery.trim().toLowerCase();
  const filteredCafes = !query
    ? cafes
    : cafes.filter((c) =>
        (c.name || '').toLowerCase().includes(query) ||
        (c.branch_name || '').toLowerCase().includes(query) ||
        (c.location || '').toLowerCase().includes(query)
      );

  const userName =
    profile?.name ||
    profile?.full_name ||
    profile?.first_name ||
    session?.user?.user_metadata?.name ||
    session?.user?.user_metadata?.full_name ||
    'Coffee Lover';

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[Colors.dark.background, Colors.dark.hex_2e1911]}
        style={StyleSheet.absoluteFill}
      />
      <SafeAreaView style={styles.safeArea}>
        <HomeHeader title="Discover Cafes" userName={userName} onSignOut={signOut} />

        <View style={styles.searchWrapper}>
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
          data={filteredCafes}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor={Colors.dark.primary}
            />
          }
          ListEmptyComponent={
            <StatusState
              loading={loading}
              icon={<Coffee size={36} color={Colors.dark.primary} />}
              title="No Cafes Found"
              subtitle={
                query
                  ? 'No partner cafes match your search.'
                  : 'Active partner cafes will appear here.'
              }
            />
          }
          renderItem={({ item }) => {
            const isCalendar = item.stamp_mode === 'calendar';
            const rewardText = item.reward_title || 'Free Drink';
            const months = Math.max(1, Number(item.calendar_duration_months || 1));

            return (
              <TouchableOpacity
                activeOpacity={0.9}
                onPress={() => router.push(`/cafe/${item.id}`)}
                style={styles.cardWrapper}
              >
                {item.image_url && (
                  <Image
                    source={{ uri: item.image_url }}
                    style={styles.cardImage}
                    contentFit="cover"
                    cachePolicy="memory-disk"
                    transition={150}
                  />
                )}
                <View style={styles.cardOverlay}>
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
                              const loc = item.location.trim();
                              const url = /^https?:\/\//i.test(loc)
                                ? loc
                                : `https://maps.google.com/?q=${encodeURIComponent(loc)}`;
                              void Linking.openURL(url);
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
  container: { flex: 1, backgroundColor: Colors.dark.background },
  safeArea: { flex: 1 },
  searchWrapper: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 6 },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.dark.shadowLight,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.dark.borderSubtle,
    paddingHorizontal: 14,
    height: 46,
    gap: 10,
  },
  searchInput: { flex: 1, color: Colors.dark.text, fontSize: 14 },
  listContent: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 140, flexGrow: 1 },
  cardWrapper: {
    borderRadius: 28,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.dark.cardBorder,
    backgroundColor: Colors.dark.cardBackground,
    marginBottom: 18,
  },
  cardImage: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, width: '100%', height: '100%' },
  cardOverlay: { width: '100%', backgroundColor: Colors.dark.cardOverlay },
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
    borderRadius: 12,
    backgroundColor: Colors.dark.overlay,
    borderWidth: 1,
    borderColor: Colors.dark.primaryMuted,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  locationBtnText: { color: Colors.dark.primary, fontSize: 11, fontWeight: '600' },
  modeBadge: {
    backgroundColor: Colors.dark.badge,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.dark.primaryMuted,
  },
  modeBadgeText: { color: Colors.dark.primary, fontSize: 11, fontWeight: 'bold' },
  rewardRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  rewardLabel: { color: Colors.dark.muted, fontSize: 12 },
  rewardValue: { color: Colors.dark.text, fontSize: 13, fontWeight: 'bold', flex: 1 },
});

