import { useMutation, useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Alert, View } from 'react-native';
import { DetailScreen, goBack } from '@/components/shell';
import { Button, Card, Field, Loading, LoadError, Notice, Txt } from '@/components/ui';
import { api, errorMessage } from '@/lib/api';
import { haptics } from '@/lib/haptics';
import { colors } from '@/theme';

const count = (n: number, one: string, many = `${one}s`) => `${n.toLocaleString('en-US')} ${n === 1 ? one : many}`;

/** Google Play requires a way to delete an account inside the app. */
export function DeleteAccount({ role }: { role: 'customer' | 'model' }) {
  const [password, setPassword] = useState('');
  const summary = useQuery({ queryKey: ['deletion'], queryFn: api.deletionSummary, staleTime: 0, gcTime: 0 });
  const remove = useMutation({
    mutationFn: () => api.deleteAccount(password),
    onSuccess: () => {
      haptics.success();
      Alert.alert('Account deleted', 'Your account and personal details are gone.');
    },
    onError: haptics.error,
  });

  const confirm = () =>
    Alert.alert('Delete your account?', "This can't be undone.", [
      { text: 'Keep account', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => remove.mutate() },
    ]);

  const data = summary.data;
  const lost = data
    ? [
        data.points > 0 && `${count(data.points, 'unused point')}`,
        data.upcomingBookings > 0 && `${count(data.upcomingBookings, 'upcoming studio booking')}, which will be cancelled`,
        data.upcomingJobs > 0 && `${count(data.upcomingJobs, 'upcoming model booking')}, which will be cancelled`,
      ].filter((line): line is string => !!line)
    : [];

  return (
    <DetailScreen
      title="Delete account"
      onBack={goBack(`/${role}`)}
      footer={
        data ? <Button kind="danger" label="Delete my account" busy={remove.isPending} disabled={!password} onPress={confirm} /> : undefined
      }
    >
      {data ? (
        <>
          {lost.length > 0 ? (
            <Card>
              <Txt size={15}>You will lose</Txt>
              <Lines items={lost} />
              {data.upcomingBookings > 0 ? (
                <Notice tone="amber">If you have paid for a booking, contact the studio about a refund before you delete your account.</Notice>
              ) : null}
            </Card>
          ) : null}
          <Card>
            <Txt size={15}>What is deleted</Txt>
            <Lines
              items={[
                'Your name, email, phone number and photos',
                role === 'model' ? 'Your model profile, measurements and gigs' : 'Your member pass',
                'Your sign-in on every device',
              ]}
            />
            <Txt size={13} weight="400" color={colors.muted}>
              The studio keeps records of past bookings, payments and points for its accounts, without your name or contact details.
            </Txt>
          </Card>
          <Card>
            <Field
              label="Enter your password to confirm"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoComplete="current-password"
              autoCapitalize="none"
            />
            {remove.error ? <Notice>{errorMessage(remove.error)}</Notice> : null}
          </Card>
        </>
      ) : summary.error ? (
        <LoadError message={errorMessage(summary.error)} onRetry={() => void summary.refetch()} />
      ) : (
        <Loading />
      )}
    </DetailScreen>
  );
}

const Lines = ({ items }: { items: string[] }) => (
  <View style={{ gap: 6 }}>
    {items.map((item) => (
      <Txt key={item} weight="400" color={colors.body}>
        {`•  ${item}`}
      </Txt>
    ))}
  </View>
);
