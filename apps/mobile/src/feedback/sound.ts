import { Platform } from 'react-native';
import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import type { GameEvent } from '@tictacthree/core';
import type { FeedbackChannel } from './channels';

/** The generated clips in assets/sounds (see scripts/make-sounds.py). Reset is silent. */
export const SOUND_FOR = {
  drop: require('../../assets/sounds/drop.wav'),
  pop: require('../../assets/sounds/pop.wav'),
  win: require('../../assets/sounds/win.wav'),
} as const;

type SoundName = keyof typeof SOUND_FOR;

const isSound = (type: GameEvent['type']): type is SoundName => type in SOUND_FOR;

/**
 * How the game's audio behaves, mixed with whatever else is playing so someone's music or podcast
 * never pauses for a clack.
 *
 * - iPhone: muted by the silent switch, as iPhone games are (expo-audio plays through it by default).
 * - Android: follows media volume, as Android games do. Android has no silent switch: "silent" here
 *   means the ringer isn't in full Sound mode, which includes vibrate and Do Not Disturb, so
 *   following it left the game silent for anyone with Do Not Disturb on.
 */
export const audioModeFor = (os: typeof Platform.OS) =>
  ({ playsInSilentMode: os === 'android', interruptionMode: 'mixWithOthers' }) as const;

export const AUDIO_MODE = audioModeFor(Platform.OS);

type Options = {
  /**
   * Play each clip once, silently, as it loads. On Android a player's first play spends about the
   * first 100ms starting its audio output, which swallows the whole clack (80ms) and pop (120ms):
   * the first of each was silent and only the second was heard. iOS doesn't need it.
   */
  warmUp?: boolean;
};

export const createSoundChannel = (
  makePlayer: typeof createAudioPlayer = createAudioPlayer,
  { warmUp = Platform.OS === 'android' }: Options = {}
): FeedbackChannel => {
  const players: Partial<Record<SoundName, AudioPlayer>> = {};
  let ready = false;

  const player = (name: SoundName) => (players[name] ??= makePlayer(SOUND_FOR[name]));

  /** Clips asked to play for real. A warm-up that lands after that request would mute it. */
  const requested = new Set<SoundName>();

  const warm = () => {
    for (const [name, p] of Object.entries(players) as [SoundName, AudioPlayer][]) {
      if (requested.has(name)) continue;
      try {
        p.volume = 0; // the first real play turns it back up
        p.play();
      } catch {
        // Feedback is never essential.
      }
    }
  };

  const preload = () => {
    if (ready) return;
    ready = true;
    // Warm up only once the mode is set: before that, Android would take audio focus for the silent
    // play and pause the player's music.
    const modeSet = setAudioModeAsync(AUDIO_MODE).catch(() => {});
    try {
      (Object.keys(SOUND_FOR) as SoundName[]).forEach(player);
      if (warmUp) modeSet.then(warm);
    } catch {
      // No audio on this device: sounds stay quiet, the game carries on.
    }
  };

  return {
    preload,
    play(event) {
      if (!isSound(event.type)) return;
      try {
        requested.add(event.type);
        preload();
        const p = player(event.type);
        // Rewind, and only play once the rewind has landed. seekTo is asynchronous on iOS: playing
        // straight away starts from the end of a clip that already finished, so it "plays" silently
        // and the seek then parks it at 0, paused. That silenced the pop and win after their first use.
        const start = () => {
          p.volume = 1; // turned down by the warm-up
          p.play();
        };
        p.seekTo(0).then(start, start);
      } catch {
        // Feedback is never essential.
      }
    },
  };
};
