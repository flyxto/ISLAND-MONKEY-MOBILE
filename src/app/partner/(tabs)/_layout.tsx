import { History, House, Tag, User } from 'lucide-react-native';
import { PortalTabs } from '@/components/tab-bar';

const ITEMS = [
  { name: 'index', label: 'Home', icon: House },
  { name: 'history', label: 'History', icon: History },
  { name: 'offers', label: 'Offers', icon: Tag },
  { name: 'profile', label: 'Profile', icon: User },
];

export default function PartnerTabs() {
  return <PortalTabs items={ITEMS} />;
}
