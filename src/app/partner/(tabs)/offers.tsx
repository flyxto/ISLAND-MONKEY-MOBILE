import { router } from 'expo-router';
import { Plus, Tag } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { PartnerHeader } from '@/components/partner';
import { Frame, PanelList, Row, SearchBar } from '@/components/shell';
import { Badge, Button, Empty, Txt } from '@/components/ui';
import { number } from '@/lib/format';
import { useOffers, usePartner } from '@/lib/queries';
import { colors, radius } from '@/theme';

export default function Offers() {
  const partner = usePartner();
  const offers = useOffers(partner.data?.id);
  const [search, setSearch] = useState('');
  const query = search.trim().toLowerCase();
  const shown = (offers.data ?? []).filter((o) => !query || `${o.name} ${o.description}`.toLowerCase().includes(query));
  const create = () => router.push('/partner/offer/new');

  return (
    <Frame>
      <PartnerHeader />
      <SearchBar value={search} onChange={setSearch} placeholder="Search offers" />
      <PanelList
        title="Store offers"
        right={<Button small icon={Plus} label="New offer" onPress={create} />}
        data={shown}
        state={partner.error && !partner.data ? partner : offers}
        keyOf={(o) => o.id}
        renderItem={(o) => (
          <Pressable
            accessibilityRole="button"
            accessibilityHint="Edit this offer"
            onPress={() => router.push(`/partner/offer/${o.id}`)}
            style={({ pressed }) => [styles.offer, pressed && { opacity: 0.8 }]}
          >
            <Row style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <Txt size={15} style={{ flex: 1 }}>
                {o.name}
              </Txt>
              <Badge tone="accent" label={`${number(o.pointsCost)} points`} />
            </Row>
            <Txt size={13} weight="400" color={colors.muted}>
              {o.description}
            </Txt>
          </Pressable>
        )}
        empty={
          <View>
            {query ? (
              <Empty icon={Tag} title="No offers match that search" />
            ) : (
              <Empty icon={Tag} title="No offers yet" detail="Add an offer to fill in redemptions with one tap." action={{ label: 'New offer', onPress: create }} />
            )}
          </View>
        }
      />
    </Frame>
  );
}

const styles = StyleSheet.create({
  offer: { backgroundColor: colors.white, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, padding: 16, gap: 6 },
});
