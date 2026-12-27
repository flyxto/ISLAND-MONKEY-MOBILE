import type { Decimal } from './types';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
/** Sri Lanka is UTC+5:30 all year. */
const COLOMBO_OFFSET_MS = 330 * 60_000;

export interface TimeParts {
  month: string;
  day: string;
  time: string;
  /** "Fri, Nov 20, 2026" */
  date: string;
}

const pad = (n: number) => String(n).padStart(2, '0');

function parts(ms: number): TimeParts {
  const d = new Date(ms);
  if (Number.isNaN(d.getTime())) return { month: '', day: '–', time: '', date: 'Date to be confirmed' };
  const hours = d.getUTCHours();
  const month = MONTHS[d.getUTCMonth()];
  const day = String(d.getUTCDate());
  return {
    month,
    day,
    time: `${hours % 12 || 12}:${pad(d.getUTCMinutes())} ${hours >= 12 ? 'PM' : 'AM'}`,
    date: `${DAYS[d.getUTCDay()]}, ${month} ${day}, ${d.getUTCFullYear()}`,
  };
}

/**
 * Studio bookings store the studio's wall-clock time as if it were UTC
 * (a 10:00 AM slot is saved as 10:00Z), so they must not be shifted.
 */
export const studioTime = (iso: string) => parts(new Date(iso).getTime());

/** Real instants (model bookings, transactions), shown in Sri Lanka time. */
export const colomboTime = (iso: string) => parts(new Date(iso).getTime() + COLOMBO_OFFSET_MS);

const colomboNow = () => new Date(Date.now() + COLOMBO_OFFSET_MS);

/** Today in Sri Lanka as YYYY-MM-DD, whatever the phone's time zone. */
export const todayInColombo = () => colomboNow().toISOString().slice(0, 10);

/** Whether a slot such as "02:00 PM" on a YYYY-MM-DD date has already started. */
export function slotHasPassed(date: string, slot: string): boolean {
  const today = todayInColombo();
  if (date !== today) return date < today;
  const match = /^(\d{1,2}):(\d{2}) (AM|PM)$/.exec(slot);
  if (!match) return false;
  const minutes = ((Number(match[1]) % 12) + (match[3] === 'PM' ? 12 : 0)) * 60 + Number(match[2]);
  const now = colomboNow();
  return minutes <= now.getUTCHours() * 60 + now.getUTCMinutes();
}

export const toDateString = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** YYYY-MM-DD as a local date, for date pickers. */
export function fromDateString(value: string): Date {
  const [y, m, d] = value.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export const formatDay = (value: string) => parts(new Date(`${value.slice(0, 10)}T00:00:00Z`).getTime()).date;

export const monthName = (index: number) =>
  ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][index];

export function number(value: Decimal | null | undefined): string {
  const n = Number(value ?? 0);
  const [whole, cents] = (Number.isFinite(n) ? n : 0).toFixed(2).split('.');
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return cents === '00' ? grouped : `${grouped}.${cents}`;
}

export const lkr = (value: Decimal | null | undefined) => `LKR ${number(value)}`;

export const fullName = (p?: { firstName?: string | null; lastName?: string | null } | null) =>
  [p?.firstName, p?.lastName].filter(Boolean).join(' ').trim();

export const initials = (name: string) => {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return 'IM';
  const last = words.length > 1 ? words[words.length - 1][0] : '';
  return (words[0][0] + last).toUpperCase();
};
