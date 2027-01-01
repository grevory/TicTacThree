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

/** Holds the next storage read open until the returned function is called, so a test can act mid-load. */
const slowNextRead = () => {
  let finish!: () => void;
  const realGet = AsyncStorage.getItem;
  jest.spyOn(AsyncStorage, 'getItem').mockImplementationOnce(
    (key: string) => new Promise((resolve) => (finish = () => resolve(realGet(key))))
  );
  return () => finish();
};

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

  it('keeps the saved Sound when Vibration is flipped before loading finishes', async () => {
    // The reviewer's case: saved { sound: false, vibration: true }, Vibration flipped early.
    await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify({ sound: false, vibration: true }));
    const finishRead = slowNextRead();
    const { result } = await renderHook(() => useSettings());
    await act(async () => result.current.toggleVibration()); // while storage is still being read
    finishRead();
    await flush();
    expect(result.current.settings).toEqual({ sound: false, vibration: false });
    expect(JSON.parse((await AsyncStorage.getItem(SETTINGS_KEY))!)).toEqual({ sound: false, vibration: false });
  });

  it('writes nothing until the saved settings have been read', async () => {
    await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify({ sound: false, vibration: true }));
    const finishRead = slowNextRead();
    const setItem = jest.spyOn(AsyncStorage, 'setItem');
    setItem.mockClear();

    const { result } = await renderHook(() => useSettings());
    await act(async () => result.current.toggleVibration());
    await flush();
    expect(setItem).not.toHaveBeenCalled(); // the untouched default Sound must not be written

    finishRead();
    await flush();
    expect(setItem).toHaveBeenCalledTimes(1);
    expect(JSON.parse((await AsyncStorage.getItem(SETTINGS_KEY))!)).toEqual({ sound: false, vibration: false });
  });

  it('saves nothing on load when nothing was changed', async () => {
    await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify({ sound: false, vibration: true }));
    const setItem = jest.spyOn(AsyncStorage, 'setItem');
    setItem.mockClear();
    await renderHook(() => useSettings());
    await flush();
    expect(setItem).not.toHaveBeenCalled();
  });

  it('is shared by screens mounted together, as Home stays under the game', async () => {
    // The reviewer's case: Sound off in the game, back to Home, then Vibration off on Home.
    const { result } = await renderHook(() => ({ home: useSettings(), game: useSettings() }));
    await flush();
    await act(async () => result.current.game.toggleSound());
    expect(result.current.home.settings).toEqual({ sound: false, vibration: true });

    await act(async () => result.current.home.toggleVibration());
    expect(result.current.game.settings).toEqual({ sound: false, vibration: false });
    expect(JSON.parse((await AsyncStorage.getItem(SETTINGS_KEY))!)).toEqual({ sound: false, vibration: false });
  });

  it('reads storage again once every screen using it has gone', async () => {
    const first = await renderHook(() => useSettings());
    await flush();
    await first.unmount();
    await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify({ sound: false, vibration: false }));

    const { result } = await renderHook(() => useSettings());
    await flush();
    expect(result.current.settings).toEqual({ sound: false, vibration: false });
  });

  it('keeps a change made before the saved settings finish loading', async () => {
    await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify({ sound: true, vibration: true }));
    const finishRead = slowNextRead();
    const { result } = await renderHook(() => useSettings());
    await act(async () => result.current.toggleSound()); // while storage is still being read
    finishRead();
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
