import { router, useLocalSearchParams } from 'expo-router';
import { Check } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import { NotificationsCard } from '@/components/notifications';
import { DetailScreen, goBack } from '@/components/shell';
import { Badge, Button, Card, DetailRow, Divider, Txt } from '@/components/ui';
import { lkr, studioTime } from '@/lib/format';
import { colors } from '@/theme';

export default function Booked() {
  const p = useLocalSearchParams<{ name: string; code: string; at: string; total: string; status: string }>();
  const when = studioTime(p.at);
  const confirmed = p.status === 'Approved';
  return (
    <DetailScreen
      title={confirmed ? 'Booking confirmed' : 'Request sent'}
      onBack={goBack('/customer')}
      footer={
        <View style={{ gap: 10 }}>
          <Button label="View my sessions" onPress={() => router.dismissTo('/customer/sessions')} />
          <Button kind="quiet" label="Back to home" onPress={() => router.dismissTo('/customer')} />
        </View>
      }
    >
      <Card style={{ gap: 14 }}>
        <View style={{ alignItems: 'center', gap: 8 }}>
          <View style={styles.tick}>
            <Check size={30} color={colors.green} />
          </View>
          <View>
            <Badge label={confirmed ? 'Confirmed' : 'Waiting for the studio'} tone={confirmed ? 'green' : 'amber'} />
          </View>
          <Txt size={20} center>
            {confirmed ? 'Your session is booked' : 'Your time is on hold'}
          </Txt>
          <Txt size={13} weight="400" color={colors.muted} center>
            {confirmed
              ? 'Show your member pass when you arrive.'
              : 'Arrange payment with the studio. They will confirm your session once it is verified.'}
          </Txt>
        </View>
        <Divider />
        <DetailRow label="Package" value={p.name} />
        <DetailRow label="Date" value={when.date} />
        <DetailRow label="Start time" value={when.time} />
        <DetailRow label="Booking code" value={p.code} />
        <Divider />
        <DetailRow strong label="Total" value={lkr(p.total)} />
      </Card>
      <NotificationsCard
        detail={
          confirmed
            ? 'Get a reminder the day before, and hear about any change to your session.'
            : 'Find out as soon as the studio confirms, and get a reminder the day before.'
        }
      />
    </DetailScreen>
  );
}

const styles = StyleSheet.create({
  tick: { width: 60, height: 60, borderRadius: 30, backgroundColor: colors.greenTint, alignItems: 'center', justifyContent: 'center' },
});
