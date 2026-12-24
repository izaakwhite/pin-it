import type { ImagePickerAsset } from 'expo-image-picker';

const MAX_EDGE = 900;

/** Shrinks the photo to a data URL, since browser storage only holds a few MB. */
export async function savePhoto(asset: ImagePickerAsset): Promise<string> {
  const img = new Image();
  img.src = asset.uri;
  await img.decode();
  const scale = Math.min(1, MAX_EDGE / Math.max(img.naturalWidth, img.naturalHeight));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(img.naturalWidth * scale);
  canvas.height = Math.round(img.naturalHeight * scale);
  canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', 0.75);
}

export function photoUri(ref: string): string {
  return ref;
}

export function deletePhoto(_ref: string): void {}
