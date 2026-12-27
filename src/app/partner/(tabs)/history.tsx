import { History as HistoryIcon } from 'lucide-react-native';
import { useState } from 'react';
import { PartnerHeader, RedemptionRow } from '@/components/partner';
import { Frame, PanelList, SearchBar } from '@/components/shell';
import { Badge, Empty } from '@/components/ui';
import { fullName } from '@/lib/format';
import { usePartnerTransactions } from '@/lib/queries';

export default function History() {
  const transactions = usePartnerTransactions();
  const [search, setSearch] = useState('');
  const query = search.trim().toLowerCase();
  const shown = (transactions.data ?? []).filter(
    (t) => !query || `${t.description ?? ''} ${fullName(t.user)} ${t.user?.memberId ?? ''}`.toLowerCase().includes(query),
  );
  return (
    <Frame>
      <PartnerHeader />
      <SearchBar value={search} onChange={setSearch} placeholder="Search by item, name or member ID" />
      <PanelList
        title="Redemption history"
        right={transactions.data ? <Badge label={`${shown.length}`} /> : null}
        data={shown}
        state={transactions}
        keyOf={(t) => t.id}
        renderItem={(t, i) => <RedemptionRow tx={t} index={i} />}
        empty={<Empty icon={HistoryIcon} title={query ? 'Nothing matches that search' : 'No redemptions yet'} />}
      />
    </Frame>
  );
}
