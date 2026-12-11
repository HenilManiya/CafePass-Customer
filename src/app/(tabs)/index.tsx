import { useCallback, useEffect, useState } from 'react';
import { View, FlatList, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuthStore } from '@/context/AuthContext';
import { useScreenSize } from '@/hooks/useScreenSize';
import { fetchCustomerCards } from '@/services/cafePassApi';
import { HomeHeader } from '@/components/ui/HomeHeader';
import { DigitalCard } from '@/components/cards/DigitalCard';
import { EmptyState } from '@/components/ui/EmptyState';

export default function Home() {
  const { session } = useAuthStore();
  const { isCompactH } = useScreenSize();
  const [cards, setCards] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchVisitedCafes = useCallback(async () => {
    const userId = session?.user?.id;
    if (!userId) return;

    try {
      const data = await fetchCustomerCards(userId);
      setCards(data);
    } catch (error: any) {
      console.error('[home] Failed to fetch digital cards:', error.message);
    } finally {
      setLoading(false);
    }
  }, [session?.user?.id]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchVisitedCafes();
    setRefreshing(false);
  };

  useEffect(() => {
    void fetchVisitedCafes();
  }, [fetchVisitedCafes]);

  const renderCard = ({ item, index }: { item: any; index: number }) => (
    <DigitalCard item={item} index={index} />
  );

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <HomeHeader title="Your Cards" />

        <FlatList
          data={cards}
          keyExtractor={(item, index) => item?.id?.toString() || index.toString()}
          renderItem={renderCard}
          contentContainerStyle={[styles.listContent, isCompactH && { paddingTop: 12 }]}
          showsVerticalScrollIndicator={false}
          refreshing={refreshing}
          onRefresh={onRefresh}
          ListEmptyComponent={!loading ? <EmptyState /> : undefined}
        />
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: '4%',
    paddingTop: 16,
    paddingBottom: 120,
  },
});
