import { useMemo, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Coffee } from '@/components/Icon';
import { AnimatedBarista } from '@/components/AnimatedBarista';
import { Colors } from '@/constants/Colors';
import { Typography } from '@/constants/Typography';

export interface CalendarStamp {
  id?: string;
  cafe_id?: string;
  customer_id?: string;
  stamp_date: string;
}

interface CalendarStampCardProps {
  calendarContainerRef: any;
  cafeDetails: any;
  card: any;
  calendarStamps: CalendarStamp[];
  rewardsAvailable: number;
  dayCellRefs: any;
  measureDayCell: (dateKey: string) => void;
  dayCoordinates: Record<string, { x: number; y: number }>;
  animatingCalendarStamp: { active: boolean; stampDate: string; stamp: CalendarStamp } | null;
  handleStampHit: () => void;
  handleAnimationComplete: () => void;
}

const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

function formatDateKey(year: number, monthIndex: number, day: number): string {
  const m = String(monthIndex + 1).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${year}-${m}-${d}`;
}

export function CalendarStampCard({
  calendarContainerRef,
  cafeDetails,
  card,
  calendarStamps,
  rewardsAvailable,
  dayCellRefs,
  measureDayCell,
  dayCoordinates,
  animatingCalendarStamp,
  handleStampHit,
  handleAnimationComplete,
}: CalendarStampCardProps) {
  const durationMonths = Math.max(1, Number(cafeDetails?.calendar_duration_months || 1));
  const customerCode = cafeDetails?.cafe_customers?.[0]?.customer_code;

  const now = new Date();
  const todayKey = formatDateKey(now.getFullYear(), now.getMonth(), now.getDate());

  const baseDate = card?.created_at ? new Date(card.created_at) : now;
  const startYear = baseDate.getFullYear();
  const startMonth = baseDate.getMonth();

  const initialOffset = Math.min(
    Math.max((now.getFullYear() - startYear) * 12 + (now.getMonth() - startMonth), 0),
    durationMonths - 1
  );

  const [monthOffset, setMonthOffset] = useState(initialOffset);

  const viewedDate = new Date(startYear, startMonth + monthOffset, 1);

  const viewYear = viewedDate.getFullYear();
  const viewMonth = viewedDate.getMonth();
  const firstWeekday = viewedDate.getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  const stampSet = useMemo(() => {
    const set = new Set<string>();
    calendarStamps.forEach((s) => {
      if (s?.stamp_date) {
        set.add(s.stamp_date.slice(0, 10));
      }
    });
    return set;
  }, [calendarStamps]);

  const { stampedCount, missedCount } = useMemo(() => {
    let stamped = 0;
    let missed = 0;
    for (let day = 1; day <= daysInMonth; day++) {
      const key = formatDateKey(viewYear, viewMonth, day);
      if (stampSet.has(key)) {
        stamped++;
      } else if (key < todayKey) {
        missed++;
      }
    }
    return { stampedCount: stamped, missedCount: missed };
  }, [daysInMonth, viewYear, viewMonth, stampSet, todayKey]);

  const cells: (number | null)[] = [];
  for (let i = 0; i < firstWeekday; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  return (
    <View ref={calendarContainerRef} style={styles.cardBox}>
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.cardTitle}>CALENDAR PASS</Text>
          <Text style={styles.cardSubtitle}>
            {durationMonths} Month{durationMonths > 1 ? 's' : ''} Plan
            {customerCode ? `  •  ${customerCode}` : ''}
          </Text>
        </View>
        {rewardsAvailable > 0 && (
          <View style={styles.rewardPill}>
            <Text style={styles.rewardPillText}>🎁 {rewardsAvailable} FREE</Text>
          </View>
        )}
      </View>

      <View style={styles.monthNavRow}>
        <TouchableOpacity
          onPress={() => setMonthOffset((prev) => Math.max(0, prev - 1))}
          disabled={monthOffset === 0}
          style={[styles.navBtn, monthOffset === 0 && styles.navBtnDisabled]}
        >
          <Text style={styles.navBtnText}>‹</Text>
        </TouchableOpacity>

        <View style={styles.monthLabelCol}>
          <Text style={styles.monthTitle}>
            {MONTH_NAMES[viewMonth]} {viewYear}
          </Text>
          {durationMonths > 1 && (
            <Text style={styles.monthIndexText}>
              Month {monthOffset + 1} of {durationMonths}
            </Text>
          )}
        </View>

        <TouchableOpacity
          onPress={() => setMonthOffset((prev) => Math.min(durationMonths - 1, prev + 1))}
          disabled={monthOffset >= durationMonths - 1}
          style={[styles.navBtn, monthOffset >= durationMonths - 1 && styles.navBtnDisabled]}
        >
          <Text style={styles.navBtnText}>›</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.weekdayRow}>
        {WEEKDAYS.map((day, idx) => (
          <Text key={`${day}-${idx}`} style={styles.weekdayText}>
            {day}
          </Text>
        ))}
      </View>

      <View style={styles.daysGrid}>
        {cells.map((day, idx) => {
          if (day === null) {
            return <View key={`empty-${idx}`} style={styles.dayCellWrapper} />;
          }

          const dateKey = formatDateKey(viewYear, viewMonth, day);
          const isStamped = stampSet.has(dateKey);
          const isToday = dateKey === todayKey;
          const isMissed = !isStamped && dateKey < todayKey;

          return (
            <View key={dateKey} style={styles.dayCellWrapper}>
              <View
                ref={(el) => { dayCellRefs.current[dateKey] = el; }}
                onLayout={() => measureDayCell(dateKey)}
                style={[
                  styles.dayCell,
                  isStamped && styles.dayCellStamped,
                  isToday && !isStamped && styles.dayCellToday,
                  isMissed && styles.dayCellMissed,
                ]}
              >
                {isStamped ? (
                  <>
                    <Coffee size={14} color={Colors.dark.primary} />
                    <Text style={styles.dayTextStamped}>{day}</Text>
                  </>
                ) : (
                  <Text
                    style={[
                      styles.dayText,
                      isToday && styles.dayTextToday,
                      isMissed && styles.dayTextMissed,
                    ]}
                  >
                    {day}
                  </Text>
                )}
              </View>
            </View>
          );
        })}
      </View>

      <Text style={styles.summaryText}>
        {stampedCount} stamped  •  {missedCount} missed
      </Text>

      {animatingCalendarStamp?.active && (
        <AnimatedBarista
          targetSlotIndex={0}
          targetSlotPosition={dayCoordinates[animatingCalendarStamp.stampDate]}
          onStamp={handleStampHit}
          onComplete={handleAnimationComplete}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  cardBox: {
    backgroundColor: Colors.dark.cardBackground,
    borderWidth: 1,
    borderColor: Colors.dark.cardBorder,
    borderRadius: 32,
    padding: 20,
    marginBottom: 24,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  cardTitle: {
    color: Colors.dark.primary,
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  cardSubtitle: {
    color: Colors.dark.muted,
    fontSize: 12,
    marginTop: 2,
  },
  rewardPill: {
    backgroundColor: Colors.dark.badge,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  rewardPillText: {
    color: Colors.dark.primary,
    fontSize: 11,
    fontWeight: 'bold',
  },
  monthNavRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  navBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: Colors.dark.shadowMedium,
    borderWidth: 1,
    borderColor: Colors.dark.borderSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navBtnDisabled: {
    opacity: 0.3,
  },
  navBtnText: {
    color: Colors.dark.text,
    fontSize: 20,
    lineHeight: 22,
    fontWeight: '600',
  },
  monthLabelCol: {
    alignItems: 'center',
  },
  monthTitle: {
    color: Colors.dark.text,
    fontSize: 16,
    fontFamily: Typography.serif,
    fontWeight: 'bold',
  },
  monthIndexText: {
    color: Colors.dark.muted,
    fontSize: 11,
    marginTop: 2,
  },
  weekdayRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  weekdayText: {
    width: '14.285%',
    textAlign: 'center',
    color: Colors.dark.muted,
    fontSize: 11,
    fontWeight: 'bold',
  },
  daysGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCellWrapper: {
    width: '14.285%',
    padding: 3,
    aspectRatio: 1,
  },
  dayCell: {
    flex: 1,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.dark.shadowLight,
    borderWidth: 1,
    borderColor: Colors.dark.borderSubtle,
  },
  dayCellStamped: {
    backgroundColor: Colors.dark.badge,
    borderColor: Colors.dark.primary,
  },
  dayCellToday: {
    borderColor: Colors.dark.primary,
    borderStyle: 'dashed',
  },
  dayCellMissed: {
    opacity: 0.38,
  },
  dayText: {
    color: Colors.dark.textSecondary,
    fontSize: 13,
    fontWeight: '600',
  },
  dayTextStamped: {
    color: Colors.dark.primary,
    fontSize: 10,
    fontWeight: 'bold',
    marginTop: 1,
  },
  dayTextToday: {
    color: Colors.dark.primary,
    fontWeight: 'bold',
  },
  dayTextMissed: {
    textDecorationLine: 'line-through',
    color: Colors.dark.muted,
  },
  summaryText: {
    color: Colors.dark.textPrimary,
    textAlign: 'center',
    fontSize: 12,
    fontFamily: Typography.serif,
    marginTop: 12,
    fontStyle: 'italic',
  },
});
