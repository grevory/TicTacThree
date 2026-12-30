import { act, fireEvent, render, screen } from '@testing-library/react';
import { computer, COMPUTER_DELAY_MS, HOW_TO_PLAY_SEEN_KEY, SQUARE_NAMES, type Level } from '@tictacthree/core';
import TicTacThree from './TicTacThree';

/** The computer's dice: always the first of its options, so its moves are predictable. */
const first = () => 0;

const open = (level: Level = 'easy', onHome?: () => void) =>
  render(<TicTacThree mode={computer(level)} random={first} onHome={onHome} />);

const square = (index: number) => screen.getByRole('button', { name: new RegExp(`^${SQUARE_NAMES[index]},`) });
const tap = (index: number) => fireEvent.click(square(index));
const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms));
const pieces = (piece: 'X' | 'O') => screen.queryAllByRole('button', { name: new RegExp(`, ${piece}(,|$)`) }).length;

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem(HOW_TO_PLAY_SEEN_KEY, '2026-11-30T00:00:00.000Z');
  vi.useFakeTimers();
});
afterEach(() => vi.useRealTimers());

describe('playing the computer on the web', () => {
  it('starts with you, as X, against the computer, and says which level', () => {
    open();
    expect(screen.getByText('vs Computer · Easy')).toBeVisible();
    expect(screen.getByText('You, X, your turn')).toBeInTheDocument();
    expect(screen.getByText('Computer, O, waiting')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Your turn' })).toBeVisible();
  });

  it('thinks for a moment after your move, with the board locked, then plays', () => {
    open();
    tap(4);
    expect(screen.getByRole('heading', { level: 2, name: "Computer's turn" })).toBeVisible();
    expect(screen.getByText('Computer, O, thinking')).toBeInTheDocument();
    expect(square(0)).toHaveAccessibleName("Top left, empty, computer's turn");
    expect(square(0)).toHaveAttribute('aria-disabled', 'true');

    wait(COMPUTER_DELAY_MS - 1);
    expect(pieces('O')).toBe(0);
    wait(1);
    expect(pieces('O')).toBe(1);
    expect(screen.getByRole('heading', { level: 2, name: 'Your turn' })).toBeVisible();
    expect(square(1)).toHaveAttribute('aria-disabled', 'false');
  });

  it('ignores clicks while it thinks', () => {
    open();
    tap(4);
    tap(0);
    tap(8);
    expect(pieces('X')).toBe(1);
    expect(pieces('O')).toBe(0);
  });

  it('tells screen readers where it played, in the status', () => {
    open();
    tap(4);
    wait(COMPUTER_DELAY_MS);
    // Easy, with the dice at 0, takes the first empty square.
    expect(screen.getByRole('status')).toHaveTextContent(
      'Computer played top left.Your turnTwo more pieces, then your oldest starts popping off.'
    );
  });

  it('drops a move it was thinking about on New game, then opens game 2 itself', () => {
    open();
    tap(4);
    fireEvent.click(screen.getByRole('button', { name: 'New game' }));
    expect(screen.getByText('Computer, X, thinking')).toBeInTheDocument();
    expect(pieces('X') + pieces('O')).toBe(0);
    wait(COMPUTER_DELAY_MS);
    expect(pieces('X')).toBe(1);
    expect(pieces('O')).toBe(0);
    expect(screen.getByText('You, O, your turn')).toBeInTheDocument();
  });

  it('shows a Home button only when there is a Home to go to', () => {
    const onHome = vi.fn();
    const { unmount } = open('easy', onHome);
    fireEvent.click(screen.getByRole('button', { name: 'Home' }));
    expect(onHome).toHaveBeenCalledTimes(1);
    unmount();
    open();
    expect(screen.queryByRole('button', { name: 'Home' })).toBeNull();
  });

  it('on Hard, blocks the line you are about to finish', () => {
    open('hard');
    wait(1); // the solved table is built as the game opens
    tap(0);
    wait(COMPUTER_DELAY_MS);
    // Whatever Hard answered, take another square on the top row if it's free, else the left column.
    const empty = (i: number) => square(i).getAttribute('aria-label')!.endsWith('empty');
    const [second, threat] = empty(1) && empty(2) ? [1, 2] : [3, 6];
    tap(second);
    wait(COMPUTER_DELAY_MS);
    expect(square(threat)).toHaveAccessibleName(`${SQUARE_NAMES[threat]}, O`);
  });
});
