import * as Haptics from 'expo-haptics';
import { createHapticsChannel, HAPTIC_GAP_MS } from './haptics';

jest.mock('expo-haptics', () => ({
  impactAsync: jest.fn(() => Promise.resolve()),
  notificationAsync: jest.fn(() => Promise.resolve()),
  ImpactFeedbackStyle: { Light: 'light', Medium: 'medium' },
  NotificationFeedbackType: { Success: 'success' },
}));

const impact = Haptics.impactAsync as jest.Mock;
const notify = Haptics.notificationAsync as jest.Mock;

describe('haptics channel', () => {
  let clock = 1000;
  const now = () => clock;
  const advance = (ms: number) => {
    clock += ms;
    jest.advanceTimersByTime(ms);
  };

  beforeEach(() => {
    jest.useFakeTimers();
    clock = 1000;
    impact.mockClear();
    notify.mockClear();
  });
  afterEach(() => jest.useRealTimers());

  it('taps lightly when a piece drops in', () => {
    createHapticsChannel(now).play({ type: 'drop', player: 'X', square: 4 });
    expect(impact).toHaveBeenCalledWith('light');
  });

  it('taps firmer when the oldest piece pops off', () => {
    createHapticsChannel(now).play({ type: 'pop', player: 'X', square: 0 });
    expect(impact).toHaveBeenCalledWith('medium');
  });

  it('plays the success pattern for a win', () => {
    createHapticsChannel(now).play({ type: 'win', player: 'O', line: [3, 4, 5] });
    expect(notify).toHaveBeenCalledWith('success');
  });

  it('stays still on reset', () => {
    createHapticsChannel(now).play({ type: 'reset' });
    expect(impact).not.toHaveBeenCalled();
    expect(notify).not.toHaveBeenCalled();
  });

  it('spaces a drop, pop and win from one move so each is felt', () => {
    const channel = createHapticsChannel(now);
    channel.play({ type: 'drop', player: 'X', square: 7 });
    channel.play({ type: 'pop', player: 'X', square: 6 });
    channel.play({ type: 'win', player: 'X', line: [1, 4, 7] });
    expect(impact.mock.calls).toEqual([['light']]);

    advance(HAPTIC_GAP_MS);
    expect(impact.mock.calls).toEqual([['light'], ['medium']]);
    expect(notify).not.toHaveBeenCalled();

    advance(HAPTIC_GAP_MS);
    expect(notify).toHaveBeenCalledWith('success');
  });

  it('does not delay taps that are already far enough apart', () => {
    const channel = createHapticsChannel(now);
    channel.play({ type: 'drop', player: 'X', square: 4 });
    clock += 1000; // the next move, a second later
    channel.play({ type: 'drop', player: 'O', square: 0 });
    expect(impact).toHaveBeenCalledTimes(2);
  });

  it('ignores devices that cannot play haptics', async () => {
    impact.mockReturnValueOnce(Promise.reject(new Error('unsupported')));
    expect(() => createHapticsChannel(now).play({ type: 'drop', player: 'X', square: 4 })).not.toThrow();
    await Promise.resolve(); // the rejection is caught, not left unhandled
  });
});
