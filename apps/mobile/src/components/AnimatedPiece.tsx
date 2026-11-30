import { useEffect } from 'react';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { motion, type Player } from '@tictacthree/core';
import { useMotionAllowed, WOBBLE_STEPS, wobbleDurations } from '../motion';
import { Piece } from './Piece';

interface AnimatedPieceProps {
  player: Player;
  cracked: boolean;
  size: number;
}

const [, overshoot, rest] = motion.drop.scale;

/**
 * A piece that drops in when placed (0.6 → 1.08 → 1 over 220ms) and wobbles while cracked.
 * With Reduce Motion it simply appears, and the crack stays but holds still.
 */
export function AnimatedPiece({ player, cracked, size }: AnimatedPieceProps) {
  const moving = useMotionAllowed();
  const scale = useSharedValue(moving ? motion.drop.scale[0] : 1);
  const rotate = useSharedValue(0);

  // Drop in once, when the piece is placed (it mounts on placement).
  useEffect(() => {
    if (!moving) return;
    const up = Math.round(motion.drop.durationMs * 0.65);
    scale.value = withSequence(withTiming(overshoot, { duration: up }), withTiming(rest, { duration: motion.drop.durationMs - up }));
  }, []); // once, on mount

  useEffect(() => {
    if (!moving) scale.value = 1;
  }, [moving, scale]);

  // Wobble, repeating, while cracked.
  useEffect(() => {
    if (!cracked || !moving) {
      cancelAnimation(rotate);
      rotate.value = 0;
      return;
    }
    const durations = wobbleDurations();
    const steps = WOBBLE_STEPS.map((step, i) => withTiming(step.deg, { duration: durations[i] }));
    rotate.value = withRepeat(withSequence(...steps), -1);
    return () => cancelAnimation(rotate);
  }, [cracked, moving, rotate]);

  const style = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }, { rotate: `${rotate.value}deg` }],
  }));

  return (
    // Pivot a little below centre, like the canvas, so the wobble rocks rather than spins.
    <Animated.View testID="animated-piece" style={[{ transformOrigin: '50% 60%' }, style]}>
      <Piece player={player} cracked={cracked} size={size} />
    </Animated.View>
  );
}
