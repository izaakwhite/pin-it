import { NYC, textOn } from '@pin-it/shared';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { useEffect, useImperativeHandle, useRef, type ComponentRef } from 'react';
import { StyleSheet, View } from 'react-native';

import { font } from '@/lib/theme';

import type { PinMapProps } from './map-types';

const STYLE_URL = 'https://tiles.openfreemap.org/styles/positron';
const HOLD_MS = 500;

export function PinMap(props: PinMapProps) {
  const { ref, pins, selectedId } = props;
  const box = useRef<ComponentRef<typeof View>>(null);
  const map = useRef<maplibregl.Map | null>(null);
  const markers = useRef<maplibregl.Marker[]>([]);
  const latest = useRef(props);
  useEffect(() => {
    latest.current = props;
  });

  useEffect(() => {
    const m = new maplibregl.Map({
      container: box.current as unknown as HTMLElement,
      style: STYLE_URL,
      center: [NYC.lng, NYC.lat],
      zoom: 11.8,
      attributionControl: { compact: true },
    });
    map.current = m;
    m.on('style.load', () => m.setProjection({ type: 'globe' }));

    let hold: ReturnType<typeof setTimeout> | undefined;
    let held = false;
    const cancel = () => clearTimeout(hold);
    const start = (e: maplibregl.MapMouseEvent | maplibregl.MapTouchEvent) => {
      cancel();
      held = false;
      if ((e.originalEvent.target as Element).closest('button')) return;
      if ('touches' in e.originalEvent && e.originalEvent.touches.length > 1) return;
      const at = { lat: e.lngLat.lat, lng: e.lngLat.lng };
      hold = setTimeout(() => {
        held = true;
        latest.current.onLongPress(at);
      }, HOLD_MS);
    };
    m.on('mousedown', start);
    m.on('touchstart', start);
    for (const type of ['mouseup', 'touchend', 'touchcancel', 'movestart'] as const) m.on(type, cancel);
    m.on('click', (e) => {
      if (!held) latest.current.onPress({ lat: e.lngLat.lat, lng: e.lngLat.lng });
      held = false;
    });
    return () => {
      cancel();
      m.remove();
    };
  }, []);

  useEffect(() => {
    markers.current.forEach((marker) => marker.remove());
    markers.current = pins.map((p) => {
      const selected = p.id === selectedId;
      const size = selected ? 46 : 34;
      const el = document.createElement('button');
      el.setAttribute('aria-label', p.title);
      el.style.cssText = `width:${size}px;height:${size}px;padding:0;border:0;background:none;cursor:pointer;display:grid;place-items:center;z-index:${selected ? 2 : 1}`;
      const shape = document.createElement('span');
      const side = p.lowkey ? size * 0.8 : size;
      shape.style.cssText = `grid-area:1/1;box-sizing:border-box;width:${side}px;height:${side}px;border:2.5px solid #fff;background:${p.color};border-radius:${p.lowkey ? '15%' : '50%'};box-shadow:0 1px 5px rgba(0,0,0,.4);${p.lowkey ? 'transform:rotate(45deg)' : ''}`;
      const label = document.createElement('span');
      label.textContent = p.label;
      label.style.cssText = `grid-area:1/1;position:relative;color:${textOn(p.color)};font:${size * (p.label.length > 1 ? 0.36 : 0.46)}px ${font.heavy},sans-serif`;
      el.append(shape, label);
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        latest.current.onSelect(p.id);
      });
      return new maplibregl.Marker({ element: el }).setLngLat([p.lng, p.lat]).addTo(map.current!);
    });
  }, [pins, selectedId]);

  useImperativeHandle(ref, () => ({
    flyTo: ({ lat, lng }, options) => {
      const m = map.current!;
      m.easeTo({
        center: [lng, lat],
        zoom: Math.max(m.getZoom(), 14),
        offset: [0, options?.lift ? -m.getContainer().clientHeight * 0.25 : 0],
        duration: 450,
      });
    },
    center: () => {
      const c = map.current!.getCenter();
      return { lat: c.lat, lng: c.lng };
    },
  }));

  // MapLibre sets position: relative on its container, so it needs its own full-size box.
  return (
    <View style={StyleSheet.absoluteFill}>
      <View ref={box} style={styles.fill} />
    </View>
  );
}

const styles = StyleSheet.create({ fill: { width: '100%', height: '100%', backgroundColor: '#E9EAEC' } });
