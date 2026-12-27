import { useMutation, useQuery } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import { CircleCheck, UserRoundX } from 'lucide-react-native';
import { useState } from 'react';
import { Alert, ScrollView, View } from 'react-native';
import { DetailScreen, goBack, Row } from '@/components/shell';
import { Avatar, Button, Card, Chip, DetailRow, Divider, Empty, Field, Loading, LoadError, Notice, Txt } from '@/components/ui';
import { api, ApiError, errorMessage, isConnectionError } from '@/lib/api';
import { fullName, lkr, number } from '@/lib/format';
import { haptics } from '@/lib/haptics';
import { parsePoints } from '@/lib/points';
import { refresh, useOffers, usePartner } from '@/lib/queries';
import type { ScannedCustomer } from '@/lib/types';
import { colors } from '@/theme';

export default function Redeem() {
  const { qr } = useLocalSearchParams<{ qr: string }>();
  // Always ask the server: a saved balance could be out of date.
  const lookup = useQuery({ queryKey: ['pass', qr], queryFn: () => api.lookupPass(qr), enabled: !!qr, staleTime: 0, gcTime: 0 });

  if (lookup.data) return <Form customer={lookup.data} onRecheck={lookup.refetch} />;
  const unknown = !qr || (lookup.error instanceof ApiError && lookup.error.status === 404);
  return (
    <DetailScreen title="Redeem points" onBack={goBack('/partner')}>
      {unknown ? (
        <Empty
          icon={UserRoundX}
          title="We don't recognise this pass"
          detail="Ask the customer to close and reopen their pass, then scan again."
          action={{ label: 'Scan again', onPress: goBack('/partner') }}
        />
      ) : lookup.error ? (
        <LoadError message={errorMessage(lookup.error)} onRetry={() => void lookup.refetch()} />
      ) : (
        <Loading />
      )}
    </DetailScreen>
  );
}

function Form({ customer, onRecheck }: { customer: ScannedCustomer; onRecheck: () => unknown }) {
  const partner = usePartner();
  const offers = useOffers(partner.data?.id);
  const [amount, setAmount] = useState('');
  const [item, setItem] = useState('');
  const name = fullName(customer) || 'Member';
  const { pointsBalance, conversionRateLKR } = customer.balance;
  const points = parsePoints(amount);
  const tooMany = points !== null && points > pointsBalance;

  const redeem = useMutation({
    mutationFn: (value: number) => api.deductPoints({ userId: customer.id, amount: value, description: item.trim() || undefined }),
    onSuccess: haptics.success,
    onError: haptics.error,
    onSettled: () => {
      void refresh('partner', 'partnerTransactions');
    },
  });

  // With no answer from the server the points may already be gone, so a
  // plain retry could charge the customer twice.
  const uncertain = isConnectionError(redeem.error);

  const confirm = () => {
    if (points === null || tooMany) return;
    Alert.alert(
      `Redeem ${number(points)} points?`,
      `${name} will have ${number(pointsBalance - points)} points left. This can't be undone in the app.`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Redeem', onPress: () => redeem.mutate(points) },
      ],
    );
  };

  if (redeem.data) {
    const spent = Math.abs(Number(redeem.data.transaction.amount));
    return (
      <DetailScreen
        title="Points redeemed"
        onBack={() => router.dismissTo('/partner')}
        footer={
          <Row>
            <Button kind="quiet" label="Scan another" onPress={goBack('/partner')} style={{ flex: 1 }} />
            <Button label="Done" onPress={() => router.dismissTo('/partner')} style={{ flex: 1 }} />
          </Row>
        }
      >
        <Card>
          <View style={{ alignItems: 'center', gap: 6, paddingVertical: 10 }}>
            <CircleCheck size={44} color={colors.green} />
            <Txt size={24}>{number(spent)} points</Txt>
            <Txt color={colors.muted}>worth {lkr(spent * conversionRateLKR)}</Txt>
          </View>
          <Divider />
          <DetailRow label="Customer" value={name} />
          <DetailRow label="Item" value={redeem.data.transaction.description ?? 'Points redeemed'} />
          <DetailRow label="Points left" value={number(redeem.data.newBalance)} />
        </Card>
      </DetailScreen>
    );
  }

  return (
    <DetailScreen
      title="Redeem points"
      onBack={goBack('/partner')}
      footer={
        uncertain ? (
          <Button label="Check history" onPress={() => router.dismissTo('/partner/history')} />
        ) : (
          <Button
            label={points && !tooMany ? `Redeem ${number(points)} points` : 'Redeem points'}
            disabled={points === null || tooMany}
            busy={redeem.isPending}
            onPress={confirm}
          />
        )
      }
    >
      <Card>
        <Row>
          <View style={{ borderRadius: 26, backgroundColor: colors.accent }}>
            <Avatar name={name} size={52} />
          </View>
          <View style={{ flex: 1 }}>
            <Txt size={17}>{name}</Txt>
            <Txt size={13} color={colors.muted}>
              {customer.memberId}
            </Txt>
          </View>
        </Row>
        <Divider />
        <DetailRow strong label="Balance" value={`${number(pointsBalance)} points`} />
      </Card>

      {uncertain ? (
        <Notice tone="amber">
          We lost the connection before the server answered, so these points may already be redeemed. Check your history before trying again.
        </Notice>
      ) : pointsBalance <= 0 ? (
        <Notice tone="amber">{`${name} has no points to redeem.`}</Notice>
      ) : (
        <Card style={{ gap: 16 }}>
          {offers.data?.length ? (
            <View style={{ gap: 8 }}>
              <Txt size={13} color={colors.body}>
                Your offers
              </Txt>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: 8 }}>
                {offers.data.map((o) => (
                  <Chip
                    key={o.id}
                    label={`${o.name} · ${number(o.pointsCost)}`}
                    selected={item === o.name && points === Number(o.pointsCost)}
                    disabled={Number(o.pointsCost) > pointsBalance}
                    onPress={() => {
                      setItem(o.name);
                      setAmount(String(Number(o.pointsCost)));
                    }}
                  />
                ))}
              </ScrollView>
            </View>
          ) : null}
          <Field
            label="Points to redeem"
            value={amount}
            onChangeText={setAmount}
            keyboardType="decimal-pad"
            placeholder="0"
            suffix="points"
            error={
              tooMany
                ? `${name} only has ${number(pointsBalance)} points.`
                : amount && points === null
                  ? 'Enter a number above 0, with up to 2 decimals.'
                  : null
            }
            hint={points ? `Worth ${lkr(points * conversionRateLKR)}` : `1 point = ${lkr(conversionRateLKR)}`}
          />
          <Field label="Item (optional)" value={item} onChangeText={setItem} placeholder="Blue denim jacket" maxLength={120} />
          {redeem.error ? <Notice>{errorMessage(redeem.error)}</Notice> : null}
          {redeem.error ? <Button small kind="quiet" label="Refresh balance" onPress={() => void onRecheck()} /> : null}
        </Card>
      )}
    </DetailScreen>
  );
}
