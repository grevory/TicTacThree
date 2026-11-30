import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { motion, pieceColors, type Player } from '@tictacthree/core';

interface PopChipsProps {
  player: Player;
  /** Size of the square the piece popped from. */
  size: number;
  onDone: () => void;
}

const CHIPS = Array.from({ length: motion.pop.chips }, (_, i) => (i / motion.pop.chips) * Math.PI * 2 + 0.3);

function Chip({ angle, color, distance, progress }: { angle: number; color: string; distance: number; progress: { value: number } }) {
  const style = useAnimatedStyle(() => ({
    opacity: 1 - progress.value,
    transform: [
      { translateX: Math.cos(angle) * distance * progress.value },
      { translateY: Math.sin(angle) * distance * progress.value },
      { rotate: `${angle * 57 + progress.value * 90}deg` },
    ],
  }));
  return <Animated.View style={[{ position: 'absolute', width: 12, height: 9, borderRadius: 3, backgroundColor: color }, style]} />;
}

/** The popped piece bursting into six chips of its colour over 300ms. Decorative only. */
export function PopChips({ player, size, onDone }: PopChipsProps) {
  const progress = useSharedValue(0);
  const { fill, lip } = pieceColors[player];

  useEffect(() => {
    progress.value = withTiming(1, { duration: motion.pop.durationMs, easing: Easing.out(Easing.quad) }, (finished) => {
      if (finished) scheduleOnRN(onDone);
    });
  }, []); // once, on mount

  return (
    <View
      testID="pop-chips"
      pointerEvents="none"
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
      style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' }}
    >
      {CHIPS.map((angle, i) => (
        <Chip key={i} angle={angle} color={i % 2 ? lip : fill} distance={size * 0.42} progress={progress} />
      ))}
    </View>
  );
}
