import { File, Paths } from 'expo-file-system';
import type { ImagePickerAsset } from 'expo-image-picker';

/**
 * Copies a picked photo out of the cache so it survives. Only the file name is
 * stored: iOS changes the app's folder path when the app updates.
 */
export async function savePhoto(asset: ImagePickerAsset): Promise<string> {
  const ext = asset.uri.split('.').pop()?.toLowerCase() ?? 'jpg';
  const name = `pin-${Date.now()}.${ext}`;
  await new File(asset.uri).copy(new File(Paths.document, name));
  return name;
}

export function photoUri(ref: string): string {
  return new File(Paths.document, ref).uri;
}

export function deletePhoto(ref: string): void {
  const file = new File(Paths.document, ref);
  if (file.exists) file.delete();
}
