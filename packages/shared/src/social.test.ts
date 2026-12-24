import { describe, expect, it } from 'vitest';
import {
  acceptFriend, CATEGORIES, DEMO_FRIENDSHIPS, DEMO_PINS, filterPins, friendIds, ME, PIN_COLORS,
  relationTo, removeFriend, requestFriend, textOn, visiblePins,
} from './index';

describe('friendships', () => {
  it('reads both directions', () => {
    expect(friendIds(DEMO_FRIENDSHIPS, ME).sort()).toEqual(['dre', 'maya', 'sofia']);
    expect(relationTo(DEMO_FRIENDSHIPS, ME, 'jun')).toBe('incoming');
    expect(relationTo(DEMO_FRIENDSHIPS, 'jun', ME)).toBe('requested');
    expect(relationTo(DEMO_FRIENDSHIPS, ME, 'theo')).toBe('none');
  });
  it('does not let the sender accept their own request', () => {
    const sent = requestFriend(DEMO_FRIENDSHIPS, ME, 'theo');
    expect(relationTo(acceptFriend(sent, ME, 'theo'), ME, 'theo')).toBe('requested');
    expect(relationTo(acceptFriend(sent, 'theo', ME), ME, 'theo')).toBe('friends');
  });
  it('requesting someone who already asked accepts, and never duplicates', () => {
    const next = requestFriend(DEMO_FRIENDSHIPS, ME, 'jun');
    expect(relationTo(next, ME, 'jun')).toBe('friends');
    expect(requestFriend(next, ME, 'jun')).toHaveLength(DEMO_FRIENDSHIPS.length);
    expect(requestFriend(next, ME, ME)).toBe(next);
  });
});

describe('visiblePins', () => {
  it('hides pending and unknown people until accepted', () => {
    const owners = (f: typeof DEMO_FRIENDSHIPS) => new Set(visiblePins(DEMO_PINS, f, ME).map((p) => p.ownerId));
    expect(owners(DEMO_FRIENDSHIPS).has('jun')).toBe(false);
    expect(owners(acceptFriend(DEMO_FRIENDSHIPS, ME, 'jun')).has('jun')).toBe(true);
    expect(owners(removeFriend(DEMO_FRIENDSHIPS, ME, 'maya')).has('maya')).toBe(false);
  });
  it("hides friends' private pins but keeps mine", () => {
    const pins = DEMO_PINS.map((p) => ({ ...p, visibility: 'private' as const }));
    expect(visiblePins(pins, DEMO_FRIENDSHIPS, ME).every((p) => p.ownerId === ME)).toBe(true);
    expect(visiblePins(pins, DEMO_FRIENDSHIPS, ME)).toHaveLength(2);
  });
  it('combines filters', () => {
    expect(filterPins(DEMO_PINS, { ownerId: 'maya', category: 'lowkey' }).map((p) => p.id)).toEqual(['d3', 'd4']);
    expect(filterPins(DEMO_PINS, {})).toHaveLength(DEMO_PINS.length);
  });
});

it('picks a readable label for every pin color', () => {
  expect(new Set(CATEGORIES.map((c) => c.color)).size).toBe(CATEGORIES.length);
  expect(textOn('#F5C211')).toBe('#17181A');
  for (const c of PIN_COLORS) expect(['#17181A', '#FFFFFF']).toContain(textOn(c));
});
