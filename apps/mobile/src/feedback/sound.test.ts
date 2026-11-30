import { setAudioModeAsync } from 'expo-audio';
import { AUDIO_MODE, createSoundChannel, SOUND_FOR } from './sound';

const fakePlayer = () => ({ play: jest.fn(), seekTo: jest.fn(() => Promise.resolve()) });

const NAMES = Object.keys(SOUND_FOR) as (keyof typeof SOUND_FOR)[];

const setup = () => {
  const players: ReturnType<typeof fakePlayer>[] = [];
  const makePlayer = jest.fn(() => {
    const p = fakePlayer();
    players.push(p);
    return p;
  });
  // The fake only needs the parts the channel uses.
  const channel = createSoundChannel(makePlayer as unknown as Parameters<typeof createSoundChannel>[0]);
  // Under Jest every .wav import is the same stub, so players are told apart by load order.
  return { channel, makePlayer, playerFor: (name: keyof typeof SOUND_FOR) => players[NAMES.indexOf(name)] };
};

beforeEach(() => (setAudioModeAsync as jest.Mock).mockClear());

describe('sound channel', () => {
  it('respects the silent switch and never interrupts other audio', () => {
    expect(AUDIO_MODE).toEqual({ playsInSilentMode: false, interruptionMode: 'mixWithOthers' });
    setup().channel.preload!();
    expect(setAudioModeAsync).toHaveBeenCalledWith(AUDIO_MODE);
  });

  it('loads all three sounds up front, once', () => {
    const { channel, makePlayer } = setup();
    channel.preload!();
    channel.preload!();
    expect(makePlayer).toHaveBeenCalledTimes(3);
    expect(setAudioModeAsync).toHaveBeenCalledTimes(1);
  });

  it.each(['drop', 'pop', 'win'] as const)('plays the %s sound from the start', (name) => {
    const { channel, playerFor } = setup();
    channel.play(
      name === 'win' ? { type: 'win', player: 'X', line: [0, 1, 2] } : { type: name, player: 'X', square: 4 }
    );
    expect(playerFor(name).seekTo).toHaveBeenCalledWith(0);
    expect(playerFor(name).play).toHaveBeenCalledTimes(1);
  });

  it('reuses each loaded sound rather than loading it again', () => {
    const { channel, makePlayer, playerFor } = setup();
    channel.play({ type: 'drop', player: 'X', square: 4 });
    channel.play({ type: 'drop', player: 'O', square: 0 });
    expect(makePlayer).toHaveBeenCalledTimes(3); // preloaded on first play, never again
    expect(playerFor('drop').play).toHaveBeenCalledTimes(2);
  });

  it('is quiet on reset', () => {
    const { channel, playerFor } = setup();
    channel.preload!();
    channel.play({ type: 'reset' });
    (['drop', 'pop', 'win'] as const).forEach((n) => expect(playerFor(n).play).not.toHaveBeenCalled());
  });

  it('carries on silently when the device has no audio', () => {
    const channel = createSoundChannel((() => {
      throw new Error('no audio');
    }) as unknown as Parameters<typeof createSoundChannel>[0]);
    expect(() => channel.preload!()).not.toThrow();
    expect(() => channel.play({ type: 'drop', player: 'X', square: 4 })).not.toThrow();
  });
});
