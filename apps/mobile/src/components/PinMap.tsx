import { NYC } from '@pin-it/shared';
import { useImperativeHandle, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import MapView, { Marker, type Region } from 'react-native-maps';

import { Bullet } from './Bullet';
import type { PinMapProps } from './map-types';

const START: Region = { latitude: NYC.lat, longitude: NYC.lng, latitudeDelta: 0.13, longitudeDelta: 0.09 };

export function PinMap({ ref, pins, selectedId, onSelect, onPress, onLongPress }: PinMapProps) {
  const map = useRef<MapView>(null);
  const region = useRef(START);

  useImperativeHandle(ref, () => ({
    flyTo: ({ lat, lng }, options) => {
      const delta = Math.min(region.current.latitudeDelta, 0.03);
      map.current?.animateToRegion(
        {
          latitude: lat - (options?.lift ? delta * 0.25 : 0),
          longitude: lng,
          latitudeDelta: delta,
          longitudeDelta: delta,
        },
        450,
      );
    },
    center: () => ({ lat: region.current.latitude, lng: region.current.longitude }),
  }));

  const at = (c: { latitude: number; longitude: number }) => ({ lat: c.latitude, lng: c.longitude });

  return (
    <MapView
      ref={map}
      style={StyleSheet.absoluteFill}
      initialRegion={START}
      onRegionChangeComplete={(r) => {
        region.current = r;
      }}
      onPress={(e) => {
        // Android also reports marker taps here.
        if (e.nativeEvent.action !== 'marker-press') onPress(at(e.nativeEvent.coordinate));
      }}
      onLongPress={(e) => onLongPress(at(e.nativeEvent.coordinate))}
      showsPointsOfInterests={false}
      toolbarEnabled={false}
    >
      {pins.map((p) => {
        const selected = p.id === selectedId;
        return (
          <Marker
            // Remount on look changes: Android caches the marker as a bitmap.
            key={`${p.id}-${p.color}-${p.lowkey}-${selected}`}
            coordinate={{ latitude: p.lat, longitude: p.lng }}
            anchor={{ x: 0.5, y: 0.5 }}
            zIndex={selected ? 2 : 1}
            accessibilityLabel={p.title}
            onPress={(e) => {
              e.stopPropagation();
              onSelect(p.id);
            }}
          >
            <View style={styles.hit}>
              <Bullet label={p.label} fill={p.color} diamond={p.lowkey} size={selected ? 46 : 34} outlined />
            </View>
          </Marker>
        );
      })}
    </MapView>
  );
}

const styles = StyleSheet.create({
  hit: { width: 56, height: 56, alignItems: 'center', justifyContent: 'center' },
});
