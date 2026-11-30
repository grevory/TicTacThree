import { useEffect, useRef } from 'react';
import { AccessibilityInfo, Platform, Text, View } from 'react-native';
import { colors, headline, hint, type Game } from '@tictacthree/core';

/** What a screen reader hears when the status changes, e.g. "O's turn. Get three in a row to win." */
export const statusAnnouncement = (game: Game) => {
  const head = headline(game);
  // "X wins!" already ends a sentence: no extra full stop.
  return /[.!?]$/.test(head) ? `${head} ${hint(game)}` : `${head}. ${hint(game)}`;
};

/**
 * The headline and hint above the board. When they change, screen readers hear both:
 * iOS through an announcement, Android through a polite live region (so nothing is read twice).
 * Not announced on first render: the screen reader reads the screen as it opens.
 */
export function GameStatus({ game }: { game: Game }) {
  const announcement = statusAnnouncement(game);
  const previous = useRef(announcement);

  useEffect(() => {
    if (announcement === previous.current) return;
    previous.current = announcement;
    // Queued, so it isn't cut off by whatever VoiceOver is reading (e.g. focus moving to Play again).
    if (Platform.OS === 'ios') AccessibilityInfo.announceForAccessibilityWithOptions(announcement, { queue: true });
  }, [announcement]);

  const won = game.winner !== null;

  return (
    <View testID="game-status" accessibilityLiveRegion="polite" style={{ alignItems: 'center', gap: 6 }}>
      <Text
        role="heading"
        maxFontSizeMultiplier={1.3}
        className={won ? 'font-display-bold text-[56px] leading-[56px] text-ttt-go' : 'font-display-bold text-[44px] leading-[46px] text-ttt-on-ground'}
        style={won ? { textShadowColor: colors.trayLip, textShadowOffset: { width: 0, height: 4 }, textShadowRadius: 0 } : undefined}
      >
        {headline(game)}
      </Text>
      <Text className="text-center font-body-bold text-base text-ttt-on-ground-soft">{hint(game)}</Text>
    </View>
  );
}
