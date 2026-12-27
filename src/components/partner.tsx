import { router } from 'expo-router';
import { ScanLine, ShoppingBag } from 'lucide-react-native';
import { colomboTime, fullName, number } from '@/lib/format';
import { usePartner } from '@/lib/queries';
import type { PointTransaction } from '@/lib/types';
import { colors } from '@/theme';
import { DateRow } from './rows';
import { PortalHeader } from './shell';
import { IconButton, Txt } from './ui';

export function PartnerHeader({ hero }: { hero?: boolean }) {
  const { data } = usePartner();
  const count = data?.transactionsProcessedCount ?? 0;
  return (
    <PortalHeader
      name={data?.storeName ?? 'Partner store'}
      subtitle="Partner store"
      photo={data?.avatarUrl}
      onAvatarPress={() => router.navigate('/partner/profile')}
      right={hero ? undefined : <IconButton icon={ScanLine} label="Scan a member pass" tone="header" onPress={() => router.push('/partner/scan')} />}
      hero={
        hero
          ? {
              label: 'Points redeemed today',
              value: data ? number(data.dailyPointsProcessed) : '–',
              note: `${count} ${count === 1 ? 'transaction' : 'transactions'} today`,
            }
          : undefined
      }
    />
  );
}

export function RedemptionRow({ tx, index }: { tx: PointTransaction; index: number }) {
  const when = colomboTime(tx.createdAt);
  return (
    <DateRow
      when={when}
      title={tx.description || 'Points redeemed'}
      subtitle={`${when.time} • ${fullName(tx.user) || 'Member'}`}
      icon={ShoppingBag}
      gradient={index % 2 === 0 ? 'warm' : 'cool'}
      right={<Txt color={colors.accentText}>{number(Math.abs(Number(tx.amount)))} pts</Txt>}
    />
  );
}
