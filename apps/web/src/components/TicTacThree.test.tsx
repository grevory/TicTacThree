import { render, screen, within } from '@testing-library/react';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import TicTacThree from './TicTacThree';
import { HOW_TO_PLAY_SEEN_KEY, SQUARE_NAMES, STRIKE_OPACITY } from '@tictacthree/core';

// A browser that has already seen How to play, so it doesn't open over the game (see HowToPlay.test).
beforeEach(() => {
  localStorage.clear();
  localStorage.setItem(HOW_TO_PLAY_SEEN_KEY, '2026-11-30T00:00:00.000Z');
});

/** The square at board index 0-8, found by its screen-reader name ("Top left, …"). */
const at = (index: number) => screen.getByRole('button', { name: new RegExp(`^${SQUARE_NAMES[index]},`) });

/** Matches any square's label. */
const ANY_SQUARE = new RegExp(`^(${SQUARE_NAMES.join('|')}),`);

let user: UserEvent;

const play = async (...indexes: number[]) => {
  for (const i of indexes) await user.click(at(i));
};

describe('TicTacThree', () => {
  beforeEach(() => {
    user = userEvent.setup();
    render(<TicTacThree />);
  });

  it('shows nine empty, playable squares in a labelled board', () => {
    const board = screen.getByRole('group', { name: 'Board' });
    const squares = screen.getAllByRole('button', { name: /, empty$/ });
    expect(squares).toHaveLength(9);
    squares.forEach((s) => {
      expect(board).toContainElement(s);
      expect(s).toHaveAttribute('aria-disabled', 'false');
    });
  });

  it('announces whose turn it is, with the hint, in a polite live region', async () => {
    const status = screen.getByRole('status');
    expect(status).toHaveAttribute('aria-live', 'polite');
    expect(status).toHaveTextContent("X's turn");
    expect(status).toHaveTextContent('Get three in a row to win.');
    await play(4);
    expect(status).toHaveTextContent("O's turn");
  });

  it('labels a filled square with its piece and marks it disabled', async () => {
    await play(0);
    const filled = screen.getByRole('button', { name: 'Top left, X' });
    expect(filled).toHaveAttribute('aria-disabled', 'true');
    await user.click(filled);
    expect(screen.getByRole('status')).toHaveTextContent("O's turn");
  });

  it("flags only the current player's oldest piece, once they have three", async () => {
    await play(0, 3, 1, 4, 5, 8);
    expect(at(0)).toHaveAccessibleName('Top left, X, leaves on your next move');
    expect(at(3)).toHaveAccessibleName('Middle left, O');
    expect(screen.getByRole('status')).toHaveTextContent('Place a piece and your cracked X pops off.');
  });

  it('removes the oldest piece when a 4th is placed', async () => {
    await play(0, 3, 1, 4, 5, 8, 6);
    expect(at(0)).toHaveAccessibleName('Top left, empty');
    expect(at(6)).toHaveAccessibleName('Bottom left, X');
    expect(at(3)).toHaveAccessibleName('Middle left, O, leaves on your next move');
  });

  it('announces the winner, disables every square and focuses Play again', async () => {
    await play(0, 3, 1, 4, 2);
    expect(screen.getByRole('status')).toHaveTextContent('X wins!');
    expect(screen.getByRole('status')).toHaveTextContent('Across the top in 5 moves.');
    screen
      .getAllByRole('button', { name: ANY_SQUARE })
      .forEach((s) => expect(s).toHaveAttribute('aria-disabled', 'true'));
    expect(screen.getByRole('button', { name: /Play again/ })).toHaveFocus();
    expect(screen.queryByRole('button', { name: 'New game' })).not.toBeInTheDocument();
  });

  it('starts over from Play again', async () => {
    await play(0, 3, 1, 4, 2);
    await user.click(screen.getByRole('button', { name: /Play again/ }));
    expect(screen.getAllByRole('button', { name: /, empty$/ })).toHaveLength(9);
    expect(screen.getByRole('status')).toHaveTextContent("X's turn");
  });

  it('can be played from the keyboard alone', async () => {
    await user.tab(); // How to play
    await user.tab(); // first square
    expect(at(0)).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(at(0)).toHaveAccessibleName('Top left, X');

    await user.tab();
    expect(at(1)).toHaveFocus();
    await user.keyboard(' ');
    expect(at(1)).toHaveAccessibleName('Top middle, O');
  });

  it('starts over from New game mid-game', async () => {
    await play(0, 4);
    await user.click(screen.getByRole('button', { name: 'New game' }));
    expect(screen.getAllByRole('button', { name: /, empty$/ })).toHaveLength(9);
  });
});

describe('TicTacThree pieces', () => {
  beforeEach(() => {
    user = userEvent.setup();
    render(<TicTacThree />);
  });

  it('draws the design piece in each filled square, cracked only on the doomed one', async () => {
    await play(0, 3, 1, 4, 5, 8);
    expect(at(0).querySelector('svg[data-piece="X"] [data-part="crack"]')).toBeInTheDocument();
    expect(at(3).querySelector('svg[data-piece="O"]')).toBeInTheDocument();
    expect(at(3).querySelector('[data-part="crack"]')).toBeNull();
    expect(at(2).querySelector('svg')).toBeNull();
    // No text glyph: the label alone tells screen readers what's there.
    expect(at(0)).not.toHaveTextContent('X');
  });
});

describe('TicTacThree design', () => {
  beforeEach(() => {
    user = userEvent.setup();
    render(<TicTacThree />);
  });

  it('opens How to play from a named ? button in the header', async () => {
    const help = screen.getByRole('button', { name: 'How to play' });
    expect(help).toContainHTML('svg');
    expect(help).not.toHaveTextContent(/\S/); // icon only: the name comes from aria-label
  });

  it('draws squares as lipped tiles on the tray', () => {
    expect(screen.getByRole('group', { name: 'Board' })).toHaveClass('bg-ttt-tray', 'shadow-lip-tray');
    expect(at(0)).toHaveClass('bg-ttt-tile', 'shadow-lip-tile');
  });

  it("tints the winning line in the winner's colour and dims nothing else", async () => {
    await play(0, 3, 1, 4, 2); // X across the top
    [0, 1, 2].forEach((i) => expect(at(i)).toHaveClass('bg-ttt-x-win'));
    [3, 4].forEach((i) => {
      expect(at(i)).toHaveClass('bg-ttt-tile');
      expect(at(i).className).not.toMatch(/opacity-/);
    });
  });

  it("uses O's tint when O wins", async () => {
    await play(0, 3, 1, 4, 8, 5);
    [3, 4, 5].forEach((i) => expect(at(i)).toHaveClass('bg-ttt-o-win'));
  });

  it('uses the chunky buttons: purple New game, then gold Play again', async () => {
    expect(screen.getByRole('button', { name: 'New game' })).toHaveClass('bg-ttt-button', 'shadow-lip-button');
    await play(0, 3, 1, 4, 2);
    expect(screen.getByRole('button', { name: 'Play again' })).toHaveClass('bg-ttt-go', 'shadow-lip-go');
  });
});

describe('TicTacThree player cards and win moment', () => {
  beforeEach(() => {
    user = userEvent.setup();
    render(<TicTacThree />);
  });

  it('reads each player card as one phrase, and raises the card whose turn it is', async () => {
    expect(screen.getByText('Player 1, X, your turn')).toHaveClass('sr-only');
    expect(screen.getByText('Player 2, O, waiting')).toBeInTheDocument();
    expect(screen.getByTestId('player-card-p1')).toHaveClass('-translate-y-1', 'bg-ttt-card-active');
    await play(4);
    expect(screen.getByText('Player 2, O, your turn')).toBeInTheDocument();
    expect(screen.getByTestId('player-card-p2')).toHaveClass('-translate-y-1');
    expect(screen.getByTestId('player-card-p1')).toHaveClass('bg-ttt-card-idle');
  });

  it('shows the headline in the design style, with a readable hint', () => {
    const status = screen.getByRole('status');
    expect(within(status).getByRole('heading', { level: 2, name: "X's turn" })).toHaveClass('text-ttt-on-ground');
    expect(within(status).getByText('Get three in a row to win.')).toHaveClass('text-ttt-on-ground-soft');
  });

  it('turns the headline gold and pulses it (unless Reduce Motion is on) once someone wins', async () => {
    await play(0, 3, 1, 4, 2);
    const heading = screen.getByRole('heading', { level: 2, name: 'X wins!' });
    expect(heading).toHaveClass('text-ttt-go', 'motion-safe:animate-pulse-win');
  });

  it('crowns the winner and keeps the tally across Play again', async () => {
    await play(0, 3, 1, 4, 2);
    expect(screen.getByText('Player 1, X, 1 win')).toBeInTheDocument();
    expect(within(screen.getByTestId('player-card-p1')).getByTestId('crown')).toHaveAttribute('aria-hidden', 'true');

    await user.click(screen.getByRole('button', { name: 'Play again' }));
    expect(screen.queryByTestId('crown')).not.toBeInTheDocument();
    await play(4, 0, 2, 8, 6); // X wins again, corner to corner
    expect(screen.getByText('Player 1, X, 2 wins')).toBeInTheDocument();
  });

  it('draws the see-through gold strike and confetti only once someone wins, hidden from screen readers', async () => {
    expect(screen.queryByTestId('strike')).not.toBeInTheDocument();
    expect(screen.queryByTestId('confetti')).not.toBeInTheDocument();
    await play(0, 3, 1, 4, 2);
    const strike = screen.getByTestId('strike');
    expect(strike).toHaveAttribute('aria-hidden', 'true');
    expect(strike.style.opacity).toBe(String(STRIKE_OPACITY));
    expect(screen.getByTestId('confetti')).toHaveAttribute('aria-hidden', 'true');
  });
});
