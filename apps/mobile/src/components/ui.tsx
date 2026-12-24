import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type PressableProps } from 'react-native';

import { color, font, MAX_WIDTH } from '@/lib/theme';

interface ButtonProps extends Omit<PressableProps, 'style' | 'children'> {
  title: string;
  kind?: 'primary' | 'plain' | 'danger';
}

export function Button({ title, kind = 'primary', disabled, ...rest }: ButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: kind === 'primary' ? color.ink : color.fill },
        (pressed || disabled) && { opacity: disabled ? 0.4 : 0.7 },
      ]}
      {...rest}
    >
      <Text style={[styles.buttonText, { color: { primary: color.white, plain: color.ink, danger: '#B3261E' }[kind] }]}>
        {title}
      </Text>
    </Pressable>
  );
}

interface ChipProps {
  label: string;
  selected: boolean;
  onPress: () => void;
  icon?: ReactNode;
}

export function Chip({ label, selected, onPress, icon }: ChipProps) {
  return (
    <Pressable
      accessibilityRole="button"
      aria-selected={selected}
      hitSlop={4}
      onPress={onPress}
      style={[styles.chip, selected && { backgroundColor: color.ink }]}
    >
      {icon}
      <Text style={[styles.chipText, selected && { color: color.white }]}>{label}</Text>
    </Pressable>
  );
}

/** Panel pinned to the bottom of the map. The map stays usable behind it. */
export function Panel({ children }: { children: ReactNode }) {
  return <View style={styles.panel}>{children}</View>;
}

const styles = StyleSheet.create({
  button: { minHeight: 48, paddingHorizontal: 18, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  buttonText: { fontFamily: font.bold, fontSize: 16 },
  chip: {
    flexDirection: 'row', alignItems: 'center', gap: 7, minHeight: 38, paddingHorizontal: 12,
    borderRadius: 19, backgroundColor: color.white, boxShadow: '0 1px 4px rgba(0,0,0,0.18)',
  },
  chipText: { fontFamily: font.bold, fontSize: 14, color: color.ink },
  panel: {
    position: 'absolute', bottom: 0, alignSelf: 'center', width: '100%', maxWidth: MAX_WIDTH, maxHeight: '62%',
    backgroundColor: color.white, borderTopLeftRadius: 20, borderTopRightRadius: 20,
    boxShadow: '0 -2px 16px rgba(0,0,0,0.18)', overflow: 'hidden',
  },
});
