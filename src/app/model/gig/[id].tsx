import { useMutation } from '@tanstack/react-query';
import { useLocalSearchParams } from 'expo-router';
import { ImagePlus, Trash2, X } from 'lucide-react-native';
import { useState } from 'react';
import { Alert, Pressable, StyleSheet, View } from 'react-native';
import { GIG_STATUS } from '@/components/model';
import { DetailScreen, goBack, Row } from '@/components/shell';
import { Badge, Button, Card, Empty, Field, Loading, LoadError, Notice, Photo, Txt } from '@/components/ui';
import { api, errorMessage } from '@/lib/api';
import { haptics } from '@/lib/haptics';
import { canUpload, pickPhotos, uploadPhoto, type PickedPhoto } from '@/lib/media';
import { refresh, useGigs, useModel } from '@/lib/queries';
import type { Gig } from '@/lib/types';
import { colors, radius } from '@/theme';

/** /model/gig/new creates a gig, /model/gig/<id> edits one. */
export default function GigScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const gigs = useGigs();
  if (id === 'new') return <Form />;
  const gig = gigs.data?.find((g) => g.id === id);
  if (gig) return <Form gig={gig} />;
  return (
    <DetailScreen title="Edit gig" onBack={goBack('/model')}>
      {gigs.isFetching ? (
        <Loading />
      ) : gigs.error ? (
        <LoadError message={errorMessage(gigs.error)} onRetry={() => void gigs.refetch()} />
      ) : (
        <Empty title="Gig not found" />
      )}
    </DetailScreen>
  );
}

/** Either already stored (a key) or picked on this phone and waiting to upload. */
type GigPhoto = { key: string } | { picked: PickedPhoto };
const preview = (photo: GigPhoto) => ('key' in photo ? photo.key : photo.picked.uri);

const FIELDS = [
  { key: 'title', label: 'Title', placeholder: 'Editorial fashion shoot', min: 5 },
  { key: 'tag', label: 'Category', placeholder: 'Fashion and portfolio', min: 2 },
  { key: 'description', label: 'Description', placeholder: 'Style, mood, poses and what the client gets', min: 10, tall: true },
  { key: 'rate', label: 'Hourly rate', placeholder: '5000', suffix: 'LKR', numeric: true, min: 1 },
  { key: 'durationHours', label: 'Session length', placeholder: '2 Hours', min: 1 },
  { key: 'venueName', label: 'Venue', placeholder: 'Studio A', min: 2 },
  { key: 'highlightTitle', label: 'Highlight', placeholder: 'Studio wardrobe', min: 2 },
  { key: 'highlightSubtitle', label: 'Highlight details', placeholder: '2 outfit changes included', min: 2 },
  { key: 'whatsIncluded', label: "What's included", placeholder: 'Studio lighting, hair and makeup, 10 edits', hint: 'Separate items with commas.', min: 2, tall: true },
] as const;
type FormKey = (typeof FIELDS)[number]['key'];

function Form({ gig }: { gig?: Gig }) {
  const back = goBack('/model');
  const model = useModel();
  const [form, setForm] = useState<Record<FormKey, string>>({
    title: gig?.title ?? '',
    tag: gig?.tag ?? '',
    description: gig?.description ?? '',
    rate: gig ? String(Number(gig.hourlyRateLkr)) : '',
    durationHours: gig?.durationHours ?? '',
    venueName: gig?.venueName ?? '',
    highlightTitle: gig?.highlightTitle ?? '',
    highlightSubtitle: gig?.highlightSubtitle ?? '',
    whatsIncluded: gig?.whatsIncluded.join(', ') ?? '',
  });
  const [cover, setCover] = useState<GigPhoto | null>(gig?.coverImageUrl ? { key: gig.coverImageUrl } : null);
  const [gallery, setGallery] = useState<GigPhoto[]>((gig?.galleryImages ?? []).map((key) => ({ key })));
  const [checked, setChecked] = useState(false);

  const problem = (key: FormKey, min: number) => {
    const value = form[key].trim();
    if (key === 'rate') return /^\d+(\.\d{1,2})?$/.test(value) && Number(value) >= 500 ? null : 'Enter at least LKR 500.';
    if (value.length >= min) return null;
    return min === 1 ? 'This is needed.' : `Enter at least ${min} characters.`;
  };
  const valid = FIELDS.every((f) => !problem(f.key, f.min)) && !!cover;

  const save = useMutation({
    mutationFn: async () => {
      const ownerId = model.data?.id;
      if (!ownerId || !cover) throw new Error('Your profile is still loading. Please try again.');
      const store = async (photo: GigPhoto, type: 'gig-cover' | 'gig-gallery') =>
        'key' in photo ? photo.key : uploadPhoto(photo.picked, { type, category: 'gigs', ownerId });
      const coverImageUrl = await store(cover, 'gig-cover');
      // Remember finished uploads, so a retry doesn't send them again.
      setCover({ key: coverImageUrl });
      const galleryImages: string[] = [];
      for (const [i, photo] of gallery.entries()) {
        const key = await store(photo, 'gig-gallery');
        galleryImages.push(key);
        setGallery((g) => g.map((item, n) => (n === i ? { key } : item)));
      }
      const { rate, whatsIncluded, ...text } = form;
      const body = {
        ...text,
        hourlyRateLkr: Number(rate),
        whatsIncluded: whatsIncluded.split(',').map((s) => s.trim()).filter(Boolean),
        coverImageUrl,
        galleryImages,
      };
      return gig ? api.updateGig(gig.id, body) : api.createGig(body);
    },
    onSuccess: () => {
      haptics.success();
      void refresh('gigs');
      back();
    },
    onError: haptics.error,
  });

  const remove = useMutation({
    mutationFn: () => api.deleteGig(gig!.id),
    onSuccess: () => {
      void refresh('gigs');
      back();
    },
    onError: (error) => Alert.alert("Gig wasn't deleted", errorMessage(error)),
  });

  const confirmRemove = () =>
    Alert.alert('Delete this gig?', "This removes it for good. It can't be undone.", [
      { text: 'Keep gig', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => remove.mutate() },
    ]);

  const submit = () => {
    setChecked(true);
    if (valid) save.mutate();
    else haptics.error();
  };

  const busy = save.isPending || remove.isPending;
  return (
    <DetailScreen
      title={gig ? 'Edit gig' : 'New gig'}
      onBack={back}
      footer={<Button label={gig ? 'Save changes' : 'Send for review'} busy={save.isPending} disabled={busy} onPress={submit} />}
    >
      {gig ? <Badge {...GIG_STATUS[gig.status]} /> : null}
      {!canUpload && !cover ? (
        <Notice tone="amber">Photo uploads are not set up in this build yet, and a gig needs a cover photo.</Notice>
      ) : null}
      <Card>
        <Txt size={15}>Cover photo</Txt>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={cover ? 'Change cover photo' : 'Add cover photo'}
          disabled={!canUpload || busy}
          onPress={async () => {
            const [picked] = await pickPhotos();
            if (picked) setCover({ picked });
          }}
        >
          <Photo source={cover ? preview(cover) : null} style={styles.cover}>
            {!cover ? (
              <View style={styles.add}>
                <ImagePlus size={26} color={colors.accent} />
                <Txt size={13} color={colors.accentText}>
                  Add a cover photo
                </Txt>
              </View>
            ) : null}
          </Photo>
        </Pressable>
        {checked && !cover ? (
          <Txt size={12} color={colors.rose}>
            Add a cover photo.
          </Txt>
        ) : null}
        <Row style={{ justifyContent: 'space-between' }}>
          <Txt size={13} color={colors.muted}>
            {gallery.length} more {gallery.length === 1 ? 'photo' : 'photos'}
          </Txt>
          <Button
            small
            kind="quiet"
            icon={ImagePlus}
            label="Add photos"
            disabled={!canUpload || busy}
            onPress={async () => {
              const picked = await pickPhotos({ multiple: true });
              setGallery((g) => [...g, ...picked.map((p) => ({ picked: p }))]);
            }}
          />
        </Row>
        {gallery.length > 0 ? (
          <Row style={{ flexWrap: 'wrap', gap: 8 }}>
            {gallery.map((photo, i) => (
              <Photo key={preview(photo)} source={preview(photo)} style={styles.thumb}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Remove photo ${i + 1}`}
                  hitSlop={8}
                  disabled={busy}
                  onPress={() => setGallery((g) => g.filter((_, n) => n !== i))}
                  style={styles.remove}
                >
                  <X size={14} color={colors.white} />
                </Pressable>
              </Photo>
            ))}
          </Row>
        ) : null}
      </Card>
      <Card style={{ gap: 16 }}>
        {FIELDS.map((f) => (
          <Field
            key={f.key}
            label={f.label}
            placeholder={f.placeholder}
            value={form[f.key]}
            onChangeText={(value) => setForm((current) => ({ ...current, [f.key]: value }))}
            multiline={'tall' in f}
            suffix={'suffix' in f ? f.suffix : undefined}
            hint={'hint' in f ? f.hint : undefined}
            keyboardType={'numeric' in f ? 'decimal-pad' : 'default'}
            error={checked ? problem(f.key, f.min) : null}
          />
        ))}
      </Card>
      {save.error ? <Notice>{errorMessage(save.error)}</Notice> : null}
      {gig ? <Button kind="danger" icon={Trash2} label="Delete gig" busy={remove.isPending} disabled={busy} onPress={confirmRemove} /> : null}
    </DetailScreen>
  );
}

const styles = StyleSheet.create({
  cover: { height: 180, borderRadius: radius.md },
  add: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 6 },
  thumb: { width: 88, height: 88, borderRadius: radius.sm },
  remove: { position: 'absolute', top: 4, right: 4, width: 26, height: 26, borderRadius: 13, backgroundColor: 'rgba(0,0,0,0.6)', alignItems: 'center', justifyContent: 'center' },
});
