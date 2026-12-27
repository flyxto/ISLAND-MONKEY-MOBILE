import { CalendarDays, Camera, House, User } from 'lucide-react-native';
import { PortalTabs } from '@/components/tab-bar';

const ITEMS = [
  { name: 'index', label: 'Home', icon: House },
  { name: 'gigs', label: 'Gigs', icon: Camera },
  { name: 'bookings', label: 'Bookings', icon: CalendarDays },
  { name: 'profile', label: 'Profile', icon: User },
];

export default function ModelTabs() {
  return <PortalTabs items={ITEMS} />;
}
