import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Package as PackageIcon } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { CustomerHeader } from '@/components/customer';
import { Frame, PanelList, SearchBar } from '@/components/shell';
import { Badge, Chip, Empty, Photo, Txt } from '@/components/ui';
import { lkr } from '@/lib/format';
import { packagePhoto } from '@/lib/package';
import { usePackages } from '@/lib/queries';
import type { StudioPackage } from '@/lib/types';
import { colors, gradients, radius } from '@/theme';

const FILTERS = [
  { value: 'ALL', label: 'All rates' },
  { value: 'STUDIO', label: 'Studio space' },
  { value: 'PODCAST', label: 'Podcast studio' },
] as const;

export default function Packages() {
  const packages = usePackages();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<(typeof FILTERS)[number]['value']>('ALL');

  const query = search.trim().toLowerCase();
  const shown = (packages.data ?? []).filter(
    (p) => (filter === 'ALL' || p.category === filter) && (!query || `${p.name} ${p.description}`.toLowerCase().includes(query)),
  );

  return (
    <Frame>
      <CustomerHeader />
      <SearchBar value={search} onChange={setSearch} placeholder="Search packages" />
      <PanelList
        title="Studio packages"
        right={packages.data ? <Badge label={`${shown.length} available`} /> : null}
        extra={
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
            {FILTERS.map((f) => (
              <Chip key={f.value} label={f.label} selected={filter === f.value} onPress={() => setFilter(f.value)} />
            ))}
          </ScrollView>
        }
        data={shown}
        state={packages}
        keyOf={(p) => p.id}
        renderItem={(p) => <PackageCard item={p} />}
        empty={<Empty icon={PackageIcon} title="No packages found" detail="Try another search or filter." />}
      />
    </Frame>
  );
}

function PackageCard({ item }: { item: StudioPackage }) {
  const extra = Number(item.additionalHourPriceLkr ?? 0);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${item.name}, ${lkr(item.priceLkr)}`}
      onPress={() => router.push(`/customer/package/${item.id}`)}
      style={({ pressed }) => [styles.card, pressed && { transform: [{ scale: 0.98 }] }]}
    >
      <Photo source={packagePhoto(item)} style={styles.photo}>
        <LinearGradient colors={gradients.photo} style={StyleSheet.absoluteFill} />
        <View style={styles.meta}>
          <Txt size={13} color={colors.white}>
            {item.durationHours} • {item.studioName}
          </Txt>
          {item.isBestSeller ? <Badge label="Best seller" tone="accent" /> : null}
        </View>
        <Txt size={22} color={colors.white} style={styles.name}>
          {item.name}
        </Txt>
      </Photo>
      <View style={styles.body}>
        <Txt size={13} weight="400" color={colors.muted} numberOfLines={2}>
          {item.description}
        </Txt>
        <View style={styles.priceRow}>
          <Txt size={19}>{lkr(item.priceLkr)}</Txt>
          {extra > 0 ? (
            <Txt size={12} color={colors.green}>
              +{lkr(extra)} per extra hour
            </Txt>
          ) : null}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.white, borderRadius: radius.lg, overflow: 'hidden', borderWidth: 1, borderColor: colors.border },
  photo: { height: 190, borderRadius: radius.lg },
  meta: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16 },
  name: { position: 'absolute', left: 16, right: 16, bottom: 14 },
  body: { padding: 16, gap: 10 },
  priceRow: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', flexWrap: 'wrap', columnGap: 12 },
});
