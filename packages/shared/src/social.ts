import type { CategoryId, Friendship, Pin } from './types';

export type Relation = 'none' | 'friends' | 'requested' | 'incoming';

const other = (f: Friendship, me: string) => (f.fromId === me ? f.toId : f.toId === me ? f.fromId : null);

export function relationTo(friendships: Friendship[], me: string, id: string): Relation {
  const f = friendships.find((x) => other(x, me) === id);
  if (!f) return 'none';
  if (f.status === 'accepted') return 'friends';
  return f.fromId === me ? 'requested' : 'incoming';
}

export function friendIds(friendships: Friendship[], me: string): string[] {
  return friendships
    .filter((f) => f.status === 'accepted')
    .map((f) => other(f, me))
    .filter((id): id is string => id !== null);
}

/** Adds a request, or accepts the other person's if one is already waiting. */
export function requestFriend(friendships: Friendship[], me: string, id: string): Friendship[] {
  if (id === me) return friendships;
  const relation = relationTo(friendships, me, id);
  if (relation === 'incoming') return acceptFriend(friendships, me, id);
  if (relation !== 'none') return friendships;
  return [...friendships, { fromId: me, toId: id, status: 'pending' }];
}

/** Only the person who received a request can accept it. */
export function acceptFriend(friendships: Friendship[], me: string, id: string): Friendship[] {
  return friendships.map((f) =>
    f.fromId === id && f.toId === me ? { ...f, status: 'accepted' as const } : f,
  );
}

/** Unfriends, declines, or cancels, depending on the current relation. */
export function removeFriend(friendships: Friendship[], me: string, id: string): Friendship[] {
  return friendships.filter((f) => other(f, me) !== id);
}

/** The pins `me` may see: all their own, plus friends' pins that aren't private. */
export function visiblePins(pins: Pin[], friendships: Friendship[], me: string): Pin[] {
  const friends = new Set(friendIds(friendships, me));
  return pins.filter((p) => p.ownerId === me || (friends.has(p.ownerId) && p.visibility === 'friends'));
}

export function filterPins(
  pins: Pin[],
  filter: { ownerId?: string | null; category?: CategoryId | null },
): Pin[] {
  return pins.filter(
    (p) =>
      (!filter.ownerId || p.ownerId === filter.ownerId) &&
      (!filter.category || p.category === filter.category),
  );
}
