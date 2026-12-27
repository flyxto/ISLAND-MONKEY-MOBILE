import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import type { LucideIcon } from 'lucide-react-native';
import { CircleAlert, Minus, Plus } from 'lucide-react-native';
import { useState, type ReactNode, type Ref } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputInstance,
  type TextInputProps,
  type TextProps,
  type ViewStyle,
} from 'react-native';
import { haptics } from '@/lib/haptics';
import { initials } from '@/lib/format';
import { photoUrl } from '@/lib/media';
import { colors, gradients, radius } from '@/theme';

interface TxtProps extends TextProps {
  size?: number;
  color?: string;
  weight?: '400' | '500' | '600';
  center?: boolean;
}

export function Txt({ size = 14, color = colors.ink, weight = '500', center, style, ...rest }: TxtProps) {
  return (
    <Text
      maxFontSizeMultiplier={1.4}
      style={[
        { fontSize: size, lineHeight: Math.round(size * 1.4), color, fontWeight: weight },
        center && { textAlign: 'center' },
        style,
      ]}
      {...rest}
    />
  );
}

interface ButtonProps {
  label: string;
  onPress: () => void;
  icon?: LucideIcon;
  /** primary: orange. glass: white. quiet: grey. danger: rose. */
  kind?: 'primary' | 'glass' | 'quiet' | 'danger';
  small?: boolean;
  busy?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function Button({ label, onPress, icon: Icon, kind = 'primary', small, busy, disabled, style }: ButtonProps) {
  const color = { primary: colors.white, glass: colors.ink, quiet: colors.body, danger: colors.rose }[kind];
  const off = disabled || busy;
  const content = (
    <>
      {busy ? <ActivityIndicator size="small" color={color} /> : Icon ? <Icon size={small ? 15 : 17} color={color} /> : null}
      <Txt size={small ? 13 : 15} color={color} numberOfLines={1}>
        {label}
      </Txt>
    </>
  );
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: off, busy }}
      disabled={off}
      hitSlop={small ? 6 : 0}
      onPress={() => {
        haptics.tap();
        onPress();
      }}
      style={({ pressed }) => [styles.button, small && styles.buttonSmall, pressed && styles.pressed, disabled && styles.off, style]}
    >
      {kind === 'primary' || kind === 'glass' ? (
        <LinearGradient
          colors={kind === 'primary' ? gradients.button : gradients.glass}
          style={[styles.buttonFill, kind === 'glass' && styles.glassEdge]}
        >
          {content}
        </LinearGradient>
      ) : (
        <View style={[styles.buttonFill, kind === 'quiet' ? styles.quiet : styles.danger]}>{content}</View>
      )}
    </Pressable>
  );
}

interface IconButtonProps {
  icon: LucideIcon;
  label: string;
  onPress: () => void;
  tone?: 'light' | 'dark' | 'header';
}

export function IconButton({ icon: Icon, label, onPress, tone = 'light' }: IconButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={6}
      onPress={onPress}
      style={({ pressed }) => [
        styles.iconButton,
        tone === 'light' && { backgroundColor: 'rgba(255,255,255,0.95)' },
        tone === 'dark' && { backgroundColor: 'rgba(0,0,0,0.45)', borderColor: 'rgba(255,255,255,0.25)' },
        tone === 'header' && { backgroundColor: 'rgba(255,255,255,0.2)', borderColor: 'rgba(255,255,255,0.3)' },
        pressed && styles.pressed,
      ]}
    >
      <Icon size={20} color={tone === 'light' ? colors.ink : colors.white} />
    </Pressable>
  );
}

/** White glass tile used in the quick-action rows. */
export function GlassTile({
  label,
  icon: Icon,
  image,
  onPress,
}: {
  label: string;
  icon?: LucideIcon;
  image?: number;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={() => {
        haptics.tap();
        onPress();
      }}
      style={({ pressed }) => [{ flex: 1 }, pressed && styles.pressed]}
    >
      <LinearGradient colors={gradients.glass} style={[styles.tile, styles.glassEdge]}>
        <Txt size={13} numberOfLines={1} style={{ flexShrink: 1 }}>
          {label}
        </Txt>
        {image ? <Image source={image} style={styles.tileImage} /> : Icon ? <Icon size={18} color={colors.body} /> : null}
      </LinearGradient>
    </Pressable>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function SectionTitle({ children, right }: { children: string; right?: ReactNode }) {
  return (
    <View style={styles.sectionTitle}>
      <Txt size={16} accessibilityRole="header" style={{ flexShrink: 1 }}>
        {children}
      </Txt>
      {right}
    </View>
  );
}

interface FieldProps extends TextInputProps {
  label: string;
  error?: string | null;
  hint?: string;
  suffix?: string;
  ref?: Ref<TextInputInstance>;
}

export function Field({ ref, label, error, hint, suffix, multiline, style, onFocus, onBlur, ...rest }: FieldProps) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={{ gap: 6 }}>
      <Txt size={13} color={colors.body}>
        {label}
      </Txt>
      <View style={[styles.input, multiline && styles.inputTall, focused && styles.inputFocus, !!error && styles.inputError]}>
        <TextInput
          ref={ref}
          accessibilityLabel={label}
          placeholderTextColor="#94A3B8"
          multiline={multiline}
          textAlignVertical={multiline ? 'top' : 'center'}
          maxFontSizeMultiplier={1.4}
          onFocus={(event) => {
            setFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
          }}
          style={[styles.inputText, multiline && { paddingVertical: 12 }, style]}
          {...rest}
        />
        {suffix ? (
          <Txt size={13} color={colors.muted}>
            {suffix}
          </Txt>
        ) : null}
      </View>
      {error ? (
        <Txt size={12} color={colors.rose} accessibilityLiveRegion="polite">
          {error}
        </Txt>
      ) : hint ? (
        <Txt size={12} color={colors.muted}>
          {hint}
        </Txt>
      ) : null}
    </View>
  );
}

interface Option<T extends string> {
  value: T;
  label: string;
}

export function Segmented<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: Option<T>[];
  onChange: (value: T) => void;
}) {
  return (
    <View accessibilityRole="tablist" style={styles.segmented}>
      {options.map((option) => {
        const on = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            onPress={() => {
              haptics.tap();
              onChange(option.value);
            }}
            style={[styles.segment, on && styles.segmentOn]}
          >
            <Txt size={13} color={on ? colors.ink : colors.muted} weight={on ? '600' : '500'} numberOfLines={1}>
              {option.label}
            </Txt>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Chip({
  label,
  selected,
  disabled,
  onPress,
}: {
  label: string;
  selected?: boolean;
  disabled?: boolean;
  onPress?: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: !!selected, disabled: !!disabled }}
      disabled={disabled || !onPress}
      onPress={() => {
        haptics.tap();
        onPress?.();
      }}
      style={({ pressed }) => [styles.chip, selected && styles.chipOn, disabled && styles.chipOff, pressed && styles.pressed]}
    >
      <Txt
        size={13}
        color={selected ? colors.white : disabled ? '#94A3B8' : colors.body}
        style={disabled && { textDecorationLine: 'line-through' }}
      >
        {label}
      </Txt>
    </Pressable>
  );
}

export type Tone = 'amber' | 'green' | 'rose' | 'slate' | 'accent';

const TONES: Record<Tone, { fg: string; bg: string; line: string }> = {
  amber: { fg: colors.amber, bg: colors.amberTint, line: colors.amberLine },
  green: { fg: colors.green, bg: colors.greenTint, line: colors.greenLine },
  rose: { fg: colors.rose, bg: colors.roseTint, line: colors.roseLine },
  slate: { fg: '#475569', bg: colors.slateTint, line: colors.line },
  accent: { fg: colors.accentText, bg: colors.accentTint, line: '#FFD5C7' },
};

export function Badge({ label, tone = 'slate' }: { label: string; tone?: Tone }) {
  const t = TONES[tone];
  return (
    <View style={[styles.badge, { backgroundColor: t.bg, borderColor: t.line }]}>
      <Txt size={12} color={t.fg} numberOfLines={1}>
        {label}
      </Txt>
    </View>
  );
}

export function Notice({ children, tone = 'rose' }: { children: string; tone?: Tone }) {
  const t = TONES[tone];
  return (
    <View accessibilityLiveRegion="polite" style={[styles.notice, { backgroundColor: t.bg, borderColor: t.line }]}>
      <Txt size={13} color={t.fg}>
        {children}
      </Txt>
    </View>
  );
}

export function DetailRow({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <View style={styles.detailRow}>
      <Txt size={13} color={strong ? colors.ink : colors.muted}>
        {label}
      </Txt>
      <Txt size={strong ? 16 : 13} color={strong ? colors.accentText : colors.ink} style={styles.detailValue}>
        {value}
      </Txt>
    </View>
  );
}

export const Divider = () => <View style={styles.divider} />;

export function Stepper({
  value,
  onChange,
  max,
  suffix,
  label,
}: {
  value: number;
  onChange: (n: number) => void;
  max: number;
  suffix: string;
  label: string;
}) {
  const step = (by: number) => {
    haptics.tap();
    onChange(Math.min(max, Math.max(0, value + by)));
  };
  return (
    <View style={styles.stepper}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Fewer ${label}`}
        disabled={value <= 0}
        hitSlop={6}
        onPress={() => step(-1)}
        style={[styles.step, value <= 0 && styles.off]}
      >
        <Minus size={16} color={colors.ink} />
      </Pressable>
      <Txt size={14} center style={{ minWidth: 38 }}>
        {`+${value}${suffix}`}
      </Txt>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`More ${label}`}
        disabled={value >= max}
        hitSlop={6}
        onPress={() => step(1)}
        style={[styles.step, { backgroundColor: colors.accent }, value >= max && styles.off]}
      >
        <Plus size={16} color={colors.white} />
      </Pressable>
    </View>
  );
}

export function Avatar({ name, photo, size = 44 }: { name: string; photo?: string | null; size?: number }) {
  const uri = photoUrl(photo);
  const inner = size - 6;
  return (
    <View style={[styles.avatar, { width: size, height: size, borderRadius: size / 2 }]}>
      {uri ? (
        <Image source={uri} contentFit="cover" transition={150} style={{ width: inner, height: inner, borderRadius: inner / 2 }} />
      ) : (
        <View style={[styles.avatarFace, { width: inner, height: inner, borderRadius: inner / 2 }]}>
          <Txt size={Math.round(size * 0.32)} color={colors.accentDark}>
            {initials(name)}
          </Txt>
        </View>
      )}
    </View>
  );
}

/** A photo, or a warm placeholder when there is none. */
export function Photo({
  source,
  label,
  style,
  children,
}: {
  source?: string | null;
  label?: string;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}) {
  const uri = photoUrl(source);
  return (
    <View style={[{ overflow: 'hidden', backgroundColor: '#E2E8F0' }, style]}>
      {uri ? (
        <Image source={uri} contentFit="cover" transition={200} accessibilityLabel={label} style={StyleSheet.absoluteFill} />
      ) : (
        <LinearGradient colors={gradients.placeholder} style={[StyleSheet.absoluteFill, styles.centered]}>
          {label ? (
            <Txt size={26} color={colors.accent}>
              {initials(label)}
            </Txt>
          ) : null}
        </LinearGradient>
      )}
      {children}
    </View>
  );
}

export const Loading = () => (
  <View style={styles.state}>
    <ActivityIndicator color={colors.accent} />
  </View>
);

export function Empty({
  title,
  detail,
  icon: Icon,
  action,
}: {
  title: string;
  detail?: string;
  icon?: LucideIcon;
  action?: { label: string; onPress: () => void };
}) {
  return (
    <Card style={styles.empty}>
      {Icon ? <Icon size={30} color="#94A3B8" /> : null}
      <Txt size={15} center>
        {title}
      </Txt>
      {detail ? (
        <Txt size={13} color={colors.muted} weight="400" center>
          {detail}
        </Txt>
      ) : null}
      {action ? <Button small label={action.label} onPress={action.onPress} style={{ marginTop: 6 }} /> : null}
    </Card>
  );
}

export const LoadError = ({ message, onRetry }: { message: string; onRetry: () => void }) => (
  <Empty icon={CircleAlert} title="Couldn't load this" detail={message} action={{ label: 'Try again', onPress: onRetry }} />
);

const styles = StyleSheet.create({
  button: { minHeight: 50, borderRadius: radius.pill, overflow: 'hidden' },
  buttonSmall: { minHeight: 38 },
  buttonFill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 18,
    borderRadius: radius.pill,
  },
  glassEdge: { borderWidth: 1, borderColor: colors.white },
  quiet: { backgroundColor: colors.slateTint },
  danger: { backgroundColor: colors.roseTint, borderWidth: 1, borderColor: colors.roseLine },
  pressed: { opacity: 0.85, transform: [{ scale: 0.97 }] },
  off: { opacity: 0.45 },
  iconButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1,
    borderColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tile: {
    height: 50,
    borderRadius: radius.md,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  tileImage: { width: 28, height: 28, borderRadius: 14 },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    gap: 12,
  },
  sectionTitle: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, paddingHorizontal: 4 },
  input: {
    minHeight: 48,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.field,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  inputTall: { minHeight: 96, alignItems: 'flex-start' },
  inputFocus: { borderColor: colors.accent, backgroundColor: colors.white },
  inputError: { borderColor: colors.rose },
  inputText: { flex: 1, fontSize: 15, fontWeight: '500', color: colors.ink, paddingVertical: 10 },
  segmented: { flexDirection: 'row', padding: 4, borderRadius: radius.pill, backgroundColor: colors.slateTint, borderWidth: 1, borderColor: colors.line },
  segment: { flex: 1, minHeight: 38, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 },
  segmentOn: { backgroundColor: colors.white, boxShadow: '0px 2px 6px rgba(0,0,0,0.08)' },
  chip: {
    minHeight: 38,
    paddingHorizontal: 14,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.08)',
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipOn: { backgroundColor: colors.accent, borderColor: colors.accent },
  chipOff: { backgroundColor: colors.slateTint },
  badge: { borderWidth: 1, borderRadius: radius.pill, paddingHorizontal: 10, paddingVertical: 2, alignSelf: 'flex-start' },
  notice: { borderWidth: 1, borderRadius: radius.sm, padding: 12 },
  detailRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 16, alignItems: 'baseline' },
  detailValue: { flexShrink: 1, textAlign: 'right' },
  divider: { height: 1, backgroundColor: colors.slateTint },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    padding: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.slateTint,
  },
  step: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
  avatar: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.25)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.4)',
  },
  avatarFace: { backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
  centered: { alignItems: 'center', justifyContent: 'center' },
  state: { paddingVertical: 48, alignItems: 'center' },
  empty: { alignItems: 'center', gap: 6, paddingVertical: 28 },
});
