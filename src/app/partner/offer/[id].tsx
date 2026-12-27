import { useMutation } from '@tanstack/react-query';
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { DetailScreen, goBack } from '@/components/shell';
import { Button, Card, Empty, Field, Loading, LoadError, Notice } from '@/components/ui';
import { api, errorMessage } from '@/lib/api';
import { haptics } from '@/lib/haptics';
import { parsePoints } from '@/lib/points';
import { refresh, useOffers, usePartner } from '@/lib/queries';
import type { Offer } from '@/lib/types';

/** /partner/offer/new creates an offer, /partner/offer/<id> edits one. */
export default function OfferScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const partner = usePartner();
  const offers = useOffers(partner.data?.id);
  if (id === 'new') return <Form />;
  const offer = offers.data?.find((o) => o.id === id);
  if (offer) return <Form offer={offer} />;
  return (
    <DetailScreen title="Edit offer" onBack={goBack('/partner')}>
      {offers.error ? (
        <LoadError message={errorMessage(offers.error)} onRetry={() => void offers.refetch()} />
      ) : offers.data ? (
        <Empty title="This offer is no longer active" />
      ) : (
        <Loading />
      )}
    </DetailScreen>
  );
}

function Form({ offer }: { offer?: Offer }) {
  const back = goBack('/partner');
  const [name, setName] = useState(offer?.name ?? '');
  const [description, setDescription] = useState(offer?.description ?? '');
  const [cost, setCost] = useState(offer ? String(Number(offer.pointsCost)) : '');
  const pointsCost = parsePoints(cost);
  const ready = !!name.trim() && !!description.trim() && pointsCost !== null;

  const save = useMutation({
    mutationFn: () => {
      const body = { name: name.trim(), description: description.trim(), pointsCost: pointsCost! };
      return offer ? api.updateOffer(offer.id, body) : api.createOffer(body);
    },
    onSuccess: () => {
      haptics.success();
      void refresh('offers');
      back();
    },
    onError: haptics.error,
  });

  return (
    <DetailScreen
      title={offer ? 'Edit offer' : 'New offer'}
      onBack={back}
      footer={<Button label={offer ? 'Save changes' : 'Create offer'} disabled={!ready} busy={save.isPending} onPress={() => save.mutate()} />}
    >
      <Card style={{ gap: 16 }}>
        <Field label="Offer name" value={name} onChangeText={setName} placeholder="Free iced coffee" />
        <Field label="Description" value={description} onChangeText={setDescription} multiline placeholder="What the member gets" />
        <Field
          label="Cost in points"
          value={cost}
          onChangeText={setCost}
          keyboardType="decimal-pad"
          suffix="points"
          error={cost && pointsCost === null ? 'Enter a number above 0, with up to 2 decimals.' : null}
        />
        {save.error ? <Notice>{errorMessage(save.error)}</Notice> : null}
      </Card>
    </DetailScreen>
  );
}
