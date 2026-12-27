import { ArrowDownLeft, Coins, ShoppingBag } from 'lucide-react-native';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DateRow } from '@/components/rows';
import { Frame, goBack, PanelList, TitleBar } from '@/components/shell';
import { Badge, Empty, Txt } from '@/components/ui';
import { colomboTime, number } from '@/lib/format';
import { useCustomer, usePointsHistory } from '@/lib/queries';
import type { PointTransaction } from '@/lib/types';
import { colors } from '@/theme';

const KIND: Record<PointTransaction['type'], string> = {
  deposit: 'Points added',
  manual_scan: 'Points added',
  deduction: 'Points used',
  booking_payment: 'Booking payment',
};

export default function PointsHistory() {
  const customer = useCustomer();
  const history = usePointsHistory(customer.data?.id);
  const insets = useSafeAreaInsets();
  return (
    <Frame>
      <TitleBar title="Points history" top={insets.top} onBack={goBack('/customer')} />
      <PanelList
        title="Balance"
        right={customer.data ? <Badge tone="accent" label={`${number(customer.data.balance.pointsBalance)} points`} /> : null}
        data={history.data ?? []}
        state={customer.error && !customer.data ? customer : history}
        keyOf={(t) => t.id}
        renderItem={(t) => {
          const amount = Number(t.amount);
          const when = colomboTime(t.createdAt);
          return (
            <DateRow
              when={when}
              title={t.partner?.storeName ?? KIND[t.type]}
              subtitle={`${when.time}${t.description ? ` • ${t.description}` : ''}`}
              icon={amount < 0 ? ShoppingBag : ArrowDownLeft}
              gradient={amount < 0 ? 'warm' : 'cool'}
              right={
                <View>
                  <Txt color={amount < 0 ? colors.accentText : colors.green}>
                    {amount < 0 ? '−' : '+'}
                    {number(Math.abs(amount))}
                  </Txt>
                </View>
              }
            />
          );
        }}
        empty={<Empty icon={Coins} title="No points yet" detail="Points the studio gives you will show up here." />}
      />
    </Frame>
  );
}
