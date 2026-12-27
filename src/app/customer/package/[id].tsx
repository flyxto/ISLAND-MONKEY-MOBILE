import { router, useLocalSearchParams } from 'expo-router';
import { Check, Clock, MapPin } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import { DetailScreen, goBack, PhotoScreen, Row } from '@/components/shell';
import { Badge, Button, Empty, Loading, LoadError, Txt } from '@/components/ui';
import { errorMessage } from '@/lib/api';
import { lkr } from '@/lib/format';
import { packagePhoto } from '@/lib/package';
import { usePackages } from '@/lib/queries';
import { colors, radius } from '@/theme';

export default function PackageDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const packages = usePackages();
  const item = packages.data?.find((p) => p.id === id);
  const back = goBack('/customer');

  if (!item) {
    return (
      <DetailScreen title="Package" onBack={back}>
        {packages.isPending ? (
          <Loading />
        ) : packages.error ? (
          <LoadError message={errorMessage(packages.error)} onRetry={() => void packages.refetch()} />
        ) : (
          <Empty title="This package is no longer available" />
        )}
      </DetailScreen>
    );
  }

  const extra = Number(item.additionalHourPriceLkr ?? 0);
  return (
    <PhotoScreen
      photo={packagePhoto(item)}
      label={item.name}
      onBack={back}
      right={<Badge label={item.isBestSeller ? 'Best seller' : item.category === 'PODCAST' ? 'Podcast' : 'Studio'} tone="accent" />}
      footer={<Button label="Book this package" onPress={() => router.push(`/customer/booking/${item.id}`)} />}
    >
      <Txt size={23} accessibilityRole="header">
        {item.name}
      </Txt>
      <Txt weight="400" color={colors.muted}>
        {item.description}
      </Txt>
      <Row style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
        <Txt size={20} color={colors.accentText}>
          {lkr(item.priceLkr)}
        </Txt>
        {extra > 0 ? <Badge label={`+${lkr(extra)} per extra hour`} tone="green" /> : null}
      </Row>
      <Row style={{ flexWrap: 'wrap' }}>
        <View style={styles.pill}>
          <Clock size={14} color={colors.muted} />
          <Txt size={13}>{item.durationHours}</Txt>
        </View>
        <View style={styles.pill}>
          <MapPin size={14} color={colors.muted} />
          <Txt size={13}>{item.studioName}</Txt>
        </View>
      </Row>
      <View style={styles.highlight}>
        <Txt>{item.highlightTitle}</Txt>
        <Txt size={13} weight="400" color={colors.muted}>
          {item.highlightSubtitle}
        </Txt>
      </View>
      {item.whatsIncluded.length > 0 ? (
        <View style={{ gap: 8 }}>
          <Txt>What&apos;s included</Txt>
          {item.whatsIncluded.map((line) => (
            <Row key={line} style={{ alignItems: 'flex-start' }}>
              <Check size={16} color={colors.accent} style={{ marginTop: 2 }} />
              <Txt size={13} weight="400" color={colors.body} style={{ flex: 1 }}>
                {line}
              </Txt>
            </Row>
          ))}
        </View>
      ) : null}
    </PhotoScreen>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.slateTint,
  },
  highlight: { padding: 14, borderRadius: radius.md, backgroundColor: colors.accentTint, gap: 2 },
});
