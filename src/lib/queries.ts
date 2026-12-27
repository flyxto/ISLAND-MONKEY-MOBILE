import { focusManager, QueryClient, useQuery } from '@tanstack/react-query';
import { AppState } from 'react-native';
import { api, ApiError } from './api';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      // Retry dropped connections and server hiccups, not refusals such as 404.
      retry: (count, error) => count < 2 && !(error instanceof ApiError && error.status >= 400 && error.status < 500),
    },
    mutations: { retry: false },
  },
});

/** Refresh stale data when the user comes back to the app. */
AppState.addEventListener('change', (state) => focusManager.setFocused(state === 'active'));

export const keys = {
  customer: ['customer'],
  points: ['points'],
  packages: ['packages'],
  addons: ['addons'],
  slots: ['slots'],
  bookings: ['bookings'],
  models: ['models'],
  modelRequests: ['model-requests'],
  partner: ['partner'],
  partnerTransactions: ['partner-transactions'],
  offers: ['offers'],
  model: ['model'],
  gigs: ['gigs'],
  modelBookings: ['model-bookings'],
} as const;

export const refresh = (...names: (keyof typeof keys)[]) =>
  Promise.all(names.map((name) => queryClient.invalidateQueries({ queryKey: keys[name] })));

export const useCustomer = () => useQuery({ queryKey: keys.customer, queryFn: api.customer });
export const usePackages = () => useQuery({ queryKey: keys.packages, queryFn: api.packages });
export const useAddons = () => useQuery({ queryKey: keys.addons, queryFn: api.addons });
export const useBookings = () => useQuery({ queryKey: keys.bookings, queryFn: api.bookings });
export const useModels = () => useQuery({ queryKey: keys.models, queryFn: api.models });
export const useModelRequests = () => useQuery({ queryKey: keys.modelRequests, queryFn: api.modelRequests });

export const useSlots = (date: string, studioRoom?: string) =>
  useQuery({
    queryKey: [...keys.slots, studioRoom, date],
    queryFn: () => api.slots(date, studioRoom!),
    enabled: !!studioRoom,
    staleTime: 0,
  });

export const usePointsHistory = (userId?: string) =>
  useQuery({
    queryKey: [...keys.points, userId],
    queryFn: async () => (await api.pointsHistory(userId!)).transactions,
    enabled: !!userId,
  });

export const usePartner = () => useQuery({ queryKey: keys.partner, queryFn: api.partner });
export const usePartnerTransactions = () =>
  useQuery({ queryKey: keys.partnerTransactions, queryFn: api.partnerTransactions });

/** The store's own offers. Without the id the API returns every store's. */
export const useOffers = (partnerId?: string) =>
  useQuery({ queryKey: [...keys.offers, partnerId], queryFn: () => api.offers(partnerId), enabled: !!partnerId });

export const useModel = () => useQuery({ queryKey: keys.model, queryFn: api.model });
export const useGigs = () => useQuery({ queryKey: keys.gigs, queryFn: api.gigs });
export const useModelBookings = () => useQuery({ queryKey: keys.modelBookings, queryFn: api.modelBookings });
