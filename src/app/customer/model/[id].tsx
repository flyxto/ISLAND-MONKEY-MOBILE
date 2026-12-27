import { useMutation } from '@tanstack/react-query';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { CircleCheck, Globe, X } from 'lucide-react-native';
import { useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DateField } from '@/components/date-field';
import { NotificationsCard } from '@/components/notifications';
import { DetailScreen, goBack, Row } from '@/components/shell';
import { Badge, Button, Card, DetailRow, Empty, Field, IconButton, Loading, LoadError, Notice, Photo, Txt } from '@/components/ui';
import { api, errorMessage } from '@/lib/api';
import { todayInColombo } from '@/lib/format';
import { haptics } from '@/lib/haptics';
import { listingName, listingPhotos, listingTags } from '@/lib/listing';
import { photoUrl } from '@/lib/media';
import { refresh, useModels } from '@/lib/queries';
import type { ModelListing } from '@/lib/types';
import { colors, radius } from '@/theme';

export default function ModelDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const models = useModels();
  const model = models.data?.find((m) => m.id === id);
  if (model) return <Profile model={model} />;
  return (
    <DetailScreen title="Model" onBack={goBack('/customer')}>
      {models.isPending ? (
        <Loading />
      ) : models.error ? (
        <LoadError message={errorMessage(models.error)} onRetry={() => void models.refetch()} />
      ) : (
        <Empty title="This profile is no longer available" />
      )}
    </DetailScreen>
  );
}

function Profile({ model }: { model: ModelListing }) {
  const insets = useSafeAreaInsets();
  const [stage, setStage] = useState<'view' | 'form' | 'sent'>('view');
  const [preferredDate, setPreferredDate] = useState('');
  const [notes, setNotes] = useState('');
  const [preview, setPreview] = useState<string | null>(null);
  const name = listingName(model);
  const photos = listingPhotos(model);
  const available = model.availability === 'Available';

  const send = useMutation({
    mutationFn: () => api.requestModel({ modelId: model.id, preferredDate: preferredDate || undefined, notes: notes.trim() || undefined }),
    onSuccess: () => {
      haptics.success();
      void refresh('modelRequests');
      setStage('sent');
    },
    onError: haptics.error,
  });

  const footer = !available ? (
    <Txt size={13} color={colors.muted} center>
      {name} isn&apos;t taking bookings right now.
    </Txt>
  ) : stage === 'sent' ? (
    <Button label="Track your request" onPress={() => router.dismissTo({ pathname: '/customer/sessions', params: { tab: 'models', at: Date.now() } })} />
  ) : stage === 'form' ? (
    <Row>
      <Button kind="quiet" label="Back" disabled={send.isPending} onPress={() => setStage('view')} style={{ flex: 1 }} />
      <Button label="Send request" busy={send.isPending} onPress={() => send.mutate()} style={{ flex: 2 }} />
    </Row>
  ) : (
    <Button label="Request booking" onPress={() => setStage('form')} />
  );

  if (stage !== 'view') {
    return (
      <DetailScreen title={name} onBack={stage === 'sent' ? goBack('/customer') : () => setStage('view')} footer={footer}>
        {stage === 'sent' ? (
          <>
            <Card style={{ alignItems: 'center', paddingVertical: 28 }}>
              <CircleCheck size={36} color={colors.green} />
              <Txt size={18}>Request sent</Txt>
              <Txt size={13} weight="400" color={colors.muted} center>
                The studio will contact {name} and call you to confirm the date, time and price.
              </Txt>
            </Card>
            <NotificationsCard detail="Find out as soon as the studio answers your request." />
          </>
        ) : (
          <Card style={{ gap: 16 }}>
            <DateField label="Preferred date (optional)" value={preferredDate} min={todayInColombo()} onChange={setPreferredDate} />
            <Field
              label="What is the shoot for? (optional)"
              multiline
              maxLength={1000}
              value={notes}
              onChangeText={setNotes}
              placeholder="Product shoot for a clothing brand, about 3 hours"
            />
            {send.error ? <Notice>{errorMessage(send.error)}</Notice> : null}
            <Txt size={12} weight="400" color={colors.muted}>
              No payment now. The studio confirms the details with you by phone.
            </Txt>
          </Card>
        )}
      </DetailScreen>
    );
  }

  const facts = [
    ['Model ID', model.modelCode],
    ['Location', model.location],
    ['Gender', model.gender],
    ['Origin', model.origin],
  ].filter((f): f is [string, string] => !!f[1]);

  return (
    <DetailScreen title={name} onBack={goBack('/customer')} footer={footer}>
      <Photo source={model.avatarUrl ?? photos[0]} label={name} style={styles.hero} />
      <Card>
        <Row style={{ justifyContent: 'space-between' }}>
          <View style={{ flexShrink: 1 }}>
            <Txt size={20}>{name}</Txt>
            <Txt size={13} color={colors.muted}>
              {model.handle}
            </Txt>
          </View>
          <Badge label={model.availability} tone={available ? 'green' : 'slate'} />
        </Row>
        {model.bio ? (
          <Txt weight="400" color={colors.body}>
            {model.bio}
          </Txt>
        ) : null}
        {facts.map(([label, value]) => (
          <DetailRow key={label} label={label} value={value} />
        ))}
        {model.availableForInternational ? (
          <Row>
            <Globe size={16} color={colors.accent} />
            <Txt size={13} color={colors.accentText}>
              Available for shoots abroad
            </Txt>
          </Row>
        ) : null}
        {listingTags(model).length > 0 ? (
          <Row style={{ flexWrap: 'wrap', gap: 6 }}>
            {listingTags(model).map((tag) => (
              <Badge key={tag} label={tag} />
            ))}
          </Row>
        ) : null}
      </Card>
      {photos.length > 0 ? (
        <Card>
          <Txt size={15}>Portfolio</Txt>
          <View style={styles.grid}>
            {photos.map((photo, i) => (
              <Pressable
                key={`${photo}${i}`}
                accessibilityRole="imagebutton"
                accessibilityLabel={`Portfolio photo ${i + 1} of ${photos.length}`}
                onPress={() => setPreview(photoUrl(photo))}
                style={{ width: '48.5%' }}
              >
                <Photo source={photo} style={styles.thumb} />
              </Pressable>
            ))}
          </View>
        </Card>
      ) : null}
      <Modal visible={!!preview} transparent statusBarTranslucent animationType="fade" onRequestClose={() => setPreview(null)}>
        <View style={styles.viewer}>
          <Image source={preview} contentFit="contain" style={StyleSheet.absoluteFill} />
          <View style={{ position: 'absolute', right: 16, top: insets.top + 12 }}>
            <IconButton icon={X} label="Close photo" tone="dark" onPress={() => setPreview(null)} />
          </View>
        </View>
      </Modal>
    </DetailScreen>
  );
}

const styles = StyleSheet.create({
  hero: { aspectRatio: 1, borderRadius: radius.lg },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 10 },
  thumb: { aspectRatio: 3 / 4, borderRadius: radius.md },
  viewer: { flex: 1, backgroundColor: 'rgba(0,0,0,0.95)' },
});
