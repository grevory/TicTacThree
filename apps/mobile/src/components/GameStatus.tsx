import { useEffect, useRef } from 'react';
import { AccessibilityInfo, Platform, Text, View } from 'react-native';
import Animated, { cancelAnimation, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { colors, headline, hint, motion, type Game } from '@tictacthree/core';
import { useMotionAllowed } from '../motion';

/** The words above the board. A match against the computer brings its own (see core matchHeadline). */
export interface StatusText {
  headline: string;
  hint: string;
  /** Said first, e.g. "Computer played center.", and only announced, not shown. */
  lead?: string | null;
}

const textFor = (game: Game): StatusText => ({ headline: headline(game), hint: hint(game) });

/** What a screen reader hears when the status changes, e.g. "O's turn. Get three in a row to win." */
export const statusAnnouncement = (game: Game, text: StatusText = textFor(game)) => {
  const head = text.headline;
  // "X wins!" already ends a sentence: no extra full stop.
  const status = /[.!?]$/.test(head) ? `${head} ${text.hint}` : `${head}. ${text.hint}`;
  return text.lead ? `${text.lead} ${status}` : status;
};

/**
 * The headline and hint above the board. When they change, screen readers hear both:
 * iOS through an announcement, Android through a polite live region (so nothing is read twice).
 * Not announced on first render: the screen reader reads the screen as it opens.
 */
export function GameStatus({ game, text = textFor(game) }: { game: Game; text?: StatusText }) {
  const announcement = statusAnnouncement(game, text);
  const previous = useRef(announcement);

  useEffect(() => {
    if (announcement === previous.current) return;
    previous.current = announcement;
    // Queued, so it isn't cut off by whatever VoiceOver is reading (e.g. focus moving to Play again).
    if (Platform.OS === 'ios') AccessibilityInfo.announceForAccessibilityWithOptions(announcement, { queue: true });
  }, [announcement]);

  const won = game.winner !== null;

  // "X wins!" pulses gently (1 → 1.06 → 1 every 1.4s), unless Reduce Motion is on.
  const moving = useMotionAllowed();
  const pulse = useSharedValue(1);
  useEffect(() => {
    if (won && moving) {
      pulse.value = withRepeat(withTiming(motion.pulse.scale, { duration: motion.pulse.periodMs / 2 }), -1, true);
    } else {
      cancelAnimation(pulse);
      pulse.value = 1;
    }
    return () => cancelAnimation(pulse);
  }, [won, moving, pulse]);
  const pulseStyle = useAnimatedStyle(() => ({ transform: [{ scale: pulse.value }] }));

  return (
    <View testID="game-status" accessibilityLiveRegion="polite" style={{ alignItems: 'center', gap: 6 }}>
      <Animated.View testID="headline-pulse" style={pulseStyle}>
      <Text
        role="heading"
        maxFontSizeMultiplier={1.3}
        className={won ? 'font-display-bold text-[56px] leading-[56px] text-ttt-go' : 'font-display-bold text-[44px] leading-[46px] text-ttt-on-ground'}
        style={won ? { textShadowColor: colors.trayLip, textShadowOffset: { width: 0, height: 4 }, textShadowRadius: 0 } : undefined}
      >
        {text.headline}
      </Text>
      </Animated.View>
      <Text className="text-center font-body-bold text-base text-ttt-on-ground-soft">{text.hint}</Text>
    </View>
  );
}
