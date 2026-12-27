import * as ImagePicker from 'expo-image-picker';
import { config } from './config';

/** Photos are stored either as full URLs or as keys in the media bucket. */
export function photoUrl(keyOrUrl?: string | null): string | null {
  if (!keyOrUrl) return null;
  if (/^(https?|file|content|data):/.test(keyOrUrl)) return keyOrUrl;
  return config.mediaUrl ? `${config.mediaUrl}/${keyOrUrl.replace(/^\/+/, '')}` : null;
}

export const canUpload = !!config.webUrl;

export interface PickedPhoto {
  uri: string;
  name: string;
  type: string;
}

/** Uses the system photo picker, which needs no storage permission. */
export async function pickPhotos(options: { multiple?: boolean; square?: boolean } = {}): Promise<PickedPhoto[]> {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: 'images',
    quality: 0.8,
    allowsMultipleSelection: options.multiple,
    selectionLimit: options.multiple ? 6 : 1,
    allowsEditing: options.square,
    aspect: options.square ? [1, 1] : undefined,
  });
  if (result.canceled) return [];
  return result.assets.map((asset) => ({
    uri: asset.uri,
    name: asset.fileName ?? 'photo.jpg',
    type: asset.mimeType ?? 'image/jpeg',
  }));
}

interface UploadTarget {
  type: 'profile' | 'gig-cover' | 'gig-gallery';
  category: 'customers' | 'partners' | 'models' | 'gigs';
  ownerId: string;
}

/** Uploads straight to Cloudflare R2 with a short-lived signed URL. Returns the storage key. */
export async function uploadPhoto(photo: PickedPhoto, target: UploadTarget): Promise<string> {
  if (!canUpload) throw new Error('Photo uploads are not set up in this build yet.');
  const signed = await fetch(`${config.webUrl}/api/upload/presigned`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      filename: photo.name,
      contentType: photo.type,
      type: target.type,
      category: target.category,
      modelId: target.ownerId,
    }),
  });
  if (!signed.ok) throw new Error('Could not start the photo upload. Please try again.');
  const { uploadUrl, r2Key } = (await signed.json()) as { uploadUrl: string; r2Key: string };
  const file = await (await fetch(photo.uri)).blob();
  const stored = await fetch(uploadUrl, { method: 'PUT', headers: { 'Content-Type': photo.type }, body: file });
  if (!stored.ok) throw new Error('The photo upload failed. Please try again.');
  return r2Key;
}
