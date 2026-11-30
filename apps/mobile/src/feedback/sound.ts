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
 * How the game's audio behaves: muted by the iPhone's silent switch and Android's silent or vibrate
 * mode (expo-audio plays through them by default), and mixed with whatever else is playing, so
 * someone's music or podcast never pauses for a clack.
 */
export const AUDIO_MODE = { playsInSilentMode: false, interruptionMode: 'mixWithOthers' } as const;

export const createSoundChannel = (makePlayer: typeof createAudioPlayer = createAudioPlayer): FeedbackChannel => {
  const players: Partial<Record<SoundName, AudioPlayer>> = {};
  let ready = false;

  const player = (name: SoundName) => (players[name] ??= makePlayer(SOUND_FOR[name]));

  const preload = () => {
    if (ready) return;
    ready = true;
    setAudioModeAsync(AUDIO_MODE).catch(() => {});
    try {
      (Object.keys(SOUND_FOR) as SoundName[]).forEach(player);
    } catch {
      // No audio on this device: sounds stay quiet, the game carries on.
    }
  };

  return {
    preload,
    play(event) {
      if (!isSound(event.type)) return;
      try {
        preload();
        const p = player(event.type);
        // Rewind, and only play once the rewind has landed. seekTo is asynchronous on iOS: playing
        // straight away starts from the end of a clip that already finished, so it "plays" silently
        // and the seek then parks it at 0, paused. That silenced the pop and win after their first use.
        p.seekTo(0).then(
          () => p.play(),
          () => p.play()
        );
      } catch {
        // Feedback is never essential.
      }
    },
  };
};
