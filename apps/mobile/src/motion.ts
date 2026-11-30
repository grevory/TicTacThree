import { useReducedMotion } from 'react-native-reanimated';
import { motion } from '@tictacthree/core';

/**
 * False when the player has turned on Reduce Motion (iOS) or Remove animations (Android).
 * Every animation checks this; without motion the game still shows everything, just without movement.
 */
export const useMotionAllowed = (): boolean => !useReducedMotion();

const { periodMs } = motion.wobble;

/**
 * The wobble as timed steps, from the design's keyframes: still until 55% of the cycle,
 * then -8°, 7°, -5°, 3° at 62/70/78/86%, back to 0° at 100%.
 */
export const WOBBLE_STEPS: readonly { at: number; deg: number }[] = [
  { at: 0.55, deg: 0 },
  { at: 0.62, deg: motion.wobble.degrees[0] },
  { at: 0.7, deg: motion.wobble.degrees[1] },
  { at: 0.78, deg: motion.wobble.degrees[2] },
  { at: 0.86, deg: motion.wobble.degrees[3] },
  { at: 1, deg: 0 },
];

/** Milliseconds between one wobble step and the previous one. */
export const wobbleDurations = () =>
  WOBBLE_STEPS.map((step, i) => Math.round((step.at - (i === 0 ? 0 : WOBBLE_STEPS[i - 1].at)) * periodMs));
