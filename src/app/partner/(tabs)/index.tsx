import { router } from 'expo-router';
import { ScanLine } from 'lucide-react-native';
import { Pressable, View } from 'react-native';
import { PartnerHeader, RedemptionRow } from '@/components/partner';
import { Frame, PanelList } from '@/components/shell';
import { Button, Empty, Txt } from '@/components/ui';
import { refresh, usePartnerTransactions } from '@/lib/queries';
import { colors } from '@/theme';

export default function PartnerHome() {
  const transactions = usePartnerTransactions();
  return (
    <Frame>
      <PartnerHeader hero />
      <View style={{ padding: 12 }}>
        <Button kind="glass" icon={ScanLine} label="Scan member pass" onPress={() => router.push('/partner/scan')} />
      </View>
      <PanelList
        title="Recent activity"
        right={
          <Pressable accessibilityRole="button" hitSlop={12} onPress={() => router.navigate('/partner/history')}>
            <Txt size={13} color={colors.muted}>
              View all
            </Txt>
          </Pressable>
        }
        data={(transactions.data ?? []).slice(0, 5)}
        state={{ ...transactions, refetch: () => refresh('partner', 'partnerTransactions') }}
        keyOf={(t) => t.id}
        renderItem={(t, i) => <RedemptionRow tx={t} index={i} />}
        empty={<Empty icon={ScanLine} title="No redemptions yet" detail="Scan a customer's member pass to redeem their points." />}
      />
    </Frame>
  );
}
