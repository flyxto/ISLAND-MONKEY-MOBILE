import { Stack } from 'expo-router';
import { colors } from '@/theme';

export const unstable_settings = { anchor: '(tabs)' };

export default function PartnerLayout() {
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.frame } }} />;
}
