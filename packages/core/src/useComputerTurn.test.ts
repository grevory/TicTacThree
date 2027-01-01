// @vitest-environment jsdom
import { act, renderHook } from '@testing-library/react';
import { computer, FRIEND, matchReducer, newMatch, type Match } from './match';
import { COMPUTER_DELAY_MS, useComputerTurn } from './useComputerTurn';

/** A match where you (X) have just played the centre, so it's the computer's move. */
const afterYourMove = (match: Match) => matchReducer(match, { type: 'play', index: 4 });

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe('useComputerTurn', () => {
  it("plays the computer's move after the delay, and says it's thinking until then", () => {
    const makeMove = vi.fn(() => true);
    const { result } = renderHook(() => useComputerTurn(afterYourMove(newMatch(computer('easy'))), makeMove, () => 0));
    expect(result.current).toBe(true);
    act(() => vi.advanceTimersByTime(COMPUTER_DELAY_MS - 1));
    expect(makeMove).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(1));
    expect(makeMove).toHaveBeenCalledWith(0); // Easy, dice at 0: the first empty square
  });

  it('never moves when the screen goes away first', () => {
    const makeMove = vi.fn(() => true);
    const { unmount } = renderHook(() => useComputerTurn(afterYourMove(newMatch(computer('easy'))), makeMove));
    unmount();
    act(() => vi.advanceTimersByTime(COMPUTER_DELAY_MS * 2));
    expect(makeMove).not.toHaveBeenCalled();
  });

  it('does nothing on your turn, or with a friend', () => {
    const makeMove = vi.fn(() => true);
    const yours = renderHook(() => useComputerTurn(newMatch(computer('hard')), makeMove));
    const friend = renderHook(() => useComputerTurn(afterYourMove(newMatch(FRIEND)), makeMove));
    act(() => vi.advanceTimersByTime(COMPUTER_DELAY_MS * 2));
    expect(yours.result.current).toBe(false);
    expect(friend.result.current).toBe(false);
    expect(makeMove).not.toHaveBeenCalled();
  });
});
