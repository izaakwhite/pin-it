import { ME, relationTo, type Person, type Relation } from '@pin-it/shared';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Bullet } from '@/components/Bullet';
import { Button } from '@/components/ui';
import { useStore } from '@/lib/store';
import { color, font, MAX_WIDTH } from '@/lib/theme';

export default function FriendsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { people, pins, friendships, request, accept, remove, resetDemo } = useStore();
  const [query, setQuery] = useState('');
  const [resetting, setResetting] = useState(false);

  const q = query.trim().toLowerCase().replace(/^@/, '');
  const others = people.filter((p) => p.id !== ME);
  const withRelation = (r: Relation) => others.filter((p) => relationTo(friendships, ME, p.id) === r);
  const results = q ? others.filter((p) => p.username.includes(q) || p.name.toLowerCase().includes(q)) : [];

  const row = (p: Person) => {
    const relation = relationTo(friendships, ME, p.id);
    const count = pins.filter((x) => x.ownerId === p.id).length;
    return (
      <View key={p.id} style={styles.person}>
        <Bullet label={p.initials} fill={color.ink} size={42} />
        <View style={styles.who}>
          <Text style={styles.name}>{p.name}</Text>
          <Text style={styles.meta} numberOfLines={1}>@{p.username}</Text>
          {relation === 'friends' && <Text style={styles.meta}>{count} {count === 1 ? 'pin' : 'pins'}</Text>}
        </View>
        {relation === 'none' && <Button title="Add" onPress={() => request(p.id)} />}
        {relation === 'requested' && <Button title="Cancel request" kind="plain" onPress={() => remove(p.id)} />}
        {relation === 'incoming' && (
          <>
            <Button title="Decline" kind="plain" onPress={() => remove(p.id)} />
            <Button title="Accept" onPress={() => accept(p.id)} />
          </>
        )}
        {relation === 'friends' && (
          <>
            <Button title="Remove" kind="danger" onPress={() => remove(p.id)} />
            <Button title="See pins" kind="plain" onPress={() => router.navigate({ pathname: '/', params: { who: p.id } })} />
          </>
        )}
      </View>
    );
  };

  const section = (title: string, list: Person[]) =>
    list.length > 0 && (
      <View key={title}>
        <Text style={styles.section}>{title}</Text>
        {list.map(row)}
      </View>
    );

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.body, { paddingTop: insets.top + 20 }]}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.title}>Friends</Text>
      <TextInput
        style={styles.search}
        placeholder="Find people by name or username"
        aria-label="Find people"
        placeholderTextColor={color.muted}
        value={query}
        onChangeText={setQuery}
        autoCapitalize="none"
        autoCorrect={false}
      />
      {q ? (
        results.length > 0 ? results.map(row) : <Text style={styles.empty}>Nobody matches “{query.trim()}”.</Text>
      ) : (
        <>
          {section('Wants to be friends', withRelation('incoming'))}
          {section('Your friends', withRelation('friends'))}
          {section('Request sent', withRelation('requested'))}
          {section('People to add', withRelation('none'))}
        </>
      )}
      <View style={styles.demo}>
        <Text style={styles.meta}>
          This is a prototype. The people are made up, so they won’t answer requests, and your pins stay on this device.
        </Text>
        <Button
          title={resetting ? 'Delete my pins and reset' : 'Reset demo'}
          kind={resetting ? 'danger' : 'plain'}
          onPress={() => {
            if (resetting) resetDemo();
            setResetting(!resetting);
          }}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.white },
  body: { padding: 18, width: '100%', maxWidth: MAX_WIDTH + 80, alignSelf: 'center' },
  title: { fontFamily: font.heavy, fontSize: 34, color: color.ink, marginBottom: 14 },
  search: {
    fontFamily: font.body, fontSize: 16, color: color.ink, minHeight: 48, paddingHorizontal: 14,
    borderRadius: 12, backgroundColor: color.fill,
  },
  section: { fontFamily: font.bold, fontSize: 15, color: color.muted, marginTop: 26, marginBottom: 4 },
  person: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 10 },
  who: { flex: 1, minWidth: 0, marginLeft: 4 },
  name: { fontFamily: font.bold, fontSize: 17, color: color.ink },
  meta: { fontFamily: font.body, fontSize: 14, lineHeight: 20, color: color.muted },
  empty: { fontFamily: font.body, fontSize: 16, color: color.muted, paddingVertical: 24 },
  demo: { marginTop: 34, paddingTop: 18, borderTopWidth: 1, borderTopColor: color.line, gap: 14 },
});
