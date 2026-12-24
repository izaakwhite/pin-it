import type { Category, CategoryId } from './types';

export const CATEGORIES: Category[] = [
  { id: 'food', label: 'Food', color: '#F07A13' },
  { id: 'coffee', label: 'Coffee', color: '#7A4B2A' },
  { id: 'drinks', label: 'Drinks', color: '#7B3FB5' },
  { id: 'views', label: 'Views', color: '#1565D8' },
  { id: 'parks', label: 'Parks', color: '#1E8449' },
  { id: 'shops', label: 'Shops', color: '#F5C211' },
  { id: 'lowkey', label: 'Lowkey', color: '#D92C82' },
];

export const PIN_COLORS = [...CATEGORIES.map((c) => c.color), '#E8402A', '#0E8C8C', '#17181A'];

export function categoryOf(id: CategoryId): Category {
  return CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[0]!;
}

/** Black or white, whichever has the higher WCAG contrast on `hex`. */
export function textOn(hex: string): '#17181A' | '#FFFFFF' {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return 1.05 / (lum + 0.05) >= (lum + 0.05) / 0.059 ? '#FFFFFF' : '#17181A';
}
