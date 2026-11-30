import { act, renderHook } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { deriveState, DEFAULT_SETTINGS, newGame, SETTINGS_KEY, type Game, type Settings } from '@tictacthree/core';
import { useFeedback } from './useFeedback';
import { useSettings } from './useSettings';

const flush = () =>
  act(async () => {
    for (let i = 0; i < 10; i++) await Promise.resolve();
  });

beforeEach(() => AsyncStorage.clear());

describe('useSettings', () => {
  it('starts with sound and vibration on', async () => {
    const { result } = await renderHook(() => useSettings());
    await flush();
    expect(result.current.settings).toEqual({ sound: true, vibration: true });
  });

  it('shows what was saved on this device', async () => {
    await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify({ sound: false, vibration: true }));
    const { result } = await renderHook(() => useSettings());
    await flush();
    expect(result.current.settings).toEqual({ sound: false, vibration: true });
  });

  it('saves each change', async () => {
    const { result } = await renderHook(() => useSettings());
    await flush();
    await act(async () => result.current.toggleVibration());
    expect(result.current.settings.vibration).toBe(false);
    expect(JSON.parse((await AsyncStorage.getItem(SETTINGS_KEY))!)).toEqual({ sound: true, vibration: false });
    await act(async () => result.current.toggleSound());
    expect(JSON.parse((await AsyncStorage.getItem(SETTINGS_KEY))!)).toEqual({ sound: false, vibration: false });
  });

  it('keeps a change made before the saved settings finish loading', async () => {
    await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify({ sound: true, vibration: true }));
    const { result } = await renderHook(() => useSettings());
    await act(async () => result.current.toggleSound()); // before the load resolves
    await flush();
    expect(result.current.settings.sound).toBe(false);
  });
});

describe('useFeedback', () => {
  const setup = async (settings: Settings = DEFAULT_SETTINGS) => {
    const channels = { haptics: { play: jest.fn() }, sound: { play: jest.fn() } };
    const hook = await renderHook(
      ({ game, settings: s }: { game: Game; settings: Settings }) => useFeedback(game, s, channels),
      { initialProps: { game: newGame(), settings } }
    );
    return { channels, hook };
  };

  it('plays nothing on first render', async () => {
    const { channels } = await setup();
    expect(channels.haptics.play).not.toHaveBeenCalled();
    expect(channels.sound.play).not.toHaveBeenCalled();
  });

  it('plays each event of a move on both channels, in order', async () => {
    const { channels, hook } = await setup();
    await hook.rerender({ game: deriveState([0, 3, 1, 4, 5, 8]), settings: DEFAULT_SETTINGS });
    channels.haptics.play.mockClear();
    channels.sound.play.mockClear();

    await hook.rerender({ game: deriveState([0, 3, 1, 4, 5, 8, 6]), settings: DEFAULT_SETTINGS });
    const drop = { type: 'drop', player: 'X', square: 6 };
    const pop = { type: 'pop', player: 'X', square: 0 };
    expect(channels.haptics.play.mock.calls).toEqual([[drop], [pop]]);
    expect(channels.sound.play.mock.calls).toEqual([[drop], [pop]]);
  });

  it('plays the win', async () => {
    const { channels, hook } = await setup();
    await hook.rerender({ game: deriveState([0, 3, 1, 4]), settings: DEFAULT_SETTINGS });
    await hook.rerender({ game: deriveState([0, 3, 1, 4, 2]), settings: DEFAULT_SETTINGS });
    expect(channels.sound.play).toHaveBeenLastCalledWith({ type: 'win', player: 'X', line: [0, 1, 2] });
  });

  it('keeps haptics quiet while Vibration is off, and sound while Sound is off', async () => {
    const { channels, hook } = await setup({ sound: true, vibration: false });
    await hook.rerender({ game: deriveState([4]), settings: { sound: true, vibration: false } });
    expect(channels.haptics.play).not.toHaveBeenCalled();
    expect(channels.sound.play).toHaveBeenCalledTimes(1);

    await hook.rerender({ game: deriveState([4, 0]), settings: { sound: false, vibration: true } });
    expect(channels.haptics.play).toHaveBeenCalledTimes(1);
    expect(channels.sound.play).toHaveBeenCalledTimes(1);
  });

  it('does not replay anything when only the settings change', async () => {
    const { channels, hook } = await setup();
    const game = deriveState([4]);
    await hook.rerender({ game, settings: DEFAULT_SETTINGS });
    await hook.rerender({ game, settings: { sound: false, vibration: false } });
    await hook.rerender({ game, settings: DEFAULT_SETTINGS });
    expect(channels.sound.play).toHaveBeenCalledTimes(1);
  });
});
