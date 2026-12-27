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
  /** Public base URL of the Cloudflare R2 media bucket. Photo uploads are off when empty. */
  mediaUrl: trim(process.env.EXPO_PUBLIC_R2_PUBLIC_URL),
};
