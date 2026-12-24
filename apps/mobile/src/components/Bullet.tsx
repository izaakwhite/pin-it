import { textOn } from '@pin-it/shared';
import { StyleSheet, Text, View } from 'react-native';

import { color, font } from '@/lib/theme';

interface Props {
  label: string;
  fill: string;
  size?: number;
  /** Lowkey spots are diamonds, everything else is a circle. */
  diamond?: boolean;
  outlined?: boolean;
}

export function Bullet({ label, fill, size = 32, diamond, outlined }: Props) {
  const side = diamond ? size * 0.8 : size;
  return (
    <View style={[styles.box, { width: size, height: size }]}>
      <View
        style={[
          styles.shape,
          { width: side, height: side, backgroundColor: fill, borderRadius: diamond ? size * 0.12 : size / 2 },
          diamond && { transform: [{ rotate: '45deg' }] },
          outlined && { borderWidth: 2.5, borderColor: color.white },
        ]}
      />
      <Text
        allowFontScaling={false}
        style={{ fontFamily: font.heavy, color: textOn(fill), fontSize: size * (label.length > 1 ? 0.36 : 0.46) }}
      >
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { alignItems: 'center', justifyContent: 'center' },
  shape: { position: 'absolute' },
});
