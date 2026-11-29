// fireEvent from RTL, not user-event: user-event 13 resolves a newer @testing-library/dom than RTL 13
// configures, so its clicks aren't wrapped in act() and React state never flushes. Revisit in M2.2.
import { fireEvent, render, screen } from '@testing-library/react';
import TicTacThree from './TicTacThree';
import { SQUARE_NAMES } from '../core/display';

/** The square at board index 0-8, found by its screen-reader name ("Top left, …"). */
const at = (index: number) => screen.getByRole('button', { name: new RegExp(`^${SQUARE_NAMES[index]},`) });

/** Matches any square's label. */
const ANY_SQUARE = new RegExp(`^(${SQUARE_NAMES.join('|')}),`);

const play = (...indexes: number[]) => indexes.forEach((i) => fireEvent.click(at(i)));

describe('TicTacThree', () => {
  beforeEach(() => render(<TicTacThree />));

  it('shows nine empty, playable squares in a labelled board', () => {
    const board = screen.getByRole('group', { name: 'Board' });
    const squares = screen.getAllByRole('button', { name: /, empty$/ });
    expect(squares).toHaveLength(9);
    squares.forEach((s) => {
      expect(board).toContainElement(s);
      expect(s).toHaveAttribute('aria-disabled', 'false');
    });
  });

  it('announces whose turn it is, with the hint, in a polite live region', () => {
    const status = screen.getByRole('status');
    expect(status).toHaveAttribute('aria-live', 'polite');
    expect(status).toHaveTextContent("X's turn");
    expect(status).toHaveTextContent('Get three in a row to win.');
    play(4);
    expect(status).toHaveTextContent("O's turn");
  });

  it('labels a filled square with its piece and marks it disabled', () => {
    play(0);
    const filled = screen.getByRole('button', { name: 'Top left, X' });
    expect(filled).toHaveAttribute('aria-disabled', 'true');
    fireEvent.click(filled);
    expect(screen.getByRole('status')).toHaveTextContent("O's turn");
  });

  it("flags only the current player's oldest piece, once they have three", () => {
    play(0, 3, 1, 4, 5, 8);
    expect(at(0)).toHaveAccessibleName('Top left, X, leaves on your next move');
    expect(at(3)).toHaveAccessibleName('Middle left, O');
    expect(screen.getByRole('status')).toHaveTextContent('Place a piece and your cracked X pops off.');
  });

  it('removes the oldest piece when a 4th is placed', () => {
    play(0, 3, 1, 4, 5, 8, 6);
    expect(at(0)).toHaveAccessibleName('Top left, empty');
    expect(at(6)).toHaveAccessibleName('Bottom left, X');
    expect(at(3)).toHaveAccessibleName('Middle left, O, leaves on your next move');
  });

  it('announces the winner, disables every square and focuses Play again', () => {
    play(0, 3, 1, 4, 2);
    expect(screen.getByRole('status')).toHaveTextContent('X wins!');
    expect(screen.getByRole('status')).toHaveTextContent('Across the top in 5 moves.');
    screen
      .getAllByRole('button', { name: ANY_SQUARE })
      .forEach((s) => expect(s).toHaveAttribute('aria-disabled', 'true'));
    expect(screen.getByRole('button', { name: /Play again/ })).toHaveFocus();
    expect(screen.queryByRole('button', { name: 'New game' })).not.toBeInTheDocument();
  });

  it('starts over from Play again', () => {
    play(0, 3, 1, 4, 2);
    fireEvent.click(screen.getByRole('button', { name: /Play again/ }));
    expect(screen.getAllByRole('button', { name: /, empty$/ })).toHaveLength(9);
    expect(screen.getByRole('status')).toHaveTextContent("X's turn");
  });

  it('starts over from New game mid-game', () => {
    play(0, 4);
    fireEvent.click(screen.getByRole('button', { name: 'New game' }));
    expect(screen.getAllByRole('button', { name: /, empty$/ })).toHaveLength(9);
  });
});

describe('TicTacThree pieces', () => {
  beforeEach(() => render(<TicTacThree />));

  it('draws the design piece in each filled square, cracked only on the doomed one', () => {
    play(0, 3, 1, 4, 5, 8);
    expect(at(0).querySelector('svg[data-piece="X"] [data-part="crack"]')).toBeInTheDocument();
    expect(at(3).querySelector('svg[data-piece="O"]')).toBeInTheDocument();
    expect(at(3).querySelector('[data-part="crack"]')).toBeNull();
    expect(at(2).querySelector('svg')).toBeNull();
    // No text glyph: the label alone tells screen readers what's there.
    expect(at(0)).not.toHaveTextContent('X');
  });
});
