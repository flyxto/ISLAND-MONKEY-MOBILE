import { useMutation } from '@tanstack/react-query';
import { useLocalSearchParams } from 'expo-router';
import { Alert } from 'react-native';
import { MODEL_BOOKING_STATUS } from '@/components/model';
import { DetailScreen, goBack, Row } from '@/components/shell';
import { Badge, Button, Card, DetailRow, Divider, Empty, Loading, LoadError, Notice, Txt } from '@/components/ui';
import { api, errorMessage } from '@/lib/api';
import { colomboTime, lkr } from '@/lib/format';
import { haptics } from '@/lib/haptics';
import { refresh, useModelBookings } from '@/lib/queries';
import { colors } from '@/theme';

export default function ModelBookingDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  // From the model's own list, so this screen can only show their bookings.
  const bookings = useModelBookings();
  const booking = bookings.data?.find((b) => b.id === id);
  const back = goBack('/model');

  const answer = useMutation({
    mutationFn: (choice: 'accept' | 'reject') => api.answerModelBooking(id, choice),
    onSuccess: haptics.success,
    onError: haptics.error,
    onSettled: () => refresh('modelBookings'),
  });

  if (!booking) {
    return (
      <DetailScreen title="Booking" onBack={back}>
        {bookings.isFetching ? (
          <Loading />
        ) : bookings.error ? (
          <LoadError message={errorMessage(bookings.error)} onRetry={() => void bookings.refetch()} />
        ) : (
          <Empty title="Booking not found" />
        )}
      </DetailScreen>
    );
  }

  const when = colomboTime(booking.dateTime);
  const status = MODEL_BOOKING_STATUS[booking.status];
  const decline = () =>
    Alert.alert('Decline this booking?', 'The studio will need to find someone else for this shoot.', [
      { text: 'Go back', style: 'cancel' },
      { text: 'Decline', style: 'destructive', onPress: () => answer.mutate('reject') },
    ]);

  return (
    <DetailScreen
      title="Booking"
      onBack={back}
      footer={
        booking.status === 'pending' ? (
          <Row>
            <Button kind="danger" label="Decline" disabled={answer.isPending} onPress={decline} style={{ flex: 1 }} />
            <Button label="Accept booking" busy={answer.isPending} onPress={() => answer.mutate('accept')} style={{ flex: 2 }} />
          </Row>
        ) : undefined
      }
    >
      <Card>
        <Row style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Txt size={20} style={{ flex: 1 }}>
            {booking.gig?.title ?? booking.clientName}
          </Txt>
          <Badge label={status.label} tone={status.tone} />
        </Row>
        {!booking.gigId ? (
          <Txt size={13} color={colors.accentText}>
            Booked by the studio{booking.request ? ` · ${booking.request.requestCode}` : ''}
          </Txt>
        ) : null}
        <Divider />
        <DetailRow label="Client" value={booking.clientName} />
        <DetailRow label="Date" value={when.date} />
        <DetailRow label="Start time" value={when.time} />
        <DetailRow label="Duration" value={booking.duration} />
        <DetailRow label="Location" value={booking.location} />
        <Divider />
        <DetailRow strong label="Payment" value={lkr(booking.paymentLkr)} />
      </Card>
      {booking.notes ? (
        <Card style={{ gap: 6 }}>
          <Txt size={15}>Notes</Txt>
          <Txt weight="400" color={colors.body}>
            {booking.notes}
          </Txt>
        </Card>
      ) : null}
      {answer.error ? <Notice>{errorMessage(answer.error)}</Notice> : null}
    </DetailScreen>
  );
}
