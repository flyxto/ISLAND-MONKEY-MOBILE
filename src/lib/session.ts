import * as SecureStore from 'expo-secure-store';
import { useSyncExternalStore } from 'react';
import type { Session } from './types';

const KEY = 'im.session';

let session: Session | null = null;
let loaded = false;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((listener) => listener());

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

/** Reads the saved session from the Android Keystore / iOS Keychain at launch. */
export async function loadSession() {
  try {
    const raw = await SecureStore.getItemAsync(KEY);
    session = raw ? (JSON.parse(raw) as Session) : null;
  } catch {
    // Keys are lost when a backup is restored on another phone: sign in again.
    session = null;
  }
  loaded = true;
  emit();
}

export const getSession = () => session;

export async function saveSession(next: Session) {
  session = next;
  emit();
  await SecureStore.setItemAsync(KEY, JSON.stringify(next));
}

export async function clearSession() {
  session = null;
  emit();
  await SecureStore.deleteItemAsync(KEY);
}

export const onSessionChange = subscribe;
export const useSession = () => useSyncExternalStore(subscribe, getSession);
export const useSessionLoaded = () => useSyncExternalStore(subscribe, () => loaded);
