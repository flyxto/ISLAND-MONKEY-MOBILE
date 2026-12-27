import { QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { startNotifications } from '@/lib/notifications';
import { clearPass } from '@/lib/pass';
import { queryClient } from '@/lib/queries';
import { getSession, loadSession, onSessionChange, useSession, useSessionLoaded } from '@/lib/session';
import { colors } from '@/theme';

void SplashScreen.preventAutoHideAsync();
void loadSession().then(startNotifications);

// One account's data must never show up under the next one.
onSessionChange(() => {
  if (getSession()) return;
  queryClient.clear();
  void clearPass().catch(() => undefined);
});

export default function RootLayout() {
  const loaded = useSessionLoaded();
  const role = useSession()?.role;

  useEffect(() => {
    if (loaded) void SplashScreen.hideAsync();
  }, [loaded]);

  if (!loaded) return null;
  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.frame } }}>
          <Stack.Screen name="index" />
          <Stack.Protected guard={!role}>
            <Stack.Screen name="(auth)" />
          </Stack.Protected>
          <Stack.Protected guard={role === 'customer'}>
            <Stack.Screen name="customer" />
          </Stack.Protected>
          <Stack.Protected guard={role === 'partner'}>
            <Stack.Screen name="partner" />
          </Stack.Protected>
          <Stack.Protected guard={role === 'model'}>
            <Stack.Screen name="model" />
          </Stack.Protected>
        </Stack>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}
