import { act, renderHook } from '@testing-library/react-native';
import { computer, FRIEND, matchReducer, newMatch, type Match } from '@tictacthree/core';
import { COMPUTER_DELAY_MS, useComputerTurn } from './useComputerTurn';

/** A match where you (X) have just played the centre, so it's the computer's move. */
const afterYourMove = (match: Match) => matchReducer(match, { type: 'play', index: 4 });

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

describe('useComputerTurn', () => {
  it("plays the computer's move after the delay, and says it's thinking until then", async () => {
    const makeMove = jest.fn(() => true);
    const { result } = await renderHook(() => useComputerTurn(afterYourMove(newMatch(computer('easy'))), makeMove, () => 0));
    expect(result.current).toBe(true);
    await act(() => jest.advanceTimersByTime(COMPUTER_DELAY_MS - 1));
    expect(makeMove).not.toHaveBeenCalled();
    await act(() => jest.advanceTimersByTime(1));
    expect(makeMove).toHaveBeenCalledWith(0); // Easy, dice at 0: the first empty square
  });

  it('never moves when you leave the screen first', async () => {
    const makeMove = jest.fn(() => true);
    const { unmount } = await renderHook(() => useComputerTurn(afterYourMove(newMatch(computer('easy'))), makeMove));
    await unmount();
    await act(() => jest.advanceTimersByTime(COMPUTER_DELAY_MS * 2));
    expect(makeMove).not.toHaveBeenCalled();
  });

  it('does nothing on your turn, or with a friend', async () => {
    const makeMove = jest.fn(() => true);
    const yours = await renderHook(() => useComputerTurn(newMatch(computer('hard')), makeMove));
    const friend = await renderHook(() => useComputerTurn(afterYourMove(newMatch(FRIEND)), makeMove));
    await act(() => jest.advanceTimersByTime(COMPUTER_DELAY_MS * 2));
    expect(yours.result.current).toBe(false);
    expect(friend.result.current).toBe(false);
    expect(makeMove).not.toHaveBeenCalled();
  });
});
