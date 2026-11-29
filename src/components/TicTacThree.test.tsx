// fireEvent from RTL, not user-event: user-event 13 resolves a newer @testing-library/dom than RTL 13
// configures, so its clicks aren't wrapped in act() and React state never flushes. Revisit in M2.2.
import { fireEvent, render, screen } from '@testing-library/react';
import TicTacThree from './TicTacThree';

const square = (row: number, col: number) =>
  screen.getByRole('button', { name: new RegExp(`^Row ${row}, column ${col},`) });

/** Squares in board order, 0-8, as [row, column] (1-based). */
const at = (index: number) => square(Math.floor(index / 3) + 1, (index % 3) + 1);

const play = (...indexes: number[]) => indexes.forEach((i) => fireEvent.click(at(i)));

describe('TicTacThree', () => {
  beforeEach(() => render(<TicTacThree />));

  it('shows nine empty, playable squares in a labelled board', () => {
    const board = screen.getByRole('group', { name: 'Board' });
    const squares = screen.getAllByRole('button', { name: /^Row \d, column \d, empty$/ });
    expect(squares).toHaveLength(9);
    squares.forEach((s) => {
      expect(board).toContainElement(s);
      expect(s).toHaveAttribute('aria-disabled', 'false');
    });
  });

  it("announces whose turn it is in a polite live region", () => {
    const status = screen.getByRole('status');
    expect(status).toHaveAttribute('aria-live', 'polite');
    expect(status).toHaveTextContent("Player X's turn");
    play(4);
    expect(status).toHaveTextContent("Player O's turn");
  });

  it('labels a filled square with its piece and marks it disabled', () => {
    play(0);
    const filled = screen.getByRole('button', { name: 'Row 1, column 1, X' });
    expect(filled).toHaveAttribute('aria-disabled', 'true');
    fireEvent.click(filled);
    expect(screen.getByRole('status')).toHaveTextContent("Player O's turn");
  });

  it("flags each player's oldest piece once they have three", () => {
    play(0, 3, 1, 4, 5, 8);
    expect(screen.getByRole('button', { name: 'Row 1, column 1, X, oldest' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Row 2, column 1, O, oldest' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Row 1, column 2, X' })).toBeInTheDocument();
  });

  it('removes the oldest piece when a 4th is placed', () => {
    play(0, 3, 1, 4, 5, 8, 6);
    expect(at(0)).toHaveAccessibleName('Row 1, column 1, empty');
    expect(at(6)).toHaveAccessibleName('Row 3, column 1, X');
  });

  it('announces the winner, disables every square and focuses Play again', () => {
    play(0, 3, 1, 4, 2);
    expect(screen.getByRole('status')).toHaveTextContent('Player X wins!');
    screen
      .getAllByRole('button', { name: /^Row \d, column \d,/ })
      .forEach((s) => expect(s).toHaveAttribute('aria-disabled', 'true'));
    expect(screen.getByRole('button', { name: /Play again/ })).toHaveFocus();
    expect(screen.queryByRole('button', { name: 'New game' })).not.toBeInTheDocument();
  });

  it('starts over from Play again', () => {
    play(0, 3, 1, 4, 2);
    fireEvent.click(screen.getByRole('button', { name: /Play again/ }));
    expect(screen.getAllByRole('button', { name: /, empty$/ })).toHaveLength(9);
    expect(screen.getByRole('status')).toHaveTextContent("Player X's turn");
  });

  it('starts over from New game mid-game', () => {
    play(0, 4);
    fireEvent.click(screen.getByRole('button', { name: 'New game' }));
    expect(screen.getAllByRole('button', { name: /, empty$/ })).toHaveLength(9);
  });
});
