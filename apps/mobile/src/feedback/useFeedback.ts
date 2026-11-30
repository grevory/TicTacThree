import { useEffect, useRef } from 'react';
import { diffEvents, type Game, type Settings } from '@tictacthree/core';
import type { FeedbackChannels } from './channels';
import { createHapticsChannel } from './haptics';
import { createSoundChannel } from './sound';

/** The app's channels: expo-haptics and expo-audio. */
export const defaultChannels: FeedbackChannels = { haptics: createHapticsChannel(), sound: createSoundChannel() };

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

  // Load sounds as the screen appears, so the first move isn't silent while they load.
  useEffect(() => {
    channels.haptics.preload?.();
    channels.sound.preload?.();
  }, [channels]);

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
