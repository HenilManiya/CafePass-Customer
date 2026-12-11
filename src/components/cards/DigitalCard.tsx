import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { CafeHeader } from '@/components/CafeHeader';
import { LinearGradient } from '@/components/LinearGradient';
import { Colors } from '@/constants/Colors';
import { Typography } from '@/constants/Typography';
import { useScreenSize } from '@/hooks/useScreenSize';

interface DigitalCardProps {
  item: any;
  index: number;
}

export function DigitalCard({ item, index }: DigitalCardProps) {
  const router = useRouter();
  const { isCompactW, isCompactH } = useScreenSize();
  const isCalendarMode = item?.cafes?.stamp_mode === 'calendar';
  const durationMonths = Math.max(1, Number(item?.cafes?.calendar_duration_months || 1));
  const now = new Date();
  const currentMonthPrefix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const monthStampsCount = (item?.cafes?.calendar_stamps ?? []).filter((s: any) =>
    typeof s?.stamp_date === 'string' && s.stamp_date.startsWith(currentMonthPrefix)
  ).length;

  const punches = item?.punch_count || 0;
  const required = item?.cafes?.max_punches || 10;
  const progress = isCalendarMode
    ? Math.min(Math.max((monthStampsCount / daysInMonth) * 100, 0), 100)
    : Math.min(Math.max((punches / required) * 100, 0), 100);
  const rewards = item?.rewards_available || 0;
  const rewardTitle = item?.cafes?.reward_title || 'Free drink';
  const displayCustomerId = item?.cafes?.cafe_customers?.[0]?.customer_code || null;

  const hasImage = Boolean(item.cafes?.image_url);

  return (
    <View style={styles.cardContainer}>
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={() => router.push(`/cafe/${item.cafe_id}`)}
        style={styles.cardWrapper}
      >
        {hasImage ? (
          <Image
            source={{ uri: item.cafes.image_url }}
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
          <View style={[styles.cardContent, isCompactW && { padding: 14 }]}>
            <View style={[styles.cardHeader, isCompactH && { marginBottom: 12 }]}>
              <CafeHeader 
                variant="small" 
                cafeName={item.cafes?.name} 
                branchName={item.cafes?.branch_name} 
                logoUrl={item.cafes?.logo_url || undefined} 
              />

              <View style={styles.badgesCol}>
                <View style={styles.badgesRow}>
                  {rewards > 0 && (
                    <View style={styles.rewardsBadge}>
                      <Text style={styles.rewardsText}>🎁 {rewards}</Text>
                    </View>
                  )}
                  <View style={styles.punchesBadge}>
                    {isCalendarMode ? (
                      <Text style={styles.punchesText}>{monthStampsCount}<Text style={styles.punchesRequired}>d</Text></Text>
                    ) : (
                      <Text style={styles.punchesText}>{punches}<Text style={styles.punchesRequired}>/{required}</Text></Text>
                    )}
                  </View>
                </View>
                {displayCustomerId && (
                  <Text style={styles.memberIdText}>{displayCustomerId}</Text>
                )}
              </View>
            </View>

            <View style={styles.progressContainer}>
              <View style={styles.progressHeader}>
                <Text style={styles.progressLabel}>
                  {isCalendarMode ? `${durationMonths}M Calendar` : 'Rewards Progress'}
                </Text>
                <Text 
                  style={styles.progressStatusText}
                  numberOfLines={1}
                  ellipsizeMode="tail"
                >
                  {isCalendarMode
                    ? `${monthStampsCount} of ${daysInMonth} days this month`
                    : required - punches <= 0 ? `${rewardTitle} ready!` : `${required - punches} more for ${rewardTitle}`}
                </Text>
              </View>
              
              <View style={styles.progressBarTrack}>
                <View
                  style={[styles.progressBarFill, { width: `${progress}%` }]}
                />
              </View>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  cardContainer: {
    marginBottom: 16,
  },
  cardWrapper: {
    borderRadius: 24,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.dark.primaryMuted,
    backgroundColor: Colors.dark.hex_1c0f0a,
  },
  cardImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
  },
  cardOverlay: {
    width: '100%',
    backgroundColor: Colors.dark.cardOverlay,
  },
  cardOverlaySolid: {
    backgroundColor: 'transparent',
  },
  cardContent: {
    padding: 18,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
    gap: 10,
  },
  badgesCol: {
    alignItems: 'flex-end',
    gap: 4,
  },
  badgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  memberIdText: {
    color: Colors.dark.primary,
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  punchesBadge: {
    backgroundColor: Colors.dark.primaryLight,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Colors.dark.primaryMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  punchesText: {
    color: Colors.dark.text,
    fontWeight: 'bold',
    fontSize: 15,
    fontFamily: Typography.serif,
  },
  punchesRequired: {
    color: Colors.dark.textSecondary,
    fontSize: 12,
  },
  rewardsBadge: {
    backgroundColor: Colors.dark.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Colors.dark.primaryMuted,
  },
  rewardsText: {
    color: Colors.dark.text,
    fontWeight: 'bold',
    fontSize: 12,
  },
  progressContainer: {
    marginTop: 2,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
    marginBottom: 8,
  },
  progressLabel: {
    color: Colors.dark.textSecondary,
    fontWeight: 'bold',
    fontSize: 10,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  progressStatusText: {
    color: Colors.dark.primary,
    fontWeight: 'bold',
    fontSize: 12,
    fontStyle: 'italic',
    flex: 1,
    textAlign: 'right',
  },
  progressBarTrack: {
    height: 8,
    width: '100%',
    backgroundColor: Colors.dark.primaryLight,
    borderRadius: 999,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: Colors.dark.primary,
    borderRadius: 999,
  },
});
