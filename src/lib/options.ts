import type { Role } from './types';

export const ROLES = [
  { value: 'customer', label: 'Customer' },
  { value: 'model', label: 'Model' },
  { value: 'partner', label: 'Partner' },
] as const satisfies { value: Role; label: string }[];

export const DISCIPLINES = [
  'Fashion',
  'Commercial',
  'Runway',
  'Editorial',
  'Beauty & Glamour',
  'Fitness',
  'Swimwear',
  'Lifestyle',
  'Parts & Hand',
  'Promotional',
];

export const GENDERS = [
  { value: 'Female', label: 'Female' },
  { value: 'Male', label: 'Male' },
  { value: 'Non-Binary', label: 'Non-binary' },
];

export const ORIGINS = [
  { value: 'Sri Lankan', label: 'Sri Lankan' },
  { value: 'Foreign', label: 'International' },
];
