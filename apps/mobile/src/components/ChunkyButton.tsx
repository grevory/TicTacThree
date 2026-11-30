import { useState, type ComponentRef, type ReactNode, type Ref } from 'react';
import { Pressable, Text, View, type AccessibilityState, type PressableProps } from 'react-native';
import { colors, lip, radii } from '@tictacthree/core';
import { Lip } from './Lip';

/**
 * The design's buttons: gold for the main action, purple for the rest, square icon buttons, and the
 * white close button on sheets. Every one is at least the 44pt minimum touch target.
 */
const VARIANTS = {
  go: { surface: colors.go, lip: colors.goLip, depth: lip.rest, height: 60, radius: radii.card, text: 'text-ttt-ink font-display-bold text-[22px]' },
  primary: { surface: colors.button, lip: colors.buttonLip, depth: lip.small, height: 52, radius: radii.button, text: 'text-ttt-on-ground font-display-semibold text-[19px]' },
  icon: { surface: colors.button, lip: colors.buttonLip, depth: lip.small, height: 48, radius: radii.iconButton, text: '' },
  /** The white × on light sheets. */
  close: { surface: colors.cardActive, lip: colors.tileLip, depth: 4, height: 44, radius: 14, text: '' },
} as const;

export type ChunkyButtonVariant = keyof typeof VARIANTS;

type ChunkyButtonProps = Omit<PressableProps, 'children' | 'style'> & {
  variant?: ChunkyButtonVariant;
  /** Visible text. Icon buttons have none, so they must pass `accessibilityLabel`. */
  label?: string;
  /** An icon (decorative: hide it from screen readers) for icon buttons. */
  icon?: ReactNode;
  accessibilityState?: AccessibilityState;
  /** For moving screen-reader focus here (React 19 passes ref as a normal prop). */
  ref?: Ref<ComponentRef<typeof View>>;
};

export function ChunkyButton({ variant = 'primary', label, icon, disabled, accessibilityState, onPressIn, onPressOut, ...rest }: ChunkyButtonProps) {
  const v = VARIANTS[variant];
  const [pressed, setPressed] = useState(false);
  const square = variant === 'icon' || variant === 'close';
  const size = square ? { width: v.height } : null;

  return (
    <Pressable
      role="button"
      disabled={disabled}
      accessibilityState={{ ...accessibilityState, disabled: !!disabled }}
      onPressIn={(e) => {
        setPressed(true);
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        setPressed(false);
        onPressOut?.(e);
      }}
      style={[size, { opacity: disabled ? 0.5 : 1 }]}
      {...rest}
    >
      <Lip
        color={v.lip}
        depth={v.depth}
        radius={v.radius}
        pressed={pressed}
        surfaceStyle={{ minHeight: v.height, backgroundColor: v.surface, alignItems: 'center', justifyContent: 'center', paddingHorizontal: square ? 0 : 20 }}
      >
        {icon}
        {label ? <Text className={v.text}>{label}</Text> : null}
      </Lip>
    </Pressable>
  );
}
