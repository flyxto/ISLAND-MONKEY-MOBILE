import { CalendarDays } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';
import { ModelBookingRow, ModelHeader } from '@/components/model';
import { Frame, PanelList } from '@/components/shell';
import { Empty, Segmented } from '@/components/ui';
import { useModelBookings } from '@/lib/queries';
import type { ModelBookingStatus } from '@/lib/types';

type Tab = 'pending' | 'accepted' | 'past';
const TABS: { value: Tab; label: string }[] = [
  { value: 'pending', label: 'Needs reply' },
  { value: 'accepted', label: 'Accepted' },
  { value: 'past', label: 'Past' },
];
const tabOf = (status: ModelBookingStatus): Tab => (status === 'pending' || status === 'accepted' ? status : 'past');
const EMPTY: Record<Tab, string> = { pending: 'Nothing needs a reply', accepted: 'No accepted bookings', past: 'No past bookings' };

export default function ModelBookings() {
  const bookings = useModelBookings();
  const [chosen, setTab] = useState<Tab | null>(null);
  const all = bookings.data ?? [];
  const tab = chosen ?? (all.some((b) => b.status === 'pending') ? 'pending' : 'accepted');
  const list = all.filter((b) => tabOf(b.status) === tab);
  if (tab === 'past') list.reverse();

  return (
    <Frame>
      <ModelHeader />
      <View style={{ height: 12 }} />
      <PanelList
        title="My bookings"
        extra={<Segmented value={tab} options={TABS} onChange={setTab} />}
        data={list}
        state={bookings}
        keyOf={(b) => b.id}
        renderItem={(b) => <ModelBookingRow booking={b} />}
        empty={<Empty icon={CalendarDays} title={EMPTY[tab]} />}
      />
    </Frame>
  );
}
