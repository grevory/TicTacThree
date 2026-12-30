import { deriveState } from './rules';
import {
  computer,
  computerMoveText,
  FRIEND,
  isComputerTurn,
  matchHeadline,
  matchHint,
  matchReducer,
  matchSquareLabel,
  modeLine,
  nameOf,
  newMatch,
  personOf,
  pieceOf,
  playerCardLabel,
  playerStatus,
  winsLabel,
  type Match,
  type MatchAction,
  type Mode,
} from './match';
import { headline, hint, squareLabel } from './display';

const run = (...actions: MatchAction[]): Match => actions.reduce(matchReducer, newMatch());
const runIn = (mode: Mode, ...actions: MatchAction[]): Match => actions.reduce(matchReducer, newMatch(mode));
const moves = (...indexes: number[]): MatchAction[] => indexes.map((index) => ({ type: 'play', index }));

const X_WINS = moves(0, 3, 1, 4, 2);
const O_WINS = moves(0, 3, 1, 4, 8, 5);

describe('matchReducer', () => {
  it('starts 0-0 with a new game', () => {
    const match = newMatch();
    expect(match.scores).toEqual({ p1: 0, p2: 0 });
    expect(match.game.moves).toEqual([]);
  });

  it('plays moves into the game without scoring', () => {
    const match = run(...moves(4, 0));
    expect(match.game.moves).toEqual([4, 0]);
    expect(match.scores).toEqual({ p1: 0, p2: 0 });
  });

  it('returns the same match for a move that is not allowed', () => {
    const before = run(...moves(4));
    expect(matchReducer(before, { type: 'play', index: 4 })).toBe(before);
  });

  it('scores a win once', () => {
    const match = run(...X_WINS);
    expect(match.scores).toEqual({ p1: 1, p2: 0 });
    // Moves after the win are refused, so they can't score again.
    expect(matchReducer(match, { type: 'play', index: 5 })).toBe(match);
  });

  it('keeps the tally across rematches', () => {
    const match = run(...X_WINS, { type: 'rematch' }, ...O_WINS, { type: 'rematch' }, ...X_WINS);
    expect(match.scores).toEqual({ p1: 2, p2: 1 });
  });

  it('starts a fresh game on rematch', () => {
    const match = run(...X_WINS, { type: 'rematch' });
    expect(match.game.moves).toEqual([]);
    expect(match.game.current).toBe('X');
  });

  it('resets the tally on reset', () => {
    expect(run(...X_WINS, { type: 'rematch' }, ...moves(4), { type: 'reset' })).toEqual(newMatch());
  });

  it('keeps the mode on reset', () => {
    expect(runIn(computer('easy'), ...X_WINS, { type: 'reset' })).toEqual(newMatch(computer('easy')));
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
    expect(playerStatus(match, 'p1')).toBe('Waiting');
    expect(playerStatus(match, 'p2')).toBe('Your turn');
    expect(playerCardLabel(match, 'p2')).toBe('Player 2, O, your turn');
  });

  it('show the tally once a game is won', () => {
    const match = run(...X_WINS, { type: 'rematch' }, ...O_WINS, { type: 'rematch' }, ...X_WINS);
    expect(playerStatus(match, 'p1')).toBe('2 wins');
    expect(playerStatus(match, 'p2')).toBe('1 win');
    expect(playerCardLabel(match, 'p1')).toBe('Player 1, X, 2 wins');
  });
});

describe('a match with a friend', () => {
  it('is the default, and Player 1 is always X', () => {
    const match = run(...X_WINS, { type: 'rematch' });
    expect(match.mode).toEqual(FRIEND);
    expect(pieceOf(match, 'p1')).toBe('X');
    expect(nameOf(match, 'p1')).toBe('Player 1');
    expect(nameOf(match, 'p2')).toBe('Player 2');
    expect(isComputerTurn(run(...moves(4)))).toBe(false);
  });

  it('reads exactly as a single game does', () => {
    for (const match of [run(), run(...moves(0, 1, 2, 3, 4, 5)), run(...X_WINS)]) {
      expect(matchHeadline(match)).toBe(headline(match.game));
      expect(matchHint(match)).toBe(hint(match.game));
      match.game.board.forEach((_, i) => expect(matchSquareLabel(match, i)).toBe(squareLabel(match.game, i)));
    }
  });
});

describe('a match against the computer', () => {
  const vs = computer('easy');

  it('says which computer it is under the title (and nothing with a friend)', () => {
    expect(modeLine(computer('easy'))).toBe('vs Computer · Easy');
    expect(modeLine(computer('hard'))).toBe('vs Computer · Hard');
    expect(modeLine(FRIEND)).toBeNull();
  });

  it('names you and the computer', () => {
    expect(nameOf(newMatch(vs), 'p1')).toBe('You');
    expect(nameOf(newMatch(vs), 'p2')).toBe('Computer');
  });

  it('swaps who goes first each game', () => {
    const first = newMatch(vs);
    expect([pieceOf(first, 'p1'), pieceOf(first, 'p2')]).toEqual(['X', 'O']);
    const second = runIn(vs, { type: 'rematch' });
    expect([pieceOf(second, 'p1'), pieceOf(second, 'p2')]).toEqual(['O', 'X']);
    expect(personOf(second, 'X')).toBe('p2');
    expect(pieceOf(runIn(vs, { type: 'rematch' }, { type: 'rematch' }), 'p1')).toBe('X');
  });

  it("knows when it's the computer's move", () => {
    expect(isComputerTurn(newMatch(vs))).toBe(false); // you start game 1
    expect(isComputerTurn(runIn(vs, ...moves(4)))).toBe(true);
    expect(isComputerTurn(runIn(vs, { type: 'rematch' }))).toBe(true); // it starts game 2
    expect(isComputerTurn(runIn(vs, ...O_WINS))).toBe(false); // nobody moves once it's won
  });

  it('scores the person, whichever piece they had', () => {
    // Game 1: you are X and win. Game 2: the computer is X and wins.
    const match = runIn(vs, ...X_WINS, { type: 'rematch' }, ...X_WINS);
    expect(match.scores).toEqual({ p1: 1, p2: 1 });
    expect(playerStatus(match, 'p2')).toBe('1 win');
  });

  it('reads the cards as you and the computer', () => {
    expect(playerCardLabel(newMatch(vs), 'p1')).toBe('You, X, your turn');
    expect(playerCardLabel(newMatch(vs), 'p2')).toBe('Computer, O, waiting');
    const thinking = runIn(vs, ...moves(4));
    expect(playerCardLabel(thinking, 'p1')).toBe('You, X, waiting');
    expect(playerCardLabel(thinking, 'p2')).toBe('Computer, O, thinking');
    expect(playerCardLabel(runIn(vs, { type: 'rematch' }), 'p2')).toBe('Computer, X, thinking');
  });

  it('says whose turn it is, and who won', () => {
    expect(matchHeadline(newMatch(vs))).toBe('Your turn');
    expect(matchHeadline(runIn(vs, ...moves(4)))).toBe("Computer's turn");
    expect(matchHeadline(runIn(vs, ...X_WINS))).toBe('You win!');
    expect(matchHeadline(runIn(vs, ...O_WINS))).toBe('Computer wins!');
    expect(matchHeadline(runIn(vs, { type: 'rematch' }, ...X_WINS))).toBe('Computer wins!');
  });

  it('gives your hints on your turn, and describes the computer on its turn', () => {
    expect(matchHint(newMatch(vs))).toBe('Get three in a row to win.');
    expect(matchHint(runIn(vs, ...moves(4)))).toBe('The computer is thinking.');
    // The computer (O) has three pieces down, so its oldest is cracked.
    expect(matchHint(runIn(vs, ...moves(0, 1, 5, 3, 7, 4, 2)))).toBe('Its cracked O pops off when it moves.');
    expect(matchHint(runIn(vs, ...X_WINS))).toBe('Across the top in 5 moves.');
  });

  it("labels squares as untappable while the computer moves", () => {
    const thinking = runIn(vs, ...moves(0, 1, 5, 3, 7, 4, 2));
    expect(deriveState(thinking.game.moves).current).toBe('O');
    expect(matchSquareLabel(thinking, 6)).toBe("Bottom left, empty, computer's turn");
    expect(matchSquareLabel(thinking, 1)).toBe("Top middle, O, leaves on the computer's next move");
    expect(matchSquareLabel(thinking, 0)).toBe("Top left, empty, computer's turn"); // X's oldest popped off
    expect(matchSquareLabel(thinking, 5)).toBe('Middle right, X');
    // Your turn: the usual labels.
    expect(matchSquareLabel(newMatch(vs), 4)).toBe('Center, empty');
  });
});

describe('computerMoveText', () => {
  const vs = computer('easy');

  it("names the square the computer just played", () => {
    expect(computerMoveText(runIn(vs, ...moves(0, 4)))).toBe('Computer played center.');
    // Game 2: the computer is X and moves first.
    expect(computerMoveText(runIn(vs, { type: 'rematch' }, ...moves(8)))).toBe('Computer played bottom right.');
  });

  it('says nothing after your own move, at the start, or with a friend', () => {
    expect(computerMoveText(runIn(vs, ...moves(0)))).toBeNull();
    expect(computerMoveText(newMatch(vs))).toBeNull();
    expect(computerMoveText(run(...moves(0, 4)))).toBeNull();
  });
});
