import { CATEGORIES, categoryOf, PIN_COLORS, type Pin } from '@pin-it/shared';
import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { photoUri, savePhoto } from '@/lib/photos';
import type { PinDraft } from '@/lib/store';
import { color, font } from '@/lib/theme';

import { Button, Chip, Panel } from './ui';

export type EditorFields = Omit<PinDraft, 'lat' | 'lng'>;

export const BLANK: EditorFields = {
  title: '', note: '', category: 'lowkey', color: categoryOf('lowkey').color, visibility: 'friends',
};

interface Props {
  existing?: Pin;
  value: EditorFields;
  onChange: (value: EditorFields) => void;
  onSave: () => void;
  onCancel: () => void;
}

export function PinEditor({ existing, value, onChange, onSave, onCancel }: Props) {
  const [photoError, setPhotoError] = useState(false);
  const set = (patch: Partial<EditorFields>) => onChange({ ...value, ...patch });

  const pickPhoto = async () => {
    setPhotoError(false);
    try {
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.7 });
      const asset = result.canceled ? undefined : result.assets[0];
      if (asset) set({ photo: await savePhoto(asset) });
    } catch {
      setPhotoError(true);
    }
  };

  return (
    <Panel>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.shrink}>
        <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
          <Text style={styles.heading}>{existing ? 'Edit pin' : 'New pin'}</Text>
          <Text style={styles.hint}>Tap the map to move it.</Text>
          <TextInput
            style={styles.input}
            placeholder="Name this spot"
            aria-label="Name"
            placeholderTextColor={color.muted}
            value={value.title}
            onChangeText={(title) => set({ title })}
            maxLength={60}
          />
          <TextInput
            style={[styles.input, styles.multiline]}
            placeholder="What should friends know?"
            aria-label="Note"
            placeholderTextColor={color.muted}
            value={value.note}
            onChangeText={(note) => set({ note })}
            maxLength={400}
            multiline
          />
          <View style={styles.wrap}>
            {CATEGORIES.map((c) => (
              <Chip
                key={c.id}
                label={c.label}
                selected={value.category === c.id}
                icon={<View style={[styles.dot, { backgroundColor: c.color }]} />}
                onPress={() => set({ category: c.id, color: c.color })}
              />
            ))}
          </View>
          <Text style={styles.label}>Pin color</Text>
          <View style={styles.wrap}>
            {PIN_COLORS.map((c) => (
              <Pressable
                key={c}
                accessibilityRole="button"
                accessibilityLabel={`Color ${c}`}
                aria-selected={value.color === c}
                hitSlop={4}
                onPress={() => set({ color: c })}
                style={[styles.swatch, { borderColor: value.color === c ? color.ink : 'transparent' }]}
              >
                <View style={[styles.swatchFill, { backgroundColor: c }]} />
              </Pressable>
            ))}
          </View>
          {value.photo && <Image source={{ uri: photoUri(value.photo) }} style={styles.photo} alt="Chosen photo" />}
          <View style={styles.wrap}>
            <Button title={value.photo ? 'Change photo' : 'Add photo'} kind="plain" onPress={pickPhoto} />
            {value.photo && <Button title="Remove photo" kind="plain" onPress={() => set({ photo: undefined })} />}
          </View>
          {photoError && <Text style={styles.error}>That photo couldn’t be added. Try a different one.</Text>}
          <Text style={styles.label}>Who can see it</Text>
          <View style={styles.wrap}>
            <Chip label="Friends" selected={value.visibility === 'friends'} onPress={() => set({ visibility: 'friends' })} />
            <Chip label="Only me" selected={value.visibility === 'private'} onPress={() => set({ visibility: 'private' })} />
          </View>
        </ScrollView>
        <View style={styles.footer}>
          <Button title="Cancel" kind="plain" onPress={onCancel} />
          <View style={styles.grow}>
            <Button title={existing ? 'Save changes' : 'Pin it'} disabled={!value.title.trim()} onPress={onSave} />
          </View>
        </View>
      </KeyboardAvoidingView>
    </Panel>
  );
}

const styles = StyleSheet.create({
  shrink: { flexShrink: 1 },
  body: { padding: 20, gap: 12 },
  heading: { fontFamily: font.heavy, fontSize: 22, color: color.ink },
  hint: { fontFamily: font.body, fontSize: 14, color: color.muted, marginTop: -8 },
  label: { fontFamily: font.bold, fontSize: 14, color: color.ink, marginTop: 4 },
  input: {
    fontFamily: font.body, fontSize: 16, color: color.ink, borderWidth: 1, borderColor: '#8A8E96',
    borderRadius: 10, paddingHorizontal: 14, minHeight: 48,
  },
  multiline: { minHeight: 76, paddingVertical: 12, textAlignVertical: 'top' },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  dot: { width: 12, height: 12, borderRadius: 6 },
  swatch: { width: 40, height: 40, borderRadius: 20, borderWidth: 2.5, padding: 3 },
  swatchFill: { flex: 1, borderRadius: 16 },
  photo: { width: 132, height: 99, borderRadius: 10 },
  error: { fontFamily: font.body, fontSize: 14, color: '#B3261E' },
  footer: { flexDirection: 'row', gap: 8, padding: 12, borderTopWidth: 1, borderTopColor: color.line },
  grow: { flex: 1 },
});
