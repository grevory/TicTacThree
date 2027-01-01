import { setAudioModeAsync } from 'expo-audio';
import { AUDIO_MODE, audioModeFor, createSoundChannel, SOUND_FOR } from './sound';

const fakePlayer = () => ({ volume: 1, play: jest.fn(), seekTo: jest.fn((): Promise<void> => Promise.resolve()) });

const NAMES = Object.keys(SOUND_FOR) as (keyof typeof SOUND_FOR)[];

/** Lets pending promise callbacks (the play after a rewind) run. */
const settle = async () => {
  for (let i = 0; i < 5; i++) await Promise.resolve();
};

const setup = (warmUp = false) => {
  const players: ReturnType<typeof fakePlayer>[] = [];
  const makePlayer = jest.fn(() => {
    const p = fakePlayer();
    players.push(p);
    return p;
  });
  // The fake only needs the parts the channel uses.
  const channel = createSoundChannel(makePlayer as unknown as Parameters<typeof createSoundChannel>[0], { warmUp });
  // Under Jest every .wav import is the same stub, so players are told apart by load order.
  return { channel, makePlayer, playerFor: (name: keyof typeof SOUND_FOR) => players[NAMES.indexOf(name)] };
};

beforeEach(() => (setAudioModeAsync as jest.Mock).mockClear());

describe('sound channel', () => {
  it('respects the iPhone silent switch and never interrupts other audio', () => {
    expect(audioModeFor('ios')).toEqual({ playsInSilentMode: false, interruptionMode: 'mixWithOthers' });
    setup().channel.preload!();
    expect(setAudioModeAsync).toHaveBeenCalledWith(AUDIO_MODE);
  });

  it('follows media volume on Android, so vibrate and Do Not Disturb do not mute it', () => {
    expect(audioModeFor('android')).toEqual({ playsInSilentMode: true, interruptionMode: 'mixWithOthers' });
  });

  it('loads all three sounds up front, once', () => {
    const { channel, makePlayer } = setup();
    channel.preload!();
    channel.preload!();
    expect(makePlayer).toHaveBeenCalledTimes(3);
    expect(setAudioModeAsync).toHaveBeenCalledTimes(1);
  });

  it.each(['drop', 'pop', 'win'] as const)('plays the %s sound from the start', async (name) => {
    const { channel, playerFor } = setup();
    channel.play(
      name === 'win' ? { type: 'win', player: 'X', line: [0, 1, 2] } : { type: name, player: 'X', square: 4 }
    );
    expect(playerFor(name).seekTo).toHaveBeenCalledWith(0);
    await settle();
    expect(playerFor(name).play).toHaveBeenCalledTimes(1);
  });

  it('waits for the rewind to land before playing, so a finished clip replays', async () => {
    // A clip that already played to the end: its rewind takes a moment, as on iOS.
    const { channel, playerFor } = setup();
    channel.preload!();
    let landed!: () => void;
    playerFor('win').seekTo.mockReturnValueOnce(new Promise<void>((r) => (landed = r)));

    channel.play({ type: 'win', player: 'O', line: [3, 4, 5] });
    await settle();
    expect(playerFor('win').play).not.toHaveBeenCalled(); // playing now would start from the end

    landed();
    await settle();
    expect(playerFor('win').play).toHaveBeenCalledTimes(1);
  });

  it('plays the win again in a second game', async () => {
    const { channel, playerFor } = setup();
    const win = { type: 'win', player: 'X', line: [0, 1, 2] } as const;
    channel.play(win);
    await settle();
    channel.play({ type: 'reset' });
    channel.play(win);
    await settle();
    expect(playerFor('win').seekTo).toHaveBeenCalledTimes(2);
    expect(playerFor('win').play).toHaveBeenCalledTimes(2);
  });

  it('still plays if the rewind fails', async () => {
    const { channel, playerFor } = setup();
    channel.preload!();
    playerFor('pop').seekTo.mockReturnValueOnce(Promise.reject(new Error('seek failed')));
    channel.play({ type: 'pop', player: 'X', square: 0 });
    await settle();
    expect(playerFor('pop').play).toHaveBeenCalledTimes(1);
  });

  it('reuses each loaded sound rather than loading it again', async () => {
    const { channel, makePlayer, playerFor } = setup();
    channel.play({ type: 'drop', player: 'X', square: 4 });
    channel.play({ type: 'drop', player: 'O', square: 0 });
    await settle();
    expect(makePlayer).toHaveBeenCalledTimes(3); // preloaded on first play, never again
    expect(playerFor('drop').play).toHaveBeenCalledTimes(2);
  });

  it('is quiet on reset', () => {
    const { channel, playerFor } = setup();
    channel.preload!();
    channel.play({ type: 'reset' });
    (['drop', 'pop', 'win'] as const).forEach((n) => expect(playerFor(n).play).not.toHaveBeenCalled());
  });

  describe('warm-up (Android)', () => {
    it('plays every clip once, silently, as it loads', async () => {
      const { channel, playerFor } = setup(true);
      channel.preload!();
      await settle();
      NAMES.forEach((n) => {
        expect(playerFor(n).play).toHaveBeenCalledTimes(1);
        expect(playerFor(n).volume).toBe(0);
      });
    });

    it('waits for the audio mode, so the silent play never pauses other audio', async () => {
      let modeSet!: () => void;
      (setAudioModeAsync as jest.Mock).mockReturnValueOnce(new Promise<void>((r) => (modeSet = r)));
      const { channel, playerFor } = setup(true);
      channel.preload!();
      await settle();
      expect(playerFor('drop').play).not.toHaveBeenCalled();
      modeSet();
      await settle();
      expect(playerFor('drop').play).toHaveBeenCalledTimes(1);
    });

    it('turns a clip back up for its first real play', async () => {
      const { channel, playerFor } = setup(true);
      channel.preload!();
      await settle();
      channel.play({ type: 'pop', player: 'X', square: 0 });
      await settle();
      expect(playerFor('pop').volume).toBe(1);
      expect(playerFor('pop').seekTo).toHaveBeenCalledWith(0);
      expect(playerFor('pop').play).toHaveBeenCalledTimes(2); // the warm-up, then the real one
    });

    it('never mutes a clip that was asked to play before the warm-up ran', async () => {
      // The first move lands while the audio mode is still being set.
      let modeSet!: () => void;
      (setAudioModeAsync as jest.Mock).mockReturnValueOnce(new Promise<void>((r) => (modeSet = r)));
      const { channel, playerFor } = setup(true);
      channel.preload!();
      channel.play({ type: 'drop', player: 'X', square: 4 });
      await settle();
      modeSet();
      await settle();
      expect(playerFor('drop').volume).toBe(1);
      expect(playerFor('drop').play).toHaveBeenCalledTimes(1); // the real one only, no warm-up
      expect(playerFor('pop').volume).toBe(0); // the others still warm up
    });

    it('turns the volume up when the rewind lands, after any warm-up', async () => {
      const { channel, playerFor } = setup(true);
      channel.preload!();
      let landed!: () => void;
      playerFor('pop').seekTo.mockReturnValueOnce(new Promise<void>((r) => (landed = r)));
      channel.play({ type: 'pop', player: 'X', square: 0 });
      await settle();
      landed();
      await settle();
      expect(playerFor('pop').volume).toBe(1);
      expect(playerFor('pop').play).toHaveBeenCalledTimes(1);
    });

    it('is off unless asked for (iOS)', async () => {
      const { channel, playerFor } = setup();
      channel.preload!();
      await settle();
      NAMES.forEach((n) => expect(playerFor(n).play).not.toHaveBeenCalled());
    });
  });

  it('carries on silently when the device has no audio', () => {
    const channel = createSoundChannel((() => {
      throw new Error('no audio');
    }) as unknown as Parameters<typeof createSoundChannel>[0]);
    expect(() => channel.preload!()).not.toThrow();
    expect(() => channel.play({ type: 'drop', player: 'X', square: 4 })).not.toThrow();
  });
});
