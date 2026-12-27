import { useMutation } from '@tanstack/react-query';
import { router } from 'expo-router';
import { Camera } from 'lucide-react-native';
import { ActivityIndicator, Alert, Switch, View } from 'react-native';
import { api, errorMessage } from '@/lib/api';
import { colomboTime, fullName, lkr, number } from '@/lib/format';
import { haptics } from '@/lib/haptics';
import { refresh, useModel } from '@/lib/queries';
import type { Availability, GigStatus, ModelBooking, ModelBookingStatus } from '@/lib/types';
import { colors } from '@/theme';
import { DateRow } from './rows';
import { PortalHeader, Row } from './shell';
import { Badge, Txt, type Tone } from './ui';

export function ModelHeader({ hero }: { hero?: boolean }) {
  const { data } = useModel();
  return (
    <PortalHeader
      name={fullName(data?.user) || 'Model'}
      subtitle={data?.modelCode ? `Model ID ${data.modelCode}` : 'Island Monkey model'}
      photo={data?.avatarUrl}
      onAvatarPress={() => router.navigate('/model/profile')}
      right={data ? <AvailabilitySwitch profileId={data.id} value={data.availability} /> : undefined}
      hero={hero ? { label: 'Points balance', value: data ? number(data.balance) : '–', note: data?.availability === 'Unavailable' ? 'Not taking new requests' : 'Open to bookings' } : undefined}
    />
  );
}

function AvailabilitySwitch({ profileId, value }: { profileId: string; value: Availability }) {
  const change = useMutation({
    mutationFn: (next: Availability) => api.setAvailability(profileId, next),
    onSuccess: haptics.success,
    onError: (error) => Alert.alert("Availability wasn't changed", errorMessage(error)),
    onSettled: () => refresh('model'),
  });
  const shown = change.isPending ? change.variables : value;
  return (
    <Row style={{ gap: 6 }}>
      {change.isPending ? <ActivityIndicator size="small" color={colors.white} /> : <Txt size={12} color={colors.white}>{shown === 'Available' ? 'Available' : 'Away'}</Txt>}
      <Switch
        accessibilityLabel="Available for bookings"
        value={shown === 'Available'}
        disabled={change.isPending}
        onValueChange={(on) => change.mutate(on ? 'Available' : 'Unavailable')}
        trackColor={{ true: '#047857', false: 'rgba(0,0,0,0.3)' }}
        thumbColor={colors.white}
      />
    </Row>
  );
}

export const MODEL_BOOKING_STATUS: Record<ModelBookingStatus, { label: string; tone: Tone }> = {
  pending: { label: 'Needs reply', tone: 'amber' },
  accepted: { label: 'Accepted', tone: 'green' },
  rejected: { label: 'Declined', tone: 'rose' },
  completed: { label: 'Completed', tone: 'slate' },
};

export const GIG_STATUS: Record<GigStatus, { label: string; tone: Tone }> = {
  pending: { label: 'In review', tone: 'amber' },
  active: { label: 'Live', tone: 'green' },
  rejected: { label: 'Rejected', tone: 'rose' },
};

export function ModelBookingRow({ booking }: { booking: ModelBooking }) {
  const when = colomboTime(booking.dateTime);
  const status = MODEL_BOOKING_STATUS[booking.status];
  return (
    <DateRow
      when={when}
      title={booking.gig?.title ?? booking.clientName}
      subtitle={`${when.time} • ${booking.location}`}
      icon={Camera}
      gradient={booking.status === 'accepted' ? 'cool' : booking.status === 'pending' ? 'warm' : 'done'}
      right={
        <View style={{ alignItems: 'flex-end', gap: 4 }}>
          <Badge label={status.label} tone={status.tone} />
          <Txt size={12} color={colors.muted}>
            {lkr(booking.paymentLkr)}
          </Txt>
        </View>
      }
      onPress={() => router.push(`/model/booking/${booking.id}`)}
    />
  );
}
