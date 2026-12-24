import { Ionicons } from '@expo/vector-icons';
import { CATEGORIES, filterPins, friendIds, ME, type CategoryId, type Pin } from '@pin-it/shared';
import * as Location from 'expo-location';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { LatLng, MapPin, PinMapHandle } from '@/components/map-types';
import { PinDetail } from '@/components/PinDetail';
import { BLANK, PinEditor, type EditorFields } from '@/components/PinEditor';
import { PinMap } from '@/components/PinMap';
import { Chip } from '@/components/ui';
import { useStore } from '@/lib/store';
import { color, font } from '@/lib/theme';

const DRAFT = 'draft';

interface Editing {
  existing?: Pin;
  at: LatLng;
  fields: EditorFields;
}

export default function MapScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { pins, person, friendships, addPin, updatePin, saveFailed } = useStore();
  // The Friends tab links here with ?who=<id> to show one person's pins.
  const { who } = useLocalSearchParams<{ who?: string }>();
  const [category, setCategory] = useState<CategoryId | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editing, setEditing] = useState<Editing | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const map = useRef<PinMapHandle>(null);

  const people = [ME, ...friendIds(friendships, ME)];
  const ownerId = who && people.includes(who) ? who : null;
  const shown = useMemo(() => filterPins(pins, { ownerId, category }), [pins, ownerId, category]);
  const selected = shown.find((p) => p.id === selectedId);

  const mapPins = useMemo<MapPin[]>(() => {
    const list = shown
      .filter((p) => p.id !== editing?.existing?.id)
      .map((p) => ({ ...p, label: person(p.ownerId).initials, lowkey: p.category === 'lowkey' }));
    if (!editing) return list;
    const { fields, at } = editing;
    return [
      ...list,
      { id: DRAFT, ...at, color: fields.color, lowkey: fields.category === 'lowkey', label: person(ME).initials, title: 'New pin' },
    ];
  }, [shown, editing, person]);

  const setOwner = (id: string | null) => router.setParams({ who: id ?? undefined });

  const startPin = (at: LatLng) => {
    if (editing) return setEditing({ ...editing, at });
    setSelectedId(null);
    setMessage(null);
    setEditing({ at, fields: BLANK });
    map.current?.flyTo(at, { lift: true });
  };

  const select = (id: string) => {
    const pin = shown.find((p) => p.id === id);
    if (!pin || editing) return;
    setSelectedId(id);
    map.current?.flyTo(pin, { lift: true });
  };

  const save = () => {
    if (!editing) return;
    const draft = { ...editing.fields, ...editing.at, title: editing.fields.title.trim(), note: editing.fields.note.trim() };
    if (editing.existing) updatePin(editing.existing.id, draft);
    else setSelectedId(addPin(draft).id);
    // Clear filters that would hide the pin that was just saved.
    if (ownerId && ownerId !== ME) setOwner(null);
    if (category && category !== draft.category) setCategory(null);
    setEditing(null);
  };

  const locate = async () => {
    setMessage(null);
    try {
      const { granted } = await Location.requestForegroundPermissionsAsync();
      if (!granted) return setMessage('Location is off for Pin It. You can turn it on in Settings.');
      const { coords } = await Location.getCurrentPositionAsync();
      map.current?.flyTo({ lat: coords.latitude, lng: coords.longitude });
    } catch {
      setMessage('Couldn’t find your location. Try again in a moment.');
    }
  };

  const notice = saveFailed ? 'Storage is full, so new changes won’t be kept. Try removing a photo.' : message;

  return (
    <View style={styles.screen}>
      <PinMap
        ref={map}
        pins={mapPins}
        selectedId={editing ? DRAFT : selectedId}
        onSelect={select}
        onPress={(at) => (editing ? setEditing({ ...editing, at }) : setSelectedId(null))}
        onLongPress={startPin}
      />

      {!editing && (
        <View style={[styles.top, { paddingTop: insets.top + 10 }]}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
            <Chip label="Everyone" selected={!ownerId} onPress={() => setOwner(null)} />
            {people.map((id) => (
              <Chip key={id} label={person(id).name} selected={ownerId === id} onPress={() => setOwner(ownerId === id ? null : id)} />
            ))}
          </ScrollView>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
            {CATEGORIES.map((c) => (
              <Chip
                key={c.id}
                label={c.label}
                selected={category === c.id}
                icon={<View style={[styles.dot, { backgroundColor: c.color }, c.id === 'lowkey' && styles.diamond]} />}
                onPress={() => setCategory(category === c.id ? null : c.id)}
              />
            ))}
          </ScrollView>
          {(notice || shown.length === 0) && (
            <Text style={styles.notice}>{notice ?? 'No pins match these filters.'}</Text>
          )}
        </View>
      )}

      {!editing && !selected && (
        <View style={styles.bottom}>
          <Pressable accessibilityRole="button" accessibilityLabel="Go to my location" onPress={locate} style={styles.locate}>
            <Ionicons name="locate" size={24} color={color.ink} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={() => map.current && startPin(map.current.center())}
            style={({ pressed }) => [styles.add, pressed && { opacity: 0.8 }]}
          >
            <Ionicons name="add" size={24} color={color.ink} />
            <Text style={styles.addText}>Drop a pin</Text>
          </Pressable>
        </View>
      )}

      {editing ? (
        <PinEditor
          existing={editing.existing}
          value={editing.fields}
          onChange={(fields) => setEditing((e) => e && { ...e, fields })}
          onSave={save}
          onCancel={() => setEditing(null)}
        />
      ) : (
        selected && (
          <PinDetail
            key={selected.id}
            pin={selected}
            onClose={() => setSelectedId(null)}
            onEdit={() => {
              const { title, note, category: c, color: fill, visibility, photo, lat, lng } = selected;
              setEditing({ existing: selected, at: { lat, lng }, fields: { title, note, category: c, color: fill, visibility, photo } });
            }}
          />
        )
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: 'hidden' },
  top: { position: 'absolute', top: 0, left: 0, right: 0, gap: 4, pointerEvents: 'box-none' },
  row: { gap: 8, paddingHorizontal: 14, paddingVertical: 4 },
  dot: { width: 12, height: 12, borderRadius: 6 },
  diamond: { borderRadius: 2, transform: [{ rotate: '45deg' }, { scale: 0.85 }] },
  notice: {
    alignSelf: 'center', marginTop: 6, marginHorizontal: 14, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 10,
    overflow: 'hidden', backgroundColor: color.ink, color: color.white, fontFamily: font.body, fontSize: 14,
  },
  bottom: {
    position: 'absolute', bottom: 34, left: 16, right: 16, flexDirection: 'row', justifyContent: 'space-between',
    pointerEvents: 'box-none',
  },
  locate: {
    width: 54, height: 54, borderRadius: 27, backgroundColor: color.white, alignItems: 'center', justifyContent: 'center',
    boxShadow: '0 2px 8px rgba(0,0,0,0.25)',
  },
  add: {
    height: 54, borderRadius: 27, paddingLeft: 16, paddingRight: 22, flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: '#FF6A52', boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
  },
  addText: { fontFamily: font.heavy, fontSize: 17, color: color.ink },
});
