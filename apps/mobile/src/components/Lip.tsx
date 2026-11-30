import type { ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { lip as lipDepths } from '@tictacthree/core';

interface LipProps {
  /** Colour of the solid lip showing under the surface. */
  color: string;
  /** Lip height at rest, in pt. */
  depth: number;
  radius: number;
  /** Pressed: the surface sinks so only a 2pt lip shows. */
  pressed?: boolean;
  /** The surface itself: its background, padding and content. */
  surfaceStyle?: StyleProp<ViewStyle>;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}

/**
 * The design's depth rule: a solid lip under a surface, never a blurred shadow, so it looks the
 * same on iOS and Android. The lip is a real view behind the surface, and the outer box always
 * reserves `depth`, so pressing never moves anything around it.
 */
export function Lip({ color, depth, radius, pressed = false, surfaceStyle, style, children }: LipProps) {
  const sink = pressed ? Math.max(depth - lipDepths.pressed, 0) : 0;
  return (
    <View testID="lip-box" style={[{ paddingBottom: depth }, style]}>
      <View
        testID="lip"
        pointerEvents="none"
        style={{ position: 'absolute', left: 0, right: 0, top: depth, bottom: 0, borderRadius: radius, backgroundColor: color }}
      />
      <View testID="lip-surface" style={[{ borderRadius: radius, transform: [{ translateY: sink }] }, surfaceStyle]}>
        {children}
      </View>
    </View>
  );
}
