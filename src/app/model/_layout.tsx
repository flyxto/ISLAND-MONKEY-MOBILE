import { Stack } from 'expo-router';
import { useNotificationEvents } from '@/lib/notifications';
import { colors } from '@/theme';

export const unstable_settings = { anchor: '(tabs)' };

export default function ModelLayout() {
  useNotificationEvents();
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.frame } }} />;
}
