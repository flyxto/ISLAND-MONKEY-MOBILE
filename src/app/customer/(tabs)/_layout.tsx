import { Camera, House, Package, UsersRound } from 'lucide-react-native';
import { PortalTabs } from '@/components/tab-bar';

const ITEMS = [
  { name: 'index', label: 'Home', icon: House },
  { name: 'packages', label: 'Packages', icon: Package },
  { name: 'models', label: 'Models', icon: UsersRound },
  { name: 'sessions', label: 'Sessions', icon: Camera },
];

export default function CustomerTabs() {
  return <PortalTabs items={ITEMS} />;
}
