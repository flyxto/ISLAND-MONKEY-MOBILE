import { router } from 'expo-router';
import { History, Pencil, QrCode } from 'lucide-react-native';
import { AccountCard, DeleteAccountRow, SignOutRow } from '@/components/account';
import { NotificationsRow } from '@/components/notifications';
import { MenuRow } from '@/components/rows';
import { DetailScreen, goBack } from '@/components/shell';
import { Card, Loading, LoadError } from '@/components/ui';
import { api, errorMessage } from '@/lib/api';
import { fullName } from '@/lib/format';
import { refresh, useCustomer } from '@/lib/queries';

export default function CustomerProfile() {
  const customer = useCustomer();
  const me = customer.data;
  return (
    <DetailScreen title="Profile" onBack={goBack('/customer')}>
      {me ? (
        <AccountCard
          name={fullName(me)}
          email={me.email}
          detail={`Member ID ${me.memberId}`}
          photo={me.avatarUrl}
          onPhoto={async (avatarUrl) => {
            await api.updateCustomer({ avatarUrl });
            await refresh('customer');
          }}
        />
      ) : customer.error ? (
        <LoadError message={errorMessage(customer.error)} onRetry={() => void customer.refetch()} />
      ) : (
        <Loading />
      )}
      <Card style={{ padding: 6, gap: 0 }}>
        <MenuRow icon={QrCode} title="Member pass" subtitle="Works without a connection" onPress={() => router.push('/customer/pass')} />
        {me ? (
          <>
            <MenuRow icon={History} title="Points history" onPress={() => router.push('/customer/points')} />
            <MenuRow icon={Pencil} title="Edit profile" onPress={() => router.push('/customer/edit-profile')} />
          </>
        ) : null}
        <NotificationsRow />
      </Card>
      <Card style={{ padding: 6, gap: 0 }}>
        <SignOutRow />
        <DeleteAccountRow role="customer" />
      </Card>
    </DetailScreen>
  );
}
