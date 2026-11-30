import { useEffect, useMemo, useRef } from 'react';
import { diffEvents, type Game, type Settings } from '@tictacthree/core';
import type { FeedbackChannels } from './channels';
import { createHapticsChannel } from './haptics';
import { createSoundChannel } from './sound';

/** One sound channel for the app, so the clips load once however many times the game screen mounts. */
const sharedSound = createSoundChannel();

/**
 * The app's channels: expo-haptics and expo-audio. Haptics are per screen: their spacing (taps from
 * one move kept apart) must only ever see this screen's moves, never a tap left over from an
 * earlier screen, which would delay this one's first tap.
 */
const useDefaultChannels = (): FeedbackChannels =>
  useMemo(() => ({ haptics: createHapticsChannel(), sound: sharedSound }), []);

/**
 * Plays sound and haptics for whatever just happened in the game, using the same shared events as
 * the animations (drop, pop, win, reset). Each channel only plays while its setting is on. Nothing
 * plays on first render: only changes count.
 */
export const useFeedback = (game: Game, settings: Settings, given?: FeedbackChannels) => {
  const fallback = useDefaultChannels();
  const channels = given ?? fallback;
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
