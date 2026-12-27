import { isRunningInExpoGo } from 'expo';
import Constants from 'expo-constants';
import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { router } from 'expo-router';
import * as SecureStore from 'expo-secure-store';
import { useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';
import { Alert, AppState, Linking, Platform } from 'react-native';
import { api } from './api';
import { queryClient, refresh } from './queries';
import { getSession, onSessionChange, useSession } from './session';

const TOKEN_KEY = 'im.push';
const DISMISSED_KEY = 'im.push-dismissed';
const PERMISSION = ['notification-permission'];

const projectId: string | undefined = Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;

/** Expo Go can't receive push messages, and phones register under the app's Expo project. */
export const canPush = Platform.OS !== 'web' && !isRunningInExpoGo() && !!projectId;

/** Partners have nothing to be told about yet. */
const getsNotifications = () => {
  const role = getSession()?.role;
  return role === 'customer' || role === 'model';
};

if (Platform.OS !== 'web') {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

/** The API names these channels. Android drops messages for a channel that doesn't exist. */
async function createChannels() {
  const importance = AndroidImportance.HIGH;
  await Notifications.setNotificationChannelAsync('bookings', { name: 'Bookings and requests', importance });
  await Notifications.setNotificationChannelAsync('points', { name: 'Points', importance });
}

// ── Which phone gets whose messages ─────────────────────────────────────────

let registered = false;

async function syncDevice() {
  if (getsNotifications()) {
    if (registered || !(await Notifications.getPermissionsAsync()).granted) return;
    await createChannels();
    const { data: token } = await Notifications.getExpoPushTokenAsync({ projectId });
    // Saved first, so signing out can undo a registration whose reply got lost.
    await SecureStore.setItemAsync(TOKEN_KEY, token);
    await api.registerDevice(token);
    registered = true;
    return;
  }
  const token = await SecureStore.getItemAsync(TOKEN_KEY);
  if (!token) return;
  await api.unregisterDevice(token);
  await SecureStore.deleteItemAsync(TOKEN_KEY);
}

let queue = Promise.resolve();

/** One at a time, so a quick sign-out and sign-in can't finish in the wrong order. */
function sync() {
  if (!canPush) return queue;
  // Failures, such as being offline, are tried again when the app is next opened.
  queue = queue.then(syncDevice).catch(() => undefined);
  return queue;
}

/** Keeps the server's record of this phone in step with who is signed in. Call once at launch. */
export function startNotifications() {
  if (Platform.OS === 'web') return;
  let role = getSession()?.role;
  onSessionChange(() => {
    const next = getSession()?.role;
    if (next === role) return;
    if (role) {
      // The next person on this phone must not see or open these.
      Notifications.clearLastNotificationResponse();
      void Notifications.dismissAllNotificationsAsync();
    }
    role = next;
    registered = false;
    void sync();
  });
  AppState.addEventListener('change', (state) => {
    if (state === 'active') void sync();
  });
  void sync();
}

// ── Permission ──────────────────────────────────────────────────────────────

export function useNotificationPermission() {
  return useQuery({
    queryKey: PERMISSION,
    queryFn: async () => {
      const { granted, canAskAgain } = await Notifications.getPermissionsAsync();
      return { granted, canAskAgain, dismissed: !!(await SecureStore.getItemAsync(DISMISSED_KEY)) };
    },
    enabled: canPush,
    networkMode: 'always',
    // It can change in the phone's settings while the app is in the background.
    staleTime: 0,
  }).data;
}

const permissionChanged = () => queryClient.invalidateQueries({ queryKey: PERMISSION });

/** Shows the system prompt, or the phone's settings once Android no longer allows the prompt. */
export async function turnOnNotifications() {
  try {
    // Android 13 only shows its prompt when a channel exists.
    await createChannels();
    const { granted, canAskAgain } = await Notifications.getPermissionsAsync();
    if (!granted) {
      if (!canAskAgain) return await Linking.openSettings();
      await Notifications.requestPermissionsAsync();
    }
  } catch {
    Alert.alert("Notifications weren't turned on", "Please try again, or turn them on in your phone's settings.");
    return;
  }
  void sync();
  await permissionChanged();
}

export async function dismissNotificationsCard() {
  await SecureStore.setItemAsync(DISMISSED_KEY, '1');
  await permissionChanged();
}

// ── Receiving and tapping ───────────────────────────────────────────────────

interface Target {
  /** Loads the change the message is about. */
  refresh: () => unknown;
  role: 'customer' | 'model';
  open: () => void;
}

/** Turns the `data` sent by the API into a screen. Unknown or damaged data opens nothing. */
function toTarget(data: Record<string, unknown> | undefined): Target | null {
  const id = typeof data?.id === 'string' ? data.id : '';
  // `at` makes the list start fresh even if it is already open.
  const sessions = (tab: string) =>
    router.dismissTo({ pathname: '/customer/sessions', params: { tab, open: id, at: Date.now() } });

  switch (data?.type) {
    case 'booking':
      return { role: 'customer', refresh: () => refresh('bookings'), open: () => sessions(data.past ? 'past' : 'upcoming') };
    case 'modelRequest':
      return { role: 'customer', refresh: () => refresh('modelRequests'), open: () => sessions('models') };
    case 'points':
      return { role: 'customer', refresh: () => refresh('customer', 'points'), open: () => router.navigate('/customer/points') };
    case 'modelBooking':
      if (!id) return null;
      return {
        role: 'model',
        refresh: () => refresh('modelBookings', 'model'),
        open: () => router.navigate({ pathname: '/model/booking/[id]', params: { id } }),
      };
    case 'gig':
      if (!id) return null;
      return { role: 'model', refresh: () => refresh('gigs'), open: () => router.navigate({ pathname: '/model/gig/[id]', params: { id } }) };
    default:
      return null;
  }
}

/**
 * Refreshes data when a message arrives and opens its screen when it is tapped.
 *
 * Used by the customer and model layouts, not the root one: they only exist
 * once sign-in has settled, so a tap that starts the app can't be lost to the
 * redirect in `app/index.tsx`.
 */
export function useNotificationEvents() {
  const role = useSession()?.role;
  const response = Notifications.useLastNotificationResponse();

  useEffect(() => {
    const subscription = Notifications.addNotificationReceivedListener((notification) => {
      const target = toTarget(notification.request.content.data);
      if (target && target.role === role) void target.refresh();
    });
    return () => subscription.remove();
  }, [role]);

  useEffect(() => {
    if (!response) return;
    const timer = setTimeout(() => {
      Notifications.clearLastNotificationResponse();
      const target = toTarget(response.notification.request.content.data);
      if (!target || target.role !== role) return;
      void target.refresh();
      target.open();
    }, 0);
    return () => clearTimeout(timer);
  }, [response, role]);
}
