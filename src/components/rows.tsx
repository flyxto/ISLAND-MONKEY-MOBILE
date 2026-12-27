import { LinearGradient } from 'expo-linear-gradient';
import type { LucideIcon } from 'lucide-react-native';
import { ChevronRight } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import type { TimeParts } from '@/lib/format';
import { colors, gradients, radius } from '@/theme';
import { Txt } from './ui';

interface DateRowProps {
  when: TimeParts;
  title: string;
  subtitle: string;
  icon: LucideIcon;
  gradient?: 'warm' | 'cool' | 'done';
  right?: ReactNode;
  onPress?: () => void;
  expanded?: boolean;
  children?: ReactNode;
}

/** Date, icon, title and status in one card, used for every booking and transaction list. */
export function DateRow({ when, title, subtitle, icon: Icon, gradient = 'warm', right, onPress, expanded, children }: DateRowProps) {
  return (
    <View style={styles.row}>
      <Pressable
        accessibilityRole={onPress ? 'button' : undefined}
        accessibilityState={expanded === undefined ? undefined : { expanded }}
        disabled={!onPress}
        onPress={onPress}
        style={({ pressed }) => [styles.head, pressed && { opacity: 0.7 }]}
      >
        <View style={styles.date}>
          <Txt size={11} color={colors.muted}>
            {when.month.toUpperCase()}
          </Txt>
          <Txt size={18}>{when.day}</Txt>
        </View>
        <View style={styles.rule} />
        <LinearGradient colors={gradients[gradient]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.icon}>
          <Icon size={20} color={colors.white} />
        </LinearGradient>
        <View style={{ flex: 1 }}>
          <Txt numberOfLines={expanded ? undefined : 1}>{title}</Txt>
          <Txt size={12} color={colors.muted} numberOfLines={expanded ? undefined : 1}>
            {subtitle}
          </Txt>
        </View>
        {right ? <View style={styles.right}>{right}</View> : null}
      </Pressable>
      {expanded && children ? <View style={styles.details}>{children}</View> : null}
    </View>
  );
}

/** A tappable line in a settings card. */
export function MenuRow({
  icon: Icon,
  title,
  subtitle,
  onPress,
  danger,
}: {
  icon: LucideIcon;
  title: string;
  subtitle?: string;
  onPress: () => void;
  danger?: boolean;
}) {
  const color = danger ? colors.rose : colors.body;
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.menu, pressed && { backgroundColor: colors.slateTint }]}>
      <Icon size={20} color={color} />
      <View style={{ flex: 1 }}>
        <Txt color={danger ? colors.rose : colors.ink}>{title}</Txt>
        {subtitle ? (
          <Txt size={12} color={colors.muted}>
            {subtitle}
          </Txt>
        ) : null}
      </View>
      <ChevronRight size={18} color="#94A3B8" />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { backgroundColor: colors.white, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, overflow: 'hidden' },
  head: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, minHeight: 68 },
  date: { width: 30, alignItems: 'center' },
  rule: { width: 1, height: 30, backgroundColor: colors.line },
  icon: { width: 44, height: 44, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center' },
  right: { alignItems: 'flex-end', gap: 2, maxWidth: '38%' },
  details: { marginHorizontal: 14, paddingVertical: 14, gap: 10, borderTopWidth: 1, borderTopColor: colors.line },
  menu: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 12, minHeight: 58, borderRadius: radius.md },
});
