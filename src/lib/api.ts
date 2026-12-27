import { config } from './config';
import { clearSession, getSession, saveSession } from './session';
import type * as T from './types';

const TIMEOUT_MS = 20_000;

export class ApiError extends Error {
  constructor(
    message: string,
    /** HTTP status, or 0 when no answer arrived. */
    readonly status: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

/** No answer came back, so the server may or may not have acted on the request. */
export const isConnectionError = (error: unknown) => error instanceof ApiError && error.status === 0;

export const errorMessage = (error: unknown, fallback = 'Something went wrong. Please try again.') =>
  error instanceof Error && error.message ? error.message : fallback;

type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
type Query = Record<string, string | undefined>;

interface Options {
  method?: Method;
  body?: unknown;
  query?: Query;
}

function buildUrl(path: string, query?: Query) {
  if (!config.apiUrl) throw new ApiError('This build has no server address. Set EXPO_PUBLIC_API_URL and rebuild.', -1);
  const search = Object.entries(query ?? {})
    .filter((entry): entry is [string, string] => !!entry[1])
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
    .join('&');
  return `${config.apiUrl}/api${path}${search ? `?${search}` : ''}`;
}

async function send(path: string, { method = 'GET', body, query }: Options, token?: string) {
  const url = buildUrl(path, query);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(url, {
      method,
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        ...(body !== undefined && { 'Content-Type': 'application/json' }),
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    return { status: response.status, ok: response.ok, text: await response.text() };
  } catch {
    throw new ApiError("Can't reach Island Monkey. Check your internet connection and try again.", 0);
  } finally {
    clearTimeout(timer);
  }
}

function read<R>(response: { status: number; ok: boolean; text: string }): R {
  let data: unknown;
  try {
    data = response.text ? JSON.parse(response.text) : undefined;
  } catch {
    data = undefined;
  }
  if (response.ok) return data as R;
  const raw = (data as { message?: string | string[] } | undefined)?.message;
  const message = Array.isArray(raw) ? raw.join('\n') : raw;
  throw new ApiError(
    response.status >= 500 || !message ? 'The server had a problem. Please try again in a moment.' : message,
    response.status,
  );
}

let refreshing: Promise<T.Session> | null = null;

/** Parallel requests that all hit an expired token share one refresh. */
function refreshSession(stale: T.Session): Promise<T.Session> {
  const current = getSession();
  if (current && current.accessToken !== stale.accessToken) return Promise.resolve(current);

  refreshing ??= (async () => {
    try {
      const fresh = read<T.Session>(
        await send('/auth/refresh', { method: 'POST', body: { refreshToken: stale.refreshToken } }),
      );
      // The user may have signed out while this was in flight.
      if (getSession()?.refreshToken !== stale.refreshToken) throw new ApiError('You have been signed out.', 401);
      const next = { ...fresh, role: stale.role };
      await saveSession(next);
      return next;
    } catch (error) {
      // Only a rejected token ends the session. Being offline must not.
      const rejected = error instanceof ApiError && (error.status === 401 || error.status === 403);
      if (rejected && getSession()?.refreshToken === stale.refreshToken) await clearSession();
      throw error;
    }
  })().finally(() => {
    refreshing = null;
  });
  return refreshing;
}

async function request<R>(path: string, options: Options = {}): Promise<R> {
  const session = getSession();
  const response = await send(path, options, session?.accessToken);
  if (response.status !== 401 || !session) return read<R>(response);
  const fresh = await refreshSession(session);
  return read<R>(await send(path, options, fresh.accessToken));
}

const id = encodeURIComponent;

export const api = {
  // Account
  login: async (email: string, password: string, role: T.Role) => {
    const result = read<T.Session>(await send('/auth/login', { method: 'POST', body: { email, password, role } }));
    await saveSession({ accessToken: result.accessToken, refreshToken: result.refreshToken, role });
  },
  register: async (input: T.RegisterInput) => {
    const result = read<T.Session>(await send('/auth/register', { method: 'POST', body: input }));
    await saveSession({ accessToken: result.accessToken, refreshToken: result.refreshToken, role: input.role });
  },
  /** Answers the same whether or not the account exists. */
  forgotPassword: async (email: string, role: T.Role) =>
    read<unknown>(await send('/auth/forgot-password', { method: 'POST', body: { email, role } })),
  /** Uses up the emailed code. The token sets a new password once, within 15 minutes. */
  verifyResetCode: async (body: { email: string; role: T.Role; code: string }) =>
    read<{ resetToken: string }>(await send('/auth/verify-reset-code', { method: 'POST', body })),
  /** Signs them in with the new password. */
  resetPassword: async (resetToken: string, newPassword: string) => {
    const result = read<T.Session>(await send('/auth/reset-password', { method: 'POST', body: { resetToken, newPassword } }));
    await saveSession({ accessToken: result.accessToken, refreshToken: result.refreshToken, role: result.role });
  },
  deletionSummary: () => request<T.DeletionSummary>('/account/deletion'),
  deleteAccount: async (password: string) => {
    await request<unknown>('/account/delete', { method: 'POST', body: { password } });
    await clearSession();
  },
  logout: async () => {
    const session = getSession();
    await clearSession();
    if (!session) return;
    // Best effort: the phone is signed out even if the server can't be reached.
    await send('/auth/logout', { method: 'POST', body: { refreshToken: session.refreshToken } }, session.accessToken).catch(
      () => undefined,
    );
  },

  // Notifications
  registerDevice: (token: string) => request<unknown>('/notifications/devices/register', { method: 'POST', body: { token } }),
  /** Needs no session, so it still works after signing out. */
  unregisterDevice: async (token: string) =>
    read<unknown>(await send('/notifications/devices/unregister', { method: 'POST', body: { token } })),

  // Photos
  /** A short-lived link that accepts one photo of exactly this type and size, and the key to save afterwards. */
  photoUploadLink: (body: { type: T.PhotoUse; contentType: string; size: number }) =>
    request<{ uploadUrl: string; key: string }>('/uploads/photo', { method: 'POST', body }),

  // Customer
  customer: () => request<T.Customer>('/customers/me'),
  updateCustomer: (body: Partial<Pick<T.Customer, 'firstName' | 'lastName' | 'phone' | 'avatarUrl'>>) =>
    request<T.Customer>('/customers/me', { method: 'PATCH', body }),
  pointsHistory: (userId: string) =>
    request<{ transactions: T.PointTransaction[] }>(`/points/transactions/user/${id(userId)}`),
  packages: () => request<T.StudioPackage[]>('/packages'),
  addons: () => request<T.Addon[]>('/addons'),
  slots: (date: string, studioRoom: string) => request<T.Slot[]>('/bookings/slots', { query: { date, studioRoom } }),
  createBooking: (body: T.NewBooking) => request<T.Booking>('/bookings', { method: 'POST', body }),
  bookings: () => request<T.Booking[]>('/bookings/mine'),
  models: () => request<T.ModelListing[]>('/models'),
  requestModel: (body: { modelId: string; preferredDate?: string; notes?: string }) =>
    request<T.ModelRequest>('/model-requests', { method: 'POST', body }),
  modelRequests: () => request<T.ModelRequest[]>('/model-requests/mine'),
  cancelModelRequest: (requestId: string) =>
    request<T.ModelRequest>(`/model-requests/${id(requestId)}/cancel`, { method: 'PATCH' }),

  // Partner
  partner: () => request<T.Partner>('/partners/me'),
  updatePartner: (body: Partial<Pick<T.Partner, 'storeName' | 'phone' | 'avatarUrl'>>) =>
    request<T.Partner>('/partners/me', { method: 'PATCH', body }),
  partnerTransactions: () => request<T.PointTransaction[]>('/partners/me/transactions'),
  lookupPass: (qrValue: string) => request<T.ScannedCustomer>(`/customers/lookup/qr/${id(qrValue)}`),
  deductPoints: (body: { userId: string; amount: number; description?: string }) =>
    request<{ newBalance: number; transaction: T.PointTransaction }>('/points/deduct', { method: 'POST', body }),
  offers: (partnerId?: string) => request<T.Offer[]>('/offers', { query: { partnerId } }),
  createOffer: (body: T.OfferInput) => request<T.Offer>('/offers', { method: 'POST', body }),
  updateOffer: (offerId: string, body: T.OfferInput) =>
    request<T.Offer>(`/offers/${id(offerId)}`, { method: 'PUT', body }),

  // Model
  model: () => request<T.ModelProfile>('/models/me'),
  updateModel: (body: Record<string, unknown>) => request<T.ModelProfile>('/models/me', { method: 'PATCH', body }),
  setAvailability: (profileId: string, availability: T.Availability) =>
    request<unknown>(`/models/${id(profileId)}/availability`, { method: 'PATCH', body: { availability } }),
  gigs: () => request<T.Gig[]>('/gigs'),
  createGig: (body: T.GigInput) => request<T.Gig>('/gigs', { method: 'POST', body }),
  updateGig: (gigId: string, body: T.GigInput) => request<T.Gig>(`/gigs/${id(gigId)}`, { method: 'PUT', body }),
  deleteGig: (gigId: string) => request<unknown>(`/gigs/${id(gigId)}`, { method: 'DELETE' }),
  modelBookings: () => request<T.ModelBooking[]>('/model-bookings'),
  answerModelBooking: (bookingId: string, answer: 'accept' | 'reject') =>
    request<unknown>(`/model-bookings/${id(bookingId)}/${answer}`, { method: 'PATCH' }),
};
