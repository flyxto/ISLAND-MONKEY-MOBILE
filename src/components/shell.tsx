import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ChevronLeft, Search, X } from 'lucide-react-native';
import type { ReactElement, ReactNode } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { errorMessage } from '@/lib/api';
import { colors, gradients, radius } from '@/theme';
import { Avatar, IconButton, Loading, LoadError, Photo, SectionTitle, Txt } from './ui';

/** Height the floating tab bar covers, not counting the system inset. */
export const TAB_SPACE = 96;

/** Dark frame behind every portal screen. */
export function Frame({ children }: { children: ReactNode }) {
  return (
    <LinearGradient colors={gradients.frame} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ flex: 1 }}>
      <StatusBar style="light" />
      {children}
    </LinearGradient>
  );
}

interface HeaderProps {
  name: string;
  subtitle: string;
  photo?: string | null;
  onAvatarPress?: () => void;
  right?: ReactNode;
  /** The large figure on home screens. */
  hero?: { label: string; value: string; note: string };
  children?: ReactNode;
}

/** The orange card at the top of each portal. */
export function PortalHeader({ name, subtitle, photo, onAvatarPress, right, hero, children }: HeaderProps) {
  const insets = useSafeAreaInsets();
  return (
    <View style={{ zIndex: 1, marginBottom: hero ? 20 : 0 }}>
      <LinearGradient colors={gradients.header} style={[styles.header, { paddingTop: insets.top + 12 }, hero && styles.headerTall]}>
        <View style={styles.headerRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${name}, open profile`}
            disabled={!onAvatarPress}
            onPress={onAvatarPress}
            style={styles.identity}
          >
            <Avatar name={name} photo={photo} />
            <View style={{ flexShrink: 1 }}>
              <Txt size={17} color={colors.white} numberOfLines={1}>
                {name}
              </Txt>
              <Txt size={12} color="rgba(255,255,255,0.9)" numberOfLines={1}>
                {subtitle}
              </Txt>
            </View>
          </Pressable>
          {right}
        </View>
        {hero ? (
          <View style={styles.hero}>
            <View style={styles.heroLabel}>
              <Txt size={12} color={colors.white}>
                {hero.label}
              </Txt>
            </View>
            <Txt size={52} color={colors.white} numberOfLines={1} adjustsFontSizeToFit style={{ letterSpacing: -1.5 }}>
              {hero.value}
            </Txt>
          </View>
        ) : null}
        {children}
      </LinearGradient>
      {hero ? (
        <View style={styles.tagWrap} pointerEvents="none">
          <View style={styles.tag}>
            <Txt size={12}>{hero.note}</Txt>
          </View>
        </View>
      ) : null}
    </View>
  );
}

const Notch = ({ color = 'rgba(100,116,139,0.4)' }: { color?: string }) => (
  <View style={[styles.notch, { backgroundColor: color }]} />
);

interface ListState {
  isPending: boolean;
  error: unknown;
  isRefetching: boolean;
  refetch: () => unknown;
}

interface PanelListProps<T> {
  title: string;
  right?: ReactNode;
  data: T[];
  state: ListState;
  renderItem: (item: T, index: number) => ReactElement;
  keyOf: (item: T) => string;
  empty: ReactElement;
  /** Filters shown under the title. */
  extra?: ReactNode;
  columns?: number;
}

/** The light curved panel with a scrolling, pull-to-refresh list inside. */
export function PanelList<T>({ title, right, data, state, renderItem, keyOf, empty, extra, columns = 1 }: PanelListProps<T>) {
  const insets = useSafeAreaInsets();
  const loadFailed = !!state.error && data.length === 0;
  return (
    <View style={styles.panel}>
      <FlatList
        key={columns}
        data={state.isPending ? [] : data}
        numColumns={columns}
        columnWrapperStyle={columns > 1 ? { gap: 12 } : undefined}
        keyExtractor={keyOf}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
        renderItem={({ item, index }) => renderItem(item, index)}
        contentContainerStyle={[styles.panelContent, { paddingBottom: insets.bottom + TAB_SPACE }]}
        refreshControl={
          <RefreshControl refreshing={state.isRefetching} onRefresh={() => void state.refetch()} colors={[colors.accent]} tintColor={colors.accent} />
        }
        ListHeaderComponent={
          <View style={{ gap: 14 }}>
            <Notch />
            <SectionTitle right={right}>{title}</SectionTitle>
            {extra}
          </View>
        }
        ListEmptyComponent={
          state.isPending ? <Loading /> : loadFailed ? <LoadError message={errorMessage(state.error)} onRetry={() => void state.refetch()} /> : empty
        }
      />
    </View>
  );
}

export function SearchBar({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <View style={styles.search}>
      <Search size={18} color="rgba(255,255,255,0.7)" />
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        accessibilityLabel={placeholder}
        placeholderTextColor="rgba(255,255,255,0.6)"
        returnKeyType="search"
        autoCorrect={false}
        maxFontSizeMultiplier={1.3}
        style={styles.searchText}
      />
      {value ? (
        <Pressable accessibilityRole="button" accessibilityLabel="Clear search" hitSlop={12} onPress={() => onChange('')}>
          <X size={18} color="rgba(255,255,255,0.8)" />
        </Pressable>
      ) : null}
    </View>
  );
}

export const goBack = (fallback: '/customer' | '/partner' | '/model' | '/login') => () =>
  router.canGoBack() ? router.back() : router.replace(fallback);

export function TitleBar({ title, top, onBack, right }: { title: string; top: number; onBack: () => void; right?: ReactNode }) {
  return (
    <View style={[styles.titleBar, { paddingTop: top + 8 }]}>
      <IconButton icon={ChevronLeft} label="Back" tone="dark" onPress={onBack} />
      <Txt size={17} color={colors.white} numberOfLines={1} accessibilityRole="header" style={{ flex: 1 }}>
        {title}
      </Txt>
      {right}
    </View>
  );
}

interface DetailProps {
  title: string;
  onBack: () => void;
  children: ReactNode;
  /** Stays above the keyboard and system bar. */
  footer?: ReactNode;
  right?: ReactNode;
}

/** A pushed screen: dark title bar, scrolling light panel, fixed footer. */
export function DetailScreen({ title, onBack, children, footer, right }: DetailProps) {
  const insets = useSafeAreaInsets();
  return (
    <Frame>
      <TitleBar title={title} top={insets.top} onBack={onBack} right={right} />
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
        <View style={styles.panel}>
          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={[styles.panelContent, { paddingBottom: footer ? 20 : insets.bottom + 24 }]}
          >
            <Notch />
            {children}
          </ScrollView>
          {footer ? <View style={[styles.footer, { paddingBottom: insets.bottom + 12 }]}>{footer}</View> : null}
        </View>
      </KeyboardAvoidingView>
    </Frame>
  );
}

/** Full-height photo with a white sheet over the bottom, for packages, gigs and bookings. */
export function PhotoScreen({
  photo,
  label,
  onBack,
  right,
  children,
  footer,
}: {
  photo?: string | null;
  label: string;
  onBack: () => void;
  right?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
}) {
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: colors.frame }}>
      <StatusBar style="light" />
      <Photo source={photo} label={label} style={StyleSheet.absoluteFill}>
        <LinearGradient colors={gradients.photo} style={StyleSheet.absoluteFill} />
      </Photo>
      <View style={[styles.photoBar, { paddingTop: insets.top + 8 }]}>
        <IconButton icon={ChevronLeft} label="Back" onPress={onBack} />
        {right}
      </View>
      <View style={{ flex: 1, minHeight: 120 }} />
      <View style={[styles.sheet, { marginBottom: insets.bottom + 10 }]}>
        <Notch color={colors.accent} />
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ gap: 14, paddingBottom: 4 }}>
          {children}
        </ScrollView>
        {footer}
      </View>
    </View>
  );
}

export const Row = ({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) => (
  <View style={[{ flexDirection: 'row', alignItems: 'center', gap: 10 }, style]}>{children}</View>
);

export const QuickRow = ({ children }: { children: ReactNode }) => <View style={styles.quick}>{children}</View>;

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 20,
    paddingBottom: 14,
    borderBottomLeftRadius: radius.lg,
    borderBottomRightRadius: radius.lg,
  },
  headerTall: { paddingBottom: 34, borderBottomLeftRadius: 32, borderBottomRightRadius: 32 },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  identity: { flexDirection: 'row', alignItems: 'center', gap: 12, flexShrink: 1, minHeight: 44 },
  hero: { alignItems: 'center', marginTop: 18, gap: 4 },
  heroLabel: {
    paddingHorizontal: 12,
    paddingVertical: 2,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(0,0,0,0.18)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  tagWrap: { position: 'absolute', left: 0, right: 0, bottom: -17, alignItems: 'center' },
  tag: { backgroundColor: colors.white, borderWidth: 4, borderColor: '#18191F', borderRadius: radius.pill, paddingHorizontal: 14, paddingVertical: 4 },
  panel: {
    flex: 1,
    marginHorizontal: 4,
    backgroundColor: colors.panel,
    borderTopLeftRadius: radius.panel,
    borderTopRightRadius: radius.panel,
    overflow: 'hidden',
  },
  panelContent: { padding: 14, paddingTop: 12, gap: 12 },
  notch: { width: 40, height: 4, borderRadius: 2, alignSelf: 'center' },
  quick: { flexDirection: 'row', gap: 10, paddingHorizontal: 12, paddingVertical: 12 },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 48,
    marginHorizontal: 12,
    marginVertical: 12,
    paddingHorizontal: 14,
    borderRadius: radius.sm,
    backgroundColor: colors.frameField,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  searchText: { flex: 1, color: colors.white, fontSize: 15, fontWeight: '500', paddingVertical: 0 },
  titleBar: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingBottom: 12 },
  footer: {
    paddingHorizontal: 16,
    paddingTop: 12,
    backgroundColor: colors.white,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
  },
  photoBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 14 },
  sheet: {
    maxHeight: '72%',
    marginHorizontal: 10,
    padding: 18,
    paddingTop: 12,
    gap: 14,
    backgroundColor: colors.white,
    borderRadius: radius.panel,
  },
});
