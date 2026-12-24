import { categoryOf } from './categories';
import type { CategoryId, Friendship, Person, Pin } from './types';

/** Made-up people pinning real New York places. Coordinates are approximate. */
export const ME = 'me';

export const DEMO_PEOPLE: Person[] = [
  { id: ME, username: 'you', name: 'You', initials: 'Me' },
  { id: 'maya', username: 'mayainthecity', name: 'Maya', initials: 'M' },
  { id: 'dre', username: 'dre.eats', name: 'Dre', initials: 'D' },
  { id: 'sofia', username: 'sofiawalks', name: 'Sofia', initials: 'S' },
  { id: 'jun', username: 'junbug', name: 'Jun', initials: 'J' },
  { id: 'theo', username: 'theo_uptown', name: 'Theo', initials: 'T' },
];

export const DEMO_FRIENDSHIPS: Friendship[] = [
  { fromId: ME, toId: 'maya', status: 'accepted' },
  { fromId: 'dre', toId: ME, status: 'accepted' },
  { fromId: 'sofia', toId: ME, status: 'accepted' },
  { fromId: 'jun', toId: ME, status: 'pending' },
];

const pin = (
  id: string, ownerId: string, category: CategoryId, title: string,
  lat: number, lng: number, day: string, note: string,
): Pin => ({
  id, ownerId, category, title, lat, lng, note,
  color: categoryOf(category).color,
  visibility: 'friends',
  createdAt: `2026-12-${day}T17:00:00.000Z`,
});

export const DEMO_PINS: Pin[] = [
  pin('d1', ME, 'views', 'Transmitter Park', 40.73, -73.961, '18', 'Walk to the end of the pier around sunset. Whole skyline, hardly anyone there.'),
  pin('d2', ME, 'food', "Joe's Pizza", 40.7305, -74.0021, '05', 'Plain slice, eat it standing outside.'),
  pin('d3', 'maya', 'lowkey', 'Whispering Gallery', 40.7524, -73.9774, '20', 'Lower level of Grand Central. Stand in opposite corners, face the wall and whisper.'),
  pin('d4', 'maya', 'lowkey', 'Greenacre Park', 40.7562, -73.9694, '12', 'Tiny park with an actual waterfall. You forget you are in Midtown.'),
  pin('d5', 'maya', 'coffee', 'Caffe Reggio', 40.7303, -74.0004, '02', 'Grab the table by the window if it is raining.'),
  pin('d6', 'dre', 'food', 'Nom Wah Tea Parlor', 40.7145, -73.9982, '21', 'Go on a weekday. Get the egg rolls first, then decide.'),
  pin('d7', 'dre', 'shops', 'Economy Candy', 40.7187, -73.9871, '15', 'Floor to ceiling. Give yourself a budget before you walk in.'),
  pin('d8', 'dre', 'drinks', 'Old Town Bar', 40.7377, -73.9887, '09', 'Big old wooden bar, no music blasting, good for actually talking.'),
  pin('d9', 'sofia', 'parks', 'Heather Garden', 40.8622, -73.9322, '08', 'Fort Tryon Park. Bring a book and get off at 190th.'),
  pin('d10', 'sofia', 'views', 'Sunset Park', 40.648, -74.0035, '19', 'Top of the hill. You can see the harbor and all of downtown.'),
  pin('d11', 'sofia', 'views', 'Four Freedoms Park', 40.7503, -73.9608, '11', 'Take the tram over, then walk to the southern tip.'),
  pin('d12', 'jun', 'lowkey', 'Paley Park', 40.7602, -73.9753, '16', 'The waterfall wall drowns out 53rd Street.'),
  pin('d13', 'jun', 'shops', 'The Strand', 40.7333, -73.9909, '10', 'Check the carts outside before you go in.'),
];

export const NYC = { lat: 40.735, lng: -73.985 };
