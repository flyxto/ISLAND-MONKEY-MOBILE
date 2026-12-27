import { useMutation } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import { Camera, UserRound } from 'lucide-react-native';
import { useState } from 'react';
import { Alert, View } from 'react-native';
import { BookingRow, CustomerHeader } from '@/components/customer';
import { DateRow } from '@/components/rows';
import { Frame, PanelList } from '@/components/shell';
import { Badge, Button, DetailRow, Empty, Notice, Segmented, Txt, type Tone } from '@/components/ui';
import { api, errorMessage } from '@/lib/api';
import { colomboTime, formatDay, fullName, lkr } from '@/lib/format';
import { refresh, useBookings, useModelRequests } from '@/lib/queries';
import type { ModelRequest } from '@/lib/types';
import { colors } from '@/theme';

type Tab = 'upcoming' | 'past' | 'models';
const TABS: { value: Tab; label: string }[] = [
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'past', label: 'Past' },
  { value: 'models', label: 'Models' },
];

/** Other screens link here with a tab or a booking to expand. `at` makes each link start fresh. */
export default function Sessions() {
  const { tab, open, at } = useLocalSearchParams<{ tab?: Tab; open?: string; at?: string }>();
  return <SessionsView key={at} startTab={tab ?? 'upcoming'} startOpen={open ?? null} />;
}

function SessionsView({ startTab, startOpen }: { startTab: Tab; startOpen: string | null }) {
  const [tab, setTab] = useState(startTab);
  const [open, setOpen] = useState(startOpen);

  const toggle = (id: string) => setOpen((current) => (current === id ? null : id));
  const filter = <Segmented value={tab} options={TABS} onChange={setTab} />;

  return (
    <Frame>
      <CustomerHeader />
      <View style={{ height: 12 }} />
      {tab === 'models' ? (
        <ModelRequests filter={filter} open={open} onToggle={toggle} />
      ) : (
        <StudioSessions key={tab} past={tab === 'past'} filter={filter} open={open} onToggle={toggle} />
      )}
    </Frame>
  );
}

interface ListProps {
  filter: React.ReactNode;
  open: string | null;
  onToggle: (id: string) => void;
}

function StudioSessions({ past, filter, open, onToggle }: ListProps & { past: boolean }) {
  const bookings = useBookings();
  const isPast = (status: string) => status === 'Completed' || status === 'Cancelled';
  const list = (bookings.data ?? []).filter((b) => isPast(b.status) === past);
  if (past) list.reverse(); // The API sorts oldest first.
  return (
    <PanelList
      title="My sessions"
      extra={filter}
      data={list}
      state={bookings}
      keyOf={(b) => b.id}
      renderItem={(b, i) => <BookingRow booking={b} index={i} expanded={open === b.id} onPress={() => onToggle(b.id)} />}
      empty={
        past ? (
          <Empty icon={Camera} title="No past sessions" />
        ) : (
          <Empty icon={Camera} title="No upcoming sessions" action={{ label: 'Browse packages', onPress: () => router.navigate('/customer/packages') }} />
        )
      }
    />
  );
}

const STATUS: Record<ModelRequest['status'], { label: string; tone: Tone }> = {
  pending: { label: 'Waiting', tone: 'amber' },
  assigned: { label: 'Confirmed', tone: 'green' },
  rejected: { label: 'Declined', tone: 'rose' },
  cancelled: { label: 'Cancelled', tone: 'slate' },
};

function ModelRequests({ filter, open, onToggle }: ListProps) {
  const requests = useModelRequests();
  return (
    <PanelList
      title="My sessions"
      extra={filter}
      data={requests.data ?? []}
      state={requests}
      keyOf={(r) => r.id}
      renderItem={(r) => <RequestRow request={r} expanded={open === r.id} onPress={() => onToggle(r.id)} />}
      empty={
        <Empty
          icon={UserRound}
          title="No model requests"
          detail="Open a model's profile to ask the studio for a booking."
          action={{ label: 'See models', onPress: () => router.navigate('/customer/models') }}
        />
      }
    />
  );
}

function RequestRow({ request: r, expanded, onPress }: { request: ModelRequest; expanded: boolean; onPress: () => void }) {
  const booking = r.modelBooking;
  const model = booking?.model ?? r.requestedModel;
  const when = booking ? colomboTime(booking.dateTime) : r.preferredDate ? colomboTime(r.preferredDate) : { month: 'Date', day: '–', time: '', date: '' };
  const status = STATUS[r.status];
  const cancel = useMutation({ mutationFn: () => api.cancelModelRequest(r.id), onSettled: () => refresh('modelRequests') });

  const confirmCancel = () =>
    Alert.alert('Cancel this request?', `The studio will stop arranging a booking with ${fullName(model.user)}.`, [
      { text: 'Keep request', style: 'cancel' },
      { text: 'Cancel request', style: 'destructive', onPress: () => cancel.mutate() },
    ]);

  return (
    <DateRow
      when={when}
      title={fullName(model.user)}
      subtitle={booking ? when.time : r.preferredDate ? 'Preferred date' : r.status === 'pending' ? 'Date to be confirmed' : 'No date set'}
      icon={UserRound}
      gradient={r.status === 'assigned' ? 'cool' : r.status === 'pending' ? 'warm' : 'done'}
      right={<Badge label={status.label} tone={status.tone} />}
      expanded={expanded}
      onPress={onPress}
    >
      <DetailRow label="Request code" value={r.requestCode} />
      {booking ? (
        <>
          {booking.model.id !== r.requestedModel.id ? (
            <Notice tone="amber">{`The studio assigned ${fullName(booking.model.user)} instead of ${fullName(r.requestedModel.user)}.`}</Notice>
          ) : null}
          <DetailRow label="Date" value={`${when.date}, ${when.time}`} />
          <DetailRow label="Duration" value={booking.duration} />
          <DetailRow label="Location" value={booking.location} />
          <DetailRow strong label="Price" value={lkr(booking.paymentLkr)} />
        </>
      ) : (
        <>
          {r.preferredDate ? <DetailRow label="Preferred date" value={formatDay(r.preferredDate)} /> : null}
          {r.notes ? <DetailRow label="Your notes" value={r.notes} /> : null}
          {r.status === 'rejected' && r.adminNotes ? <DetailRow label="From the studio" value={r.adminNotes} /> : null}
          {r.status === 'pending' ? (
            <>
              <Txt size={13} weight="400" color={colors.muted}>
                The studio will contact the model and call you to confirm the date, time and price.
              </Txt>
              {cancel.error ? <Notice>{errorMessage(cancel.error)}</Notice> : null}
              <Button small kind="danger" label="Cancel request" busy={cancel.isPending} onPress={confirmCancel} style={{ alignSelf: 'flex-start' }} />
            </>
          ) : null}
        </>
      )}
    </DateRow>
  );
}
