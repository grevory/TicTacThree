import type { ReactNode } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { colors } from '@tictacthree/core';

/** Stroke icons from the design (24×24). Always decorative: the button carries the name. */
function Icon({ children, size = 22, color = colors.onGround }: { children: ReactNode; size?: number; color?: string }) {
  return (
    <View accessible={false} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
        {children}
      </Svg>
    </View>
  );
}

export const HelpIcon = () => (
  <Icon>
    <Circle cx={12} cy={12} r={9} />
    <Path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 1-1 1.7" />
    <Path d="M12 17h.01" />
  </Icon>
);

export const HomeIcon = () => (
  <Icon>
    <Path d="M3 11l9-7 9 7" />
    <Path d="M5 10v10h14V10" />
  </Icon>
);

export const SoundIcon =({ on }: { on: boolean }) => (
  <Icon>
    <Path d="M4 9v6h4l5 4V5L8 9H4z" />
    {on ? (
      <>
        <Path d="M16 9a4 4 0 0 1 0 6" />
        <Path d="M18.5 6.5a7.5 7.5 0 0 1 0 11" />
      </>
    ) : (
      <Path d="M16 9l5 6M21 9l-5 6" />
    )}
  </Icon>
);

export const VibrationIcon = ({ on }: { on: boolean }) => (
  <Icon>
    <Rect x={8} y={3} width={8} height={18} rx={2} />
    {on ? (
      <>
        <Path d="M4 8v8" />
        <Path d="M20 8v8" />
      </>
    ) : (
      <Path d="M3 3l18 18" />
    )}
  </Icon>
);
