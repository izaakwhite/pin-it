import {
  HankenGrotesk_500Medium, HankenGrotesk_700Bold, HankenGrotesk_800ExtraBold, useFonts,
} from '@expo-google-fonts/hanken-grotesk';
import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router/js-tabs';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { StoreProvider } from '@/lib/store';
import { color, font } from '@/lib/theme';

export default function Layout() {
  const [loaded, error] = useFonts({ HankenGrotesk_500Medium, HankenGrotesk_700Bold, HankenGrotesk_800ExtraBold });
  const insets = useSafeAreaInsets();
  if (!loaded && !error) return null;

  return (
    <StoreProvider>
      <StatusBar style="dark" />
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: color.ink,
          tabBarInactiveTintColor: color.muted,
          tabBarStyle: { height: 62 + insets.bottom, paddingTop: 5 },
          tabBarLabelStyle: { lineHeight: 16, fontFamily: font.bold, fontSize: 12 },
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: 'Map',
            tabBarIcon: ({ focused }) => <Ionicons name={focused ? 'map' : 'map-outline'} size={24} color={focused ? color.ink : color.muted} />,
          }}
        />
        <Tabs.Screen
          name="friends"
          options={{
            title: 'Friends',
            tabBarIcon: ({ focused }) => <Ionicons name={focused ? 'people' : 'people-outline'} size={24} color={focused ? color.ink : color.muted} />,
          }}
        />
      </Tabs>
    </StoreProvider>
  );
}
