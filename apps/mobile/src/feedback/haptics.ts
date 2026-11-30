import * as Haptics from 'expo-haptics';
import type { GameEvent } from '@tictacthree/core';
import type { FeedbackChannel } from './channels';

/**
 * The design's haptics: a light tap when a piece drops in, a firmer one when the oldest pops off,
 * and the system's success pattern for a win. Reset is silent. ('invalid' can't happen on mobile:
 * filled squares can't be pressed.)
 */
export const HAPTIC_FOR: Partial<Record<GameEvent['type'], () => Promise<void>>> = {
  drop: () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light),
  pop: () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium),
  win: () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success),
};

/** One move can drop, pop and win at once; taps closer than this blur into one buzz. */
export const HAPTIC_GAP_MS = 90;

/** Plays each event's haptic, spaced so a drop-then-pop is felt as two taps. */
export const createHapticsChannel = (now: () => number = Date.now): FeedbackChannel => {
  let nextFree = 0;
  return {
    play(event) {
      const haptic = HAPTIC_FOR[event.type];
      if (!haptic) return;
      const at = Math.max(now(), nextFree);
      nextFree = at + HAPTIC_GAP_MS;
      // Unsupported hardware or a system setting can make this fail; feedback is never essential.
      const fire = () => haptic().catch(() => {});
      const wait = at - now();
      if (wait <= 0) fire();
      else setTimeout(fire, wait);
    },
  };
};
