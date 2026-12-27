import { router } from 'expo-router';
import { Camera, QrCode } from 'lucide-react-native';
import { fullName, lkr, number, studioTime } from '@/lib/format';
import { useCustomer } from '@/lib/queries';
import type { Booking, BookingStatus } from '@/lib/types';
import { DateRow } from './rows';
import { PortalHeader } from './shell';
import { Badge, DetailRow, IconButton, type Tone } from './ui';

export function CustomerHeader({ hero }: { hero?: boolean }) {
  const { data } = useCustomer();
  return (
    <PortalHeader
      name={fullName(data) || 'Island Monkey'}
      subtitle="Studio member"
      photo={data?.avatarUrl}
      onAvatarPress={() => router.push('/customer/profile')}
      right={hero ? undefined : <IconButton icon={QrCode} label="Show member pass" tone="header" onPress={() => router.push('/customer/pass')} />}
      hero={
        hero
          ? {
              label: 'Points balance',
              value: data ? number(data.balance.pointsBalance) : '–',
              note: data ? `1 point = ${lkr(data.balance.conversionRateLKR)}` : 'Island Monkey points',
            }
          : undefined
      }
    />
  );
}

const STATUS: Record<BookingStatus, { label: string; tone: Tone }> = {
  Pending: { label: 'Pending', tone: 'amber' },
  Approved: { label: 'Confirmed', tone: 'green' },
  Completed: { label: 'Completed', tone: 'slate' },
  Cancelled: { label: 'Cancelled', tone: 'rose' },
};

export function BookingRow({ booking, index, expanded, onPress }: { booking: Booking; index: number; expanded?: boolean; onPress: () => void }) {
  const when = studioTime(booking.dateTime);
  const status = STATUS[booking.status];
  const over = booking.status === 'Completed' || booking.status === 'Cancelled';
  return (
    <DateRow
      when={when}
      title={booking.package?.name ?? 'Studio session'}
      subtitle={`${when.time} • ${booking.studioRoom}`}
      icon={Camera}
      gradient={over ? 'done' : index % 2 === 0 ? 'warm' : 'cool'}
      right={<Badge label={status.label} tone={status.tone} />}
      expanded={expanded}
      onPress={onPress}
    >
      <DetailRow label="Booking code" value={booking.bookingCode} />
      <DetailRow label="Date" value={`${when.date}, ${when.time}`} />
      <DetailRow label="Duration" value={booking.duration} />
      <DetailRow label="Studio" value={booking.studioRoom} />
      {booking.addons.length > 0 ? (
        <DetailRow
          label="Add-ons"
          value={booking.addons.map((a) => `${a.addon?.name ?? 'Add-on'}${a.quantity > 1 ? ` × ${a.quantity}` : ''}`).join('\n')}
        />
      ) : null}
      <DetailRow strong label="Total" value={lkr(booking.amountLkr)} />
    </DateRow>
  );
}
