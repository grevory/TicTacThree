import { View } from 'react-native';
import { colors } from '@tictacthree/core';

const [gold, white, mint, pink] = colors.confetti;

/** The "Win moment" artboard's confetti, at its positions on a 390pt-wide screen. */
const BITS = [
  { left: 40, top: 150, w: 12, h: 22, color: gold, rotate: -20 },
  { left: 88, top: 118, w: 10, h: 10, color: white, round: true },
  { left: 300, top: 126, w: 12, h: 22, color: mint, rotate: 25 },
  { left: 330, top: 190, w: 10, h: 10, color: gold, round: true },
  { left: 28, top: 232, w: 10, h: 10, color: pink, round: true },
  { left: 342, top: 250, w: 12, h: 20, color: pink, rotate: -30 },
  { left: 250, top: 104, w: 8, h: 16, color: white, rotate: 40 },
  { left: 130, top: 96, w: 12, h: 20, color: mint, rotate: -35 },
];

/** Decorative only: hidden from screen readers and never in the way of a tap. */
export function Confetti({ width }: { width: number }) {
  const scale = width / 390;
  return (
    <View
      testID="confetti"
      pointerEvents="none"
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
      style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0 }}
    >
      {BITS.map((b, i) => (
        <View
          key={i}
          style={{
            position: 'absolute',
            left: b.left * scale,
            top: b.top,
            width: b.w,
            height: b.h,
            borderRadius: b.round ? b.w / 2 : 4,
            backgroundColor: b.color,
            transform: [{ rotate: `${b.rotate ?? 0}deg` }],
          }}
        />
      ))}
    </View>
  );
}
