import { router } from 'expo-router';
import { Camera, QrCode } from 'lucide-react-native';
import { Pressable } from 'react-native';
import { BookingRow, CustomerHeader } from '@/components/customer';
import { Frame, PanelList, QuickRow } from '@/components/shell';
import { Empty, GlassTile, Txt } from '@/components/ui';
import { refresh, useBookings } from '@/lib/queries';
import { colors } from '@/theme';

export default function CustomerHome() {
  const bookings = useBookings();
  const upcoming = (bookings.data ?? []).filter((b) => b.status === 'Pending' || b.status === 'Approved');

  return (
    <Frame>
      <CustomerHeader hero />
      <QuickRow>
        <GlassTile label="Talent" image={require('../../../../assets/images/talent.jpg')} onPress={() => router.navigate('/customer/models')} />
        <GlassTile label="My pass" icon={QrCode} onPress={() => router.push('/customer/pass')} />
        <GlassTile label="Studio" image={require('../../../../assets/images/studio.jpg')} onPress={() => router.navigate('/customer/packages')} />
      </QuickRow>
      <PanelList
        title="Upcoming sessions"
        right={
          <Pressable accessibilityRole="button" hitSlop={12} onPress={() => router.navigate('/customer/sessions')}>
            <Txt size={13} color={colors.muted}>
              View all
            </Txt>
          </Pressable>
        }
        data={upcoming}
        state={{ ...bookings, refetch: () => refresh('bookings', 'customer') }}
        keyOf={(b) => b.id}
        renderItem={(b, i) => (
          <BookingRow booking={b} index={i} onPress={() => router.navigate({ pathname: '/customer/sessions', params: { open: b.id, at: Date.now() } })} />
        )}
        empty={
          <Empty
            icon={Camera}
            title="No upcoming sessions"
            detail="Book the studio or podcast room and it will show up here."
            action={{ label: 'Browse packages', onPress: () => router.navigate('/customer/packages') }}
          />
        }
      />
    </Frame>
  );
}
