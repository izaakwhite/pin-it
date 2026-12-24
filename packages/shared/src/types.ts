export type CategoryId = 'food' | 'coffee' | 'drinks' | 'views' | 'parks' | 'shops' | 'lowkey';

export interface Category {
  id: CategoryId;
  label: string;
  color: string;
}

export interface Person {
  id: string;
  username: string;
  name: string;
  /** Short label drawn on the person's pins. */
  initials: string;
}

export type Visibility = 'friends' | 'private';

export interface Pin {
  id: string;
  ownerId: string;
  title: string;
  note: string;
  lat: number;
  lng: number;
  category: CategoryId;
  /** Defaults to the category color; the owner can pick another. */
  color: string;
  visibility: Visibility;
  /** Platform-specific reference: a file name on phones, a data URL on web. */
  photo?: string;
  /** ISO timestamp. */
  createdAt: string;
}

export interface Friendship {
  fromId: string;
  toId: string;
  status: 'pending' | 'accepted';
}
