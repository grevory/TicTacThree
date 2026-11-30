import { useEffect, useRef } from 'react';
import { diffEvents, type Game, type Settings } from '@tictacthree/core';
import { silent, type FeedbackChannels } from './channels';
import { createHapticsChannel } from './haptics';

/** The app's channels. Sound stays silent until expo-audio is wired in (M4.3). */
export const defaultChannels: FeedbackChannels = { haptics: createHapticsChannel(), sound: silent };

/**
 * Plays sound and haptics for whatever just happened in the game, using the same shared events as
 * the animations (drop, pop, win, reset). Each channel only plays while its setting is on. Nothing
 * plays on first render: only changes count.
 */
export const useFeedback = (game: Game, settings: Settings, channels: FeedbackChannels = defaultChannels) => {
  const previous = useRef(game);
  // Read the latest settings and channels without replaying events when they change.
  const latest = useRef({ settings, channels });
  latest.current = { settings, channels };

  useEffect(() => {
    const events = diffEvents(previous.current, game);
    previous.current = game;
    const { settings: on, channels: out } = latest.current;
    for (const event of events) {
      if (on.vibration) out.haptics.play(event);
      if (on.sound) out.sound.play(event);
    }
  }, [game]);
};
