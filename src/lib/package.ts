import type { StudioPackage } from './types';

const stock = (id: string) => `https://images.unsplash.com/${id}?w=1000&auto=format&fit=crop&q=80`;

/** The same stock photos the web app falls back to when a package has no image. */
const FALLBACK = stock('photo-1515886657613-9f3515b0c78f');

export const packagePhoto = (item: StudioPackage) => item.imageUrl || FALLBACK;
