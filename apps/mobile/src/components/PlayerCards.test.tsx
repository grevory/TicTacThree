import { render, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';
import { colors, matchReducer, newMatch, type Match, type MatchAction } from '@tictacthree/core';
import { PlayerCards } from './PlayerCards';

const run = (...actions: MatchAction[]): Match => actions.reduce(matchReducer, newMatch());
const moves = (...squares: number[]): MatchAction[] => squares.map((index) => ({ type: 'play', index }));
const X_WINS = moves(0, 3, 1, 4, 2);
const O_WINS = moves(0, 3, 1, 4, 8, 5);

// In a match with a friend, Player 1 (p1) is always X.
const card = (player: 'X' | 'O') => screen.getByTestId(`player-card-${player === 'X' ? 'p1' : 'p2'}`);
const raise = (player: 'X' | 'O') => StyleSheet.flatten(card(player).props.style).transform;
const surfaceColour = (player: 'X' | 'O') =>
  StyleSheet.flatten(
    screen.getAllByTestId('lip-surface', { includeHiddenElements: true })[player === 'X' ? 0 : 1].props.style
  ).backgroundColor;

describe('PlayerCards', () => {
  it('reads each card as one element: name, piece and status', async () => {
    await render(<PlayerCards match={newMatch()} />);
    expect(card('X')).toHaveAccessibleName('Player 1, X, your turn');
    expect(card('O')).toHaveAccessibleName('Player 2, O, waiting');
    expect(card('X').props.accessible).toBe(true);
  });

  it("raises the card whose turn it is, in white, and sinks the other in purple", async () => {
    await render(<PlayerCards match={run(...moves(4))} />);
    expect(raise('O')).toEqual([{ translateY: -4 }]);
    expect(raise('X')).toEqual([{ translateY: 0 }]);
    expect(surfaceColour('O')).toBe(colors.cardActive);
    expect(surfaceColour('X')).toBe(colors.cardIdle);
  });

  it('shows the tally and crowns the winner once a game is won', async () => {
    await render(<PlayerCards match={run(...X_WINS, { type: 'rematch' }, ...O_WINS, { type: 'rematch' }, ...X_WINS)} />);
    expect(card('X')).toHaveAccessibleName('Player 1, X, 2 wins');
    expect(card('O')).toHaveAccessibleName('Player 2, O, 1 win');
    expect(screen.getAllByTestId('crown', { includeHiddenElements: true })).toHaveLength(1);
    expect(raise('X')).toEqual([{ translateY: -4 }]);
  });

  it('has no crown while playing', async () => {
    await render(<PlayerCards match={run(...moves(4, 0))} />);
    expect(screen.queryAllByTestId('crown', { includeHiddenElements: true })).toHaveLength(0);
  });
});
