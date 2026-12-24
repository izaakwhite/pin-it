import { Ionicons } from '@expo/vector-icons';
import { categoryOf, ME, type Pin } from '@pin-it/shared';
import { useState } from 'react';
import { Image, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { photoUri } from '@/lib/photos';
import { useStore } from '@/lib/store';
import { color, font } from '@/lib/theme';

import { Bullet } from './Bullet';
import { Button, Panel } from './ui';

interface Props {
  pin: Pin;
  onClose: () => void;
  onEdit: () => void;
}

export function PinDetail({ pin, onClose, onEdit }: Props) {
  const { person, deletePin } = useStore();
  const [confirming, setConfirming] = useState(false);
  const owner = person(pin.ownerId);
  const mine = pin.ownerId === ME;
  const day = new Date(pin.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });

  return (
    <Panel>
      <ScrollView contentContainerStyle={styles.body}>
        <View style={styles.head}>
          <Bullet label={owner.initials} fill={pin.color} diamond={pin.category === 'lowkey'} size={44} />
          <View style={styles.titles}>
            <Text style={styles.title}>{pin.title}</Text>
            <Text style={styles.meta}>
              {categoryOf(pin.category).label}, pinned by {mine ? 'you' : owner.name} on {day}
            </Text>
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={onClose} hitSlop={12}>
            <Ionicons name="close" size={26} color={color.ink} />
          </Pressable>
        </View>
        {pin.note !== '' && <Text style={styles.note}>{pin.note}</Text>}
        {pin.photo && <Image source={{ uri: photoUri(pin.photo) }} style={styles.photo} alt={`Photo of ${pin.title}`} />}
        {pin.visibility === 'private' && <Text style={styles.meta}>Only you can see this pin.</Text>}
        <View style={styles.actions}>
          <View style={styles.grow}>
            <Button
              title="Get directions"
              onPress={() => Linking.openURL(`https://www.google.com/maps/dir/?api=1&destination=${pin.lat},${pin.lng}`)}
            />
          </View>
          {mine && <Button title="Edit" kind="plain" onPress={onEdit} />}
          {mine && (
            <Button
              title={confirming ? 'Confirm delete' : 'Delete'}
              kind="danger"
              onPress={() => {
                if (!confirming) return setConfirming(true);
                deletePin(pin.id);
                onClose();
              }}
            />
          )}
        </View>
      </ScrollView>
    </Panel>
  );
}

const styles = StyleSheet.create({
  body: { padding: 20, gap: 14 },
  head: { flexDirection: 'row', gap: 14, alignItems: 'center' },
  titles: { flex: 1 },
  title: { fontFamily: font.heavy, fontSize: 22, lineHeight: 26, color: color.ink },
  meta: { fontFamily: font.body, fontSize: 14, lineHeight: 20, color: color.muted },
  note: { fontFamily: font.body, fontSize: 17, lineHeight: 24, color: color.ink },
  photo: { width: '100%', aspectRatio: 4 / 3, borderRadius: 12, backgroundColor: color.fill },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  grow: { flexGrow: 1 },
});
