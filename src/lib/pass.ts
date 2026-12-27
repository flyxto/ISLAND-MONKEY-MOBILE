import * as SecureStore from 'expo-secure-store';
import { fullName, number } from './format';
import type { Customer } from './types';

const KEY = 'im.pass';

export interface MemberPass {
  name: string;
  memberId: string;
  qrCodeValue: string;
  points: string;
  rate: number;
}

export const toPass = (c: Customer): MemberPass => ({
  name: fullName(c),
  memberId: c.memberId,
  qrCodeValue: c.qrCodeValue,
  points: number(c.balance.pointsBalance),
  rate: c.balance.conversionRateLKR,
});

/** The pass is kept on the phone so it still opens with no signal at the counter. */
export const savePass = (pass: MemberPass) => SecureStore.setItemAsync(KEY, JSON.stringify(pass));
export const clearPass = () => SecureStore.deleteItemAsync(KEY);

export async function loadPass(): Promise<MemberPass | null> {
  try {
    const raw = await SecureStore.getItemAsync(KEY);
    return raw ? (JSON.parse(raw) as MemberPass) : null;
  } catch {
    return null;
  }
}
