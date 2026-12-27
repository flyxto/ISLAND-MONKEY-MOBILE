import { fullName } from './format';
import type { ModelListing } from './types';

export const listingName = (m: ModelListing) => fullName(m.user) || m.handle;

/** Only photos from gigs the studio has approved. */
export const listingPhotos = (m: ModelListing) =>
  m.gigs
    .filter((g) => g.status === 'active')
    .flatMap((g) => [g.coverImageUrl, ...g.galleryImages])
    .filter((photo): photo is string => !!photo);

export const listingTags = (m: ModelListing) => (m.modelingType.length > 0 ? m.modelingType : m.specialty ? [m.specialty] : []);
