import { Stack } from 'expo-router';
import { useEffect } from 'react';
import { useNotificationEvents } from '@/lib/notifications';
import { savePass, toPass } from '@/lib/pass';
import { useCustomer } from '@/lib/queries';
import { colors } from '@/theme';

export const unstable_settings = { anchor: '(tabs)' };

export default function CustomerLayout() {
  const { data } = useCustomer();
  useNotificationEvents();

  // Keep the saved pass current so it opens without a connection.
  useEffect(() => {
    if (data) void savePass(toPass(data)).catch(() => undefined);
  }, [data]);

  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.frame } }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="pass" options={{ presentation: 'transparentModal', animation: 'fade', contentStyle: { backgroundColor: 'transparent' } }} />
      <Stack.Screen name="booked" options={{ gestureEnabled: false }} />
    </Stack>
  );
}
