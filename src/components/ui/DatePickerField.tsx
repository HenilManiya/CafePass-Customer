import { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, Platform, useWindowDimensions } from 'react-native';
import { Calendar, ChevronLeft, ChevronRight } from '@/components/Icon';
import { Colors } from '@/constants/Colors';

interface DatePickerFieldProps {
  label?: string;
  value: string;
  onChange: (date: string) => void;
  placeholder?: string;
  error?: string;
  disablePast?: boolean;
  disableFuture?: boolean;
  defaultYear?: number;
}

/**
 * Reusable inline calendar date picker returning YYYY-MM-DD strings.
 */
export function DatePickerField({
  label,
  value,
  onChange,
  placeholder = 'Select date',
  error,
  disablePast = false,
  disableFuture = false,
  defaultYear,
}: DatePickerFieldProps) {
  const { height: winHeight } = useWindowDimensions();
  const [open, setOpen] = useState(false);
  const [showYears, setShowYears] = useState(false);
  const [pickerMonth, setPickerMonth] = useState(() => {
    if (value && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
      const base = new Date(`${value}T00:00:00`);
      return new Date(base.getFullYear(), base.getMonth(), 1);
    }
    const now = new Date();
    return new Date(defaultYear ?? now.getFullYear(), now.getMonth(), 1);
  });

  const now = new Date();
  const todayKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const year = pickerMonth.getFullYear();
  const month = pickerMonth.getMonth();
  const firstWeekday = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells: (number | null)[] = [
    ...Array(firstWeekday).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  const currentYear = now.getFullYear();
  const years = Array.from({ length: 100 }, (_, i) => currentYear - i);

  return (
    <View style={styles.wrapper}>
      {label && <Text style={styles.label}>{label}</Text>}

      <TouchableOpacity
        onPress={() => {
          setOpen((prev) => !prev);
          setShowYears(false);
        }}
        style={[styles.dateTrigger, error ? styles.errorBorder : styles.normalBorder]}
        activeOpacity={0.8}
      >
        <Calendar size={17} color={value ? Colors.dark.primary : Colors.dark.muted} />
        <Text style={[styles.dateTriggerText, !value && styles.dateTriggerPlaceholder]}>
          {value
            ? new Date(`${value}T00:00:00`).toLocaleDateString(undefined, {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              })
            : placeholder}
        </Text>
      </TouchableOpacity>

      {open && (
        <View style={styles.calBox}>
          <View style={styles.calHeader}>
            <TouchableOpacity
              onPress={() => setPickerMonth(new Date(year, month - 1, 1))}
              style={styles.calNavBtn}
            >
              <ChevronLeft size={16} color={Colors.dark.text} />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setShowYears((prev) => !prev)}
              style={styles.monthYearBtn}
            >
              <Text style={styles.calMonthLabel}>
                {pickerMonth.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
              </Text>
              <Text style={styles.yearHint}>{showYears ? '▲' : '▼'}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setPickerMonth(new Date(year, month + 1, 1))}
              style={styles.calNavBtn}
            >
              <ChevronRight size={16} color={Colors.dark.text} />
            </TouchableOpacity>
          </View>

          {showYears ? (
            <ScrollView style={[styles.yearList, { maxHeight: Math.round(winHeight * 0.24) }]} nestedScrollEnabled>
              <View style={styles.yearGrid}>
                {years.map((yr) => (
                  <TouchableOpacity
                    key={yr}
                    onPress={() => {
                      setPickerMonth(new Date(yr, month, 1));
                      setShowYears(false);
                    }}
                    style={[styles.yearChip, yr === year && styles.yearChipActive]}
                  >
                    <Text style={[styles.yearChipText, yr === year && styles.yearChipTextActive]}>
                      {yr}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          ) : (
            <>
              <View style={styles.calWeekRow}>
                {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
                  <Text key={d} style={styles.calWeekText}>
                    {d}
                  </Text>
                ))}
              </View>

              <View style={styles.calGrid}>
                {cells.map((day, idx) => {
                  if (!day) return <View key={`empty_${idx}`} style={styles.calCell} />;
                  const key = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                  const isDisabled = (disablePast && key < todayKey) || (disableFuture && key > todayKey);
                  const isSelected = key === value;
                  const isToday = key === todayKey;

                  return (
                    <TouchableOpacity
                      key={key}
                      disabled={isDisabled}
                      onPress={() => {
                        onChange(key);
                        setOpen(false);
                      }}
                      style={[
                        styles.calCell,
                        isToday && !isSelected && styles.calCellToday,
                        isSelected && styles.calCellSelected,
                        isDisabled && styles.calCellDisabled,
                      ]}
                    >
                      <Text
                        style={[
                          styles.calDayText,
                          isToday && !isSelected && styles.calDayTextToday,
                          isSelected && styles.calDayTextSelected,
                          isDisabled && styles.calDayTextDisabled,
                        ]}
                      >
                        {day}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </>
          )}
        </View>
      )}

      {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 14,
  },
  label: {
    color: Colors.dark.textSecondary,
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 6,
    marginLeft: 4,
  },
  dateTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: Colors.dark.shadowMedium,
    paddingHorizontal: 14,
    paddingVertical: Platform.OS === 'android' ? 12 : 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  normalBorder: {
    borderColor: Colors.dark.borderSubtle,
  },
  errorBorder: {
    borderColor: Colors.dark.error,
  },
  dateTriggerText: { color: Colors.dark.text, fontSize: 15 },
  dateTriggerPlaceholder: { color: Colors.dark.muted },
  calBox: {
    marginTop: 8,
    backgroundColor: Colors.dark.shadowMedium,
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: Colors.dark.border,
  },
  calHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  calNavBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: Colors.dark.shadowLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  monthYearBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    backgroundColor: Colors.dark.shadowLight,
  },
  calMonthLabel: { color: Colors.dark.text, fontSize: 14, fontWeight: 'bold' },
  yearHint: { color: Colors.dark.primary, fontSize: 10 },
  yearList: { width: '100%' },
  yearGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  yearChip: {
    width: '23%',
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: Colors.dark.shadowLight,
    alignItems: 'center',
  },
  yearChipActive: { backgroundColor: Colors.dark.primary },
  yearChipText: { color: Colors.dark.text, fontSize: 13, fontWeight: '600' },
  yearChipTextActive: { color: Colors.dark.dark, fontWeight: 'bold' },
  calWeekRow: { flexDirection: 'row', marginBottom: 6 },
  calWeekText: { flex: 1, textAlign: 'center', color: Colors.dark.muted, fontSize: 11, fontWeight: '600' },
  calGrid: { flexDirection: 'row', flexWrap: 'wrap' },
  calCell: { width: '14.2857%', aspectRatio: 1, alignItems: 'center', justifyContent: 'center', borderRadius: 10 },
  calCellToday: {
    backgroundColor: Colors.dark.badge,
    borderWidth: 1.5,
    borderColor: Colors.dark.primary,
  },
  calCellSelected: { backgroundColor: Colors.dark.primary },
  calCellDisabled: { opacity: 0.3 },
  calDayText: { color: Colors.dark.text, fontSize: 13, fontWeight: '500' },
  calDayTextToday: { color: Colors.dark.primary, fontWeight: 'bold' },
  calDayTextSelected: { color: Colors.dark.dark, fontWeight: 'bold' },
  calDayTextDisabled: { color: Colors.dark.muted },
  errorText: {
    color: Colors.dark.error,
    fontSize: 12,
    marginTop: 4,
    marginLeft: 4,
  },
});

