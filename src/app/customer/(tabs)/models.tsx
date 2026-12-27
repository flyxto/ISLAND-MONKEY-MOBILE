import { router } from 'expo-router';
import { UsersRound } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { CustomerHeader } from '@/components/customer';
import { Frame, PanelList, SearchBar } from '@/components/shell';
import { Badge, Chip, Empty, Photo, Txt } from '@/components/ui';
import { listingName, listingPhotos, listingTags } from '@/lib/listing';
import { DISCIPLINES } from '@/lib/options';
import { useModels } from '@/lib/queries';
import type { ModelListing } from '@/lib/types';
import { colors, radius } from '@/theme';

export default function Models() {
  const models = useModels();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<string | null>(null);

  // Only offer filters that match someone.
  const categories = useMemo(() => {
    const used = new Set((models.data ?? []).flatMap(listingTags).map((t) => t.toLowerCase()));
    return DISCIPLINES.filter((d) => used.has(d.toLowerCase()));
  }, [models.data]);

  const query = search.trim().toLowerCase();
  const shown = (models.data ?? []).filter((m) => {
    if (category && !listingTags(m).some((t) => t.toLowerCase() === category.toLowerCase())) return false;
    return !query || [listingName(m), m.handle, m.modelCode, m.specialty, m.location, ...m.modelingType].join(' ').toLowerCase().includes(query);
  });

  return (
    <Frame>
      <CustomerHeader />
      <SearchBar value={search} onChange={setSearch} placeholder="Search by name, style or place" />
      <PanelList
        title="Models and talent"
        right={models.data ? <Badge label={`${shown.length} ${shown.length === 1 ? 'person' : 'people'}`} /> : null}
        extra={
          categories.length > 0 ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
              <Chip label="All" selected={!category} onPress={() => setCategory(null)} />
              {categories.map((c) => (
                <Chip key={c} label={c} selected={category === c} onPress={() => setCategory(c)} />
              ))}
            </ScrollView>
          ) : null
        }
        columns={2}
        data={shown}
        state={models}
        keyOf={(m) => m.id}
        renderItem={(m) => <ModelCard model={m} />}
        empty={
          <Empty
            icon={UsersRound}
            title={query || category ? 'No matching models' : 'No models yet'}
            detail={query || category ? 'Try another search or category.' : 'Check back soon.'}
          />
        }
      />
    </Frame>
  );
}

function ModelCard({ model }: { model: ModelListing }) {
  const name = listingName(model);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${name}, ${model.availability}`}
      onPress={() => router.push(`/customer/model/${model.id}`)}
      style={({ pressed }) => [styles.cell, pressed && { transform: [{ scale: 0.98 }] }]}
    >
      <Photo source={model.avatarUrl ?? listingPhotos(model)[0]} label={name} style={styles.photo}>
        <View style={styles.plate}>
          <Txt size={13} numberOfLines={1}>
            {name}
          </Txt>
          <Txt size={12} color={model.availability === 'Available' ? colors.green : colors.muted} numberOfLines={1}>
            {model.availability}
          </Txt>
        </View>
      </Photo>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  // Half the row, so a lone last card keeps its width.
  cell: { flex: 1, maxWidth: '48.5%' },
  photo: { aspectRatio: 3 / 4, borderRadius: radius.md },
  plate: { position: 'absolute', left: 8, right: 8, bottom: 8, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 6, backgroundColor: 'rgba(255,255,255,0.95)' },
});
