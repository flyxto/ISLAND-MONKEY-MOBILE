import { File } from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';
import { api } from './api';
import { config } from './config';
import type { PhotoUse } from './types';

/** Photos are stored either as full URLs or as keys in the media bucket. */
export function photoUrl(keyOrUrl?: string | null): string | null {
  if (!keyOrUrl) return null;
  if (/^(https?|file|content|data):/.test(keyOrUrl)) return keyOrUrl;
  return config.mediaUrl ? `${config.mediaUrl}/${keyOrUrl.replace(/^\/+/, '')}` : null;
}

/** Without the media address, an uploaded photo could not be shown. */
export const canUpload = !!config.mediaUrl;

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

/** Sends a photo straight to Cloudflare R2, using a link the API signs. Returns the storage key. */
export async function uploadPhoto(photo: PickedPhoto, type: PhotoUse): Promise<string> {
  const file = new File(photo.uri);
  if (!file.exists || !file.size) throw new Error('That photo could not be read. Please choose another one.');
  const { uploadUrl, key } = await api.photoUploadLink({ type, contentType: photo.type, size: file.size });
  const stored = await fetch(uploadUrl, { method: 'PUT', headers: { 'Content-Type': photo.type }, body: file });
  if (!stored.ok) throw new Error('The photo upload failed. Please try again.');
  return key;
}
