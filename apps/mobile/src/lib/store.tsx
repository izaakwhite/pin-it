import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  acceptFriend, DEMO_FRIENDSHIPS, DEMO_PEOPLE, DEMO_PINS, ME, removeFriend, requestFriend, visiblePins,
  type Friendship, type Person, type Pin,
} from '@pin-it/shared';
import { createContext, use, useEffect, useMemo, useState, type ReactNode } from 'react';

import { deletePhoto } from './photos';

/**
 * Prototype store: everything lives on this device. The real backend replaces
 * this file; screens only use what `useStore` returns.
 */
const KEY = 'pin-it/v1';

interface Saved {
  pins: Pin[];
  friendships: Friendship[];
}

export type PinDraft = Omit<Pin, 'id' | 'ownerId' | 'createdAt'>;

interface Store {
  people: Person[];
  person: (id: string) => Person;
  pins: Pin[];
  friendships: Friendship[];
  /** True when the last save failed, e.g. browser storage is full. */
  saveFailed: boolean;
  addPin: (draft: PinDraft) => Pin;
  updatePin: (id: string, draft: PinDraft) => void;
  deletePin: (id: string) => void;
  request: (id: string) => void;
  accept: (id: string) => void;
  remove: (id: string) => void;
  resetDemo: () => void;
}

const DEMO: Saved = { pins: DEMO_PINS, friendships: DEMO_FRIENDSHIPS };
const Context = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<Saved | null>(null);
  const [saveFailed, setSaveFailed] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => setData(raw ? (JSON.parse(raw) as Saved) : DEMO))
      .catch(() => setData(DEMO));
  }, []);

  useEffect(() => {
    if (!data) return;
    AsyncStorage.setItem(KEY, JSON.stringify(data)).then(
      () => setSaveFailed(false),
      () => setSaveFailed(true),
    );
  }, [data]);

  const store = useMemo<Store | null>(() => {
    if (!data) return null;
    const setPins = (fn: (pins: Pin[]) => Pin[]) => setData((d) => d && { ...d, pins: fn(d.pins) });
    const setFriends = (fn: (f: Friendship[]) => Friendship[]) =>
      setData((d) => d && { ...d, friendships: fn(d.friendships) });
    const dropPhoto = (id: string, next?: string) => {
      const old = data.pins.find((p) => p.id === id)?.photo;
      if (old && old !== next) deletePhoto(old);
    };
    return {
      people: DEMO_PEOPLE,
      person: (id) => DEMO_PEOPLE.find((p) => p.id === id)!,
      pins: visiblePins(data.pins, data.friendships, ME),
      friendships: data.friendships,
      saveFailed,
      addPin: (draft) => {
        const pin: Pin = { ...draft, id: `p${Date.now()}`, ownerId: ME, createdAt: new Date().toISOString() };
        setPins((pins) => [...pins, pin]);
        return pin;
      },
      updatePin: (id, draft) => {
        dropPhoto(id, draft.photo);
        setPins((pins) => pins.map((p) => (p.id === id && p.ownerId === ME ? { ...p, ...draft } : p)));
      },
      deletePin: (id) => {
        dropPhoto(id);
        setPins((pins) => pins.filter((p) => p.id !== id || p.ownerId !== ME));
      },
      request: (id) => setFriends((f) => requestFriend(f, ME, id)),
      accept: (id) => setFriends((f) => acceptFriend(f, ME, id)),
      remove: (id) => setFriends((f) => removeFriend(f, ME, id)),
      resetDemo: () => {
        data.pins.forEach((p) => p.photo && deletePhoto(p.photo));
        setData(DEMO);
      },
    };
  }, [data, saveFailed]);

  return store && <Context value={store}>{children}</Context>;
}

export function useStore(): Store {
  const store = use(Context);
  if (!store) throw new Error('useStore must be used inside StoreProvider');
  return store;
}
