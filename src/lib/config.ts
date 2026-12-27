import Constants from 'expo-constants';

const trim = (value?: string) => (value ?? '').trim().replace(/\/+$/, '');

/**
 * In development, fall back to the computer running Metro, so a phone or
 * emulator on the same network reaches the local API without extra setup.
 */
function localApi(): string {
  if (!__DEV__) return '';
  const host = Constants.expoConfig?.hostUri?.split(':')[0];
  return host ? `http://${host}:3001` : '';
}

export const config = {
  /** API origin without the /api suffix. */
  apiUrl: trim(process.env.EXPO_PUBLIC_API_URL) || localApi(),
  /** Web app origin: it signs photo uploads until the API does. */
  webUrl: trim(process.env.EXPO_PUBLIC_WEB_URL),
  /** Public base URL of the Cloudflare R2 media bucket. */
  mediaUrl: trim(process.env.EXPO_PUBLIC_R2_PUBLIC_URL),
};
