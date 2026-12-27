import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { formatDay, monthName, toDateString } from '@/lib/format';
import { haptics } from '@/lib/haptics';
import { colors } from '@/theme';
import { Txt } from './ui';

const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

/** Month grid. Dates are plain YYYY-MM-DD strings, so no time zone can shift them. */
export function Calendar({ value, min, onChange }: { value: string; min: string; onChange: (date: string) => void }) {
  const [year, month] = value.split('-').map(Number);
  const [view, setView] = useState({ year, month: month - 1 });
  const first = new Date(view.year, view.month, 1);
  const days = new Date(view.year, view.month + 1, 0).getDate();
  const cells: (number | null)[] = [...Array<null>(first.getDay()).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)];
  while (cells.length % 7) cells.push(null);
  const weeks = Array.from({ length: cells.length / 7 }, (_, i) => cells.slice(i * 7, i * 7 + 7));
  const atStart = toDateString(first).slice(0, 7) <= min.slice(0, 7);

  const move = (by: number) => {
    const next = new Date(view.year, view.month + by, 1);
    setView({ year: next.getFullYear(), month: next.getMonth() });
  };

  return (
    <View style={{ gap: 6 }}>
      <View style={styles.head}>
        <Pressable accessibilityRole="button" accessibilityLabel="Previous month" disabled={atStart} onPress={() => move(-1)} style={[styles.arrow, atStart && { opacity: 0.3 }]}>
          <ChevronLeft size={20} color={colors.ink} />
        </Pressable>
        <Txt size={15} accessibilityLiveRegion="polite">
          {monthName(view.month)} {view.year}
        </Txt>
        <Pressable accessibilityRole="button" accessibilityLabel="Next month" onPress={() => move(1)} style={styles.arrow}>
          <ChevronRight size={20} color={colors.ink} />
        </Pressable>
      </View>
      <View style={styles.week} importantForAccessibility="no-hide-descendants">
        {WEEKDAYS.map((d, i) => (
          <Txt key={i} size={12} color={colors.muted} center style={styles.cell}>
            {d}
          </Txt>
        ))}
      </View>
      {weeks.map((week, w) => (
        <View key={w} style={styles.week}>
          {week.map((day, i) => {
            if (!day) return <View key={i} style={styles.cell} />;
            const date = toDateString(new Date(view.year, view.month, day));
            const on = date === value;
            const off = date < min;
            return (
              <Pressable
                key={i}
                accessibilityRole="button"
                accessibilityLabel={formatDay(date)}
                accessibilityState={{ selected: on, disabled: off }}
                disabled={off}
                onPress={() => {
                  haptics.tap();
                  onChange(date);
                }}
                style={styles.cell}
              >
                <View style={[styles.day, on && styles.dayOn]}>
                  <Txt color={on ? colors.white : off ? '#CBD5E1' : colors.ink}>{day}</Txt>
                </View>
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  arrow: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  week: { flexDirection: 'row' },
  cell: { flex: 1, minHeight: 42, alignItems: 'center', justifyContent: 'center' },
  day: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  dayOn: { backgroundColor: colors.accent },
});
