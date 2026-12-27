import { router } from 'expo-router';
import { CalendarDays, Camera, Plus } from 'lucide-react-native';
import { Pressable } from 'react-native';
import { ModelBookingRow, ModelHeader } from '@/components/model';
import { NotificationsCard } from '@/components/notifications';
import { Frame, PanelList, QuickRow } from '@/components/shell';
import { Empty, GlassTile, Txt } from '@/components/ui';
import { refresh, useModelBookings } from '@/lib/queries';
import { colors } from '@/theme';

export default function ModelHome() {
  const bookings = useModelBookings();
  const open = (bookings.data ?? []).filter((b) => b.status === 'pending' || b.status === 'accepted');
  // Bookings waiting for an answer come first.
  open.sort((a, b) => Number(b.status === 'pending') - Number(a.status === 'pending') || a.dateTime.localeCompare(b.dateTime));

  return (
    <Frame>
      <ModelHeader hero />
      <QuickRow>
        <GlassTile label="My gigs" icon={Camera} onPress={() => router.navigate('/model/gigs')} />
        <GlassTile label="New gig" icon={Plus} onPress={() => router.push('/model/gig/new')} />
      </QuickRow>
      <PanelList
        title="Upcoming bookings"
        right={
          <Pressable accessibilityRole="button" hitSlop={12} onPress={() => router.navigate('/model/bookings')}>
            <Txt size={13} color={colors.muted}>
              View all
            </Txt>
          </Pressable>
        }
        extra={<NotificationsCard detail="Hear about new bookings and gig approvals straight away." />}
        data={open.slice(0, 5)}
        state={{ ...bookings, refetch: () => refresh('modelBookings', 'model') }}
        keyOf={(b) => b.id}
        renderItem={(b) => <ModelBookingRow booking={b} />}
        empty={<Empty icon={CalendarDays} title="No upcoming bookings" detail="Bookings the studio arranges for you will show up here." />}
      />
    </Frame>
  );
}
