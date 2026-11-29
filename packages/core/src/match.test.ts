import { matchReducer, newMatch, playerCardLabel, playerStatus, winsLabel, type Match, type MatchAction } from './match';

const run = (...actions: MatchAction[]): Match => actions.reduce(matchReducer, newMatch());
const moves = (...indexes: number[]): MatchAction[] => indexes.map((index) => ({ type: 'play', index }));

const X_WINS = moves(0, 3, 1, 4, 2);
const O_WINS = moves(0, 3, 1, 4, 8, 5);

describe('matchReducer', () => {
  it('starts 0-0 with a new game', () => {
    const match = newMatch();
    expect(match.scores).toEqual({ X: 0, O: 0 });
    expect(match.game.moves).toEqual([]);
  });

  it('plays moves into the game without scoring', () => {
    const match = run(...moves(4, 0));
    expect(match.game.moves).toEqual([4, 0]);
    expect(match.scores).toEqual({ X: 0, O: 0 });
  });

  it('returns the same match for a move that is not allowed', () => {
    const before = run(...moves(4));
    expect(matchReducer(before, { type: 'play', index: 4 })).toBe(before);
  });

  it('scores a win once', () => {
    const match = run(...X_WINS);
    expect(match.scores).toEqual({ X: 1, O: 0 });
    // Moves after the win are refused, so they can't score again.
    expect(matchReducer(match, { type: 'play', index: 5 })).toBe(match);
  });

  it('keeps the tally across rematches', () => {
    const match = run(...X_WINS, { type: 'rematch' }, ...O_WINS, { type: 'rematch' }, ...X_WINS);
    expect(match.scores).toEqual({ X: 2, O: 1 });
  });

  it('starts a fresh game on rematch', () => {
    const match = run(...X_WINS, { type: 'rematch' });
    expect(match.game.moves).toEqual([]);
    expect(match.game.current).toBe('X');
  });

  it('resets the tally on reset', () => {
    expect(run(...X_WINS, { type: 'rematch' }, ...moves(4), { type: 'reset' })).toEqual(newMatch());
  });
});

describe('winsLabel', () => {
  it.each([
    [0, '0 wins'],
    [1, '1 win'],
    [3, '3 wins'],
  ])('%i → "%s"', (n, text) => expect(winsLabel(n)).toBe(text));
});

describe('player cards', () => {
  it('say whose turn it is while playing', () => {
    const match = run(...moves(4));
    expect(playerStatus(match, 'X')).toBe('Waiting');
    expect(playerStatus(match, 'O')).toBe('Your turn');
    expect(playerCardLabel(match, 'O')).toBe('Player 2, O, your turn');
  });

  it('show the tally once a game is won', () => {
    const match = run(...X_WINS, { type: 'rematch' }, ...O_WINS, { type: 'rematch' }, ...X_WINS);
    expect(playerStatus(match, 'X')).toBe('2 wins');
    expect(playerStatus(match, 'O')).toBe('1 win');
    expect(playerCardLabel(match, 'X')).toBe('Player 1, X, 2 wins');
  });
});
