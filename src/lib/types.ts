export type Role = 'customer' | 'partner' | 'model';
/** Where a photo is used. The API picks the storage folder from it. */
export type PhotoUse = 'profile' | 'gig-cover' | 'gig-gallery';

/** Prisma decimals arrive as strings, so wrap them in Number() before use. */
export type Decimal = string | number;

export interface Session {
  accessToken: string;
  refreshToken: string;
  role: Role;
}

/** What deleting the account would take with it. */
export interface DeletionSummary {
  upcomingBookings: number;
  upcomingJobs: number;
  points: number;
}

export interface Balance {
  pointsBalance: number;
  conversionRateLKR: number;
  formattedPoints: string;
}

export interface Customer {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  memberId: string;
  qrCodeValue: string;
  avatarUrl: string | null;
  balance: Balance;
}

/** What a partner sees after scanning a member pass. */
export type ScannedCustomer = Pick<
  Customer,
  'id' | 'firstName' | 'lastName' | 'phone' | 'memberId' | 'qrCodeValue' | 'balance'
>;

export interface StudioPackage {
  id: string;
  name: string;
  description: string;
  priceLkr: Decimal;
  additionalHourPriceLkr: Decimal | null;
  category: 'STUDIO' | 'PODCAST';
  isBestSeller: boolean;
  durationHours: string;
  studioName: string;
  photographersCount: number;
  highlightTitle: string;
  highlightSubtitle: string;
  whatsIncluded: string[];
  imageUrl: string | null;
}

export interface Addon {
  id: string;
  name: string;
  type: 'EQUIPMENT' | 'EDITING';
  priceLkr: Decimal;
  description: string | null;
}

export interface Slot {
  time: string;
  available: boolean;
}

export type BookingStatus = 'Pending' | 'Approved' | 'Completed' | 'Cancelled';

export interface Booking {
  id: string;
  bookingCode: string;
  studioRoom: string;
  /** Studio wall-clock time stored as UTC. Format with studioTime(). */
  dateTime: string;
  duration: string;
  amountLkr: Decimal;
  status: BookingStatus;
  package: { name: string; studioName: string; category: string } | null;
  addons: { id: string; quantity: number; addon: { name: string } | null }[];
}

export interface NewBooking {
  packageId: string;
  date: string;
  time: string;
  studioRoom: string;
  extraHours: number;
  addons: { addonId: string; quantity: number }[];
  notes?: string;
}

export interface ModelListing {
  id: string;
  modelCode: string | null;
  handle: string;
  bio: string | null;
  specialty: string | null;
  avatarUrl: string | null;
  availability: Availability;
  location: string | null;
  gender: string | null;
  origin: string | null;
  modelingType: string[];
  availableForInternational: boolean;
  user: { firstName: string; lastName: string } | null;
  gigs: { id: string; coverImageUrl: string | null; galleryImages: string[]; status: GigStatus }[];
}

export type Availability = 'Available' | 'Unavailable';

export interface ModelSummary {
  id: string;
  modelCode: string | null;
  handle: string;
  avatarUrl: string | null;
  user: { firstName: string; lastName: string };
}

export interface ModelRequest {
  id: string;
  requestCode: string;
  status: 'pending' | 'assigned' | 'rejected' | 'cancelled';
  preferredDate: string | null;
  notes: string | null;
  adminNotes: string | null;
  requestedModel: ModelSummary;
  modelBooking: {
    id: string;
    dateTime: string;
    duration: string;
    location: string;
    paymentLkr: Decimal;
    model: ModelSummary;
  } | null;
}

export interface PointTransaction {
  id: string;
  amount: Decimal;
  type: 'deposit' | 'deduction' | 'manual_scan' | 'booking_payment';
  description: string | null;
  createdAt: string;
  partner?: { storeName: string } | null;
  user?: { firstName: string; lastName: string; memberId: string } | null;
}

export interface Partner {
  id: string;
  storeName: string;
  email: string;
  phone: string | null;
  avatarUrl: string | null;
  dailyPointsProcessed: number;
  transactionsProcessedCount: number;
}

export interface Offer {
  id: string;
  partnerId: string;
  name: string;
  description: string;
  pointsCost: Decimal;
  imageUrl: string | null;
  partner?: { storeName: string };
}

export type OfferInput = Pick<Offer, 'name' | 'description'> & { pointsCost: number };

export interface ModelProfile {
  id: string;
  modelCode: string | null;
  handle: string;
  bio: string | null;
  specialty: string | null;
  avatarUrl: string | null;
  availability: Availability;
  location: string | null;
  dateOfBirth: string | null;
  gender: string | null;
  origin: string | null;
  modelingType: string[];
  whatsapp: string | null;
  instagram: string | null;
  experience: string | null;
  availableForInternational: boolean;
  height: string | null;
  weight: string | null;
  bust: string | null;
  waist: string | null;
  hips: string | null;
  shoeSize: string | null;
  dressSize: string | null;
  hairColor: string | null;
  eyeColor: string | null;
  skinComplexion: string | null;
  user: { firstName: string; lastName: string; email: string; phone: string | null };
  balance: number;
}

export type GigStatus = 'pending' | 'active' | 'rejected';

export interface Gig {
  id: string;
  title: string;
  tag: string;
  description: string;
  hourlyRateLkr: Decimal;
  durationHours: string;
  venueName: string;
  highlightTitle: string;
  highlightSubtitle: string;
  whatsIncluded: string[];
  coverImageUrl: string | null;
  galleryImages: string[];
  status: GigStatus;
}

export interface GigInput {
  title: string;
  tag: string;
  description: string;
  hourlyRateLkr: number;
  durationHours: string;
  venueName: string;
  highlightTitle: string;
  highlightSubtitle: string;
  whatsIncluded: string[];
  coverImageUrl: string;
  galleryImages: string[];
}

export type ModelBookingStatus = 'pending' | 'accepted' | 'rejected' | 'completed';

export interface ModelBooking {
  id: string;
  gigId: string | null;
  clientName: string;
  /** A real instant. Format with colomboTime(). */
  dateTime: string;
  duration: string;
  location: string;
  paymentLkr: Decimal;
  notes: string | null;
  status: ModelBookingStatus;
  gig: { title: string; tag?: string } | null;
  request: { requestCode: string } | null;
}

export interface RegisterInput {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  password: string;
  role: 'customer' | 'model';
  dateOfBirth?: string;
  gender?: string;
  origin?: string;
  modelingType?: string[];
}
