import type { Ref } from 'react';

export interface LatLng {
  lat: number;
  lng: number;
}

export interface MapPin extends LatLng {
  id: string;
  label: string;
  color: string;
  lowkey: boolean;
  title: string;
}

export interface PinMapHandle {
  /** `lift` keeps the point above a bottom panel. */
  flyTo: (at: LatLng, options?: { lift?: boolean }) => void;
  center: () => LatLng;
}

export interface PinMapProps {
  ref: Ref<PinMapHandle>;
  pins: MapPin[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onPress: (at: LatLng) => void;
  onLongPress: (at: LatLng) => void;
}
