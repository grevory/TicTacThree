/**
 * A match is a run of games between the same two players, with a running win tally.
 * "Play again" starts a new game and keeps the tally; going Home starts a new match.
 *
 * Two kinds of match:
 * - friend: two people on one device. Player 1 is always X, so always moves first.
 * - computer: you against the computer. You're X in the first game, the computer in the second,
 *   and so on, so neither side always has the first move (which, played perfectly, wins).
 *
 * The tally belongs to people, not pieces: in a computer match the same person is X one game and
 * O the next.
 */
import type { Level } from './ai';
import { doomedSquare, headline, hint, squareLabel, squareName } from './display';
import { newGame, play, type Game, type Player } from './rules';

export type Mode = { readonly kind: 'friend' } | { readonly kind: 'computer'; readonly level: Level };

export const FRIEND: Mode = { kind: 'friend' };
export const computer = (level: Level): Mode => ({ kind: 'computer', level });

/** The two people in a match. With a friend: Player 1 and Player 2. Against the computer: you (p1) and it (p2). */
export type Person = 'p1' | 'p2';
export const PEOPLE: readonly Person[] = ['p1', 'p2'];

export type Scores = Readonly<Record<Person, number>>;

export interface Match {
  readonly mode: Mode;
  readonly game: Game;
  readonly scores: Scores;
  /** Games started before this one in the match: 0 for the first. Decides who is X. */
  readonly round: number;
}

export type MatchAction =
  | { type: 'play'; index: number }
  /** A new game, same players: the tally is kept. */
  | { type: 'rematch' }
  /** A new match: the tally goes back to 0-0. */
  | { type: 'reset' };

export const newMatch = (mode: Mode = FRIEND): Match => ({ mode, game: newGame(), scores: { p1: 0, p2: 0 }, round: 0 });

/** Who plays X this game: always Player 1 with a friend; alternating against the computer. */
const xPlayer = (match: Match): Person => (match.mode.kind === 'computer' && match.round % 2 === 1 ? 'p2' : 'p1');

/** The piece a person plays this game. */
export const pieceOf = (match: Match, person: Person): Player => (xPlayer(match) === person ? 'X' : 'O');

/** The person playing a piece this game. */
export const personOf = (match: Match, player: Player): Person =>
  (player === 'X') === (xPlayer(match) === 'p1') ? 'p1' : 'p2';

export const nameOf = (match: Match, person: Person): string =>
  match.mode.kind === 'computer'
    ? person === 'p1' ? 'You' : 'Computer'
    : person === 'p1' ? 'Player 1' : 'Player 2';

/** The line under the title against the computer, e.g. "vs Computer · Easy". None with a friend. */
export const modeLine = (mode: Mode): string | null =>
  mode.kind === 'computer' ? `vs Computer · ${mode.level === 'hard' ? 'Hard' : 'Easy'}` : null;

/** True while the computer should be making its move. */
export const isComputerTurn = (match: Match): boolean =>
  match.mode.kind === 'computer' && match.game.winner === null && personOf(match, match.game.current) === 'p2';

export const matchReducer = (match: Match, action: MatchAction): Match => {
  switch (action.type) {
    case 'play': {
      const game = play(match.game, action.index);
      if (!game) return match;
      if (!game.winner) return { ...match, game };
      const winner = personOf(match, game.winner);
      return { ...match, game, scores: { ...match.scores, [winner]: match.scores[winner] + 1 } };
    }
    case 'rematch':
      return { ...match, game: newGame(), round: match.round + 1 };
    case 'reset':
      return newMatch(match.mode);
  }
};

export const winsLabel = (wins: number): string => `${wins} ${wins === 1 ? 'win' : 'wins'}`;

/** The small line on a person's card: whose turn it is while playing, the tally once a game is won. */
export const playerStatus = (match: Match, person: Person): string => {
  if (match.game.winner) return winsLabel(match.scores[person]);
  if (personOf(match, match.game.current) !== person) return 'Waiting';
  return match.mode.kind === 'computer' && person === 'p2' ? 'Thinking' : 'Your turn';
};

/** Screen-reader name for a whole card, e.g. "Player 1, X, your turn" or "Computer, O, thinking". */
export const playerCardLabel = (match: Match, person: Person): string =>
  `${nameOf(match, person)}, ${pieceOf(match, person)}, ${playerStatus(match, person).toLowerCase()}`;

/** The big line above the board, in this match's words. */
export const matchHeadline = (match: Match): string => {
  const { game } = match;
  if (match.mode.kind === 'friend') return headline(game);
  if (game.winner) return personOf(match, game.winner) === 'p1' ? 'You win!' : 'Computer wins!';
  return isComputerTurn(match) ? "Computer's turn" : 'Your turn';
};

/** The line under the headline. While the computer moves, it describes the computer, not "you". */
export const matchHint = (match: Match): string => {
  const { game } = match;
  if (!isComputerTurn(match)) return hint(game);
  return doomedSquare(game) !== null ? `Its cracked ${game.current} pops off when it moves.` : 'The computer is thinking.';
};

/** A square's screen-reader name. While the computer moves, squares say so (they can't be tapped). */
export const matchSquareLabel = (match: Match, index: number): string => {
  const { game } = match;
  if (!isComputerTurn(match)) return squareLabel(game, index);
  const piece = game.board[index];
  if (!piece) return `${squareName(index)}, empty, computer's turn`;
  if (doomedSquare(game) === index) return `${squareName(index)}, ${piece}, leaves on the computer's next move`;
  return `${squareName(index)}, ${piece}`;
};

/**
 * Said before the status when the computer has just moved, e.g. "Computer played center.", so a
 * screen-reader user knows where it went without hunting for it. Null otherwise.
 */
export const computerMoveText = (match: Match): string | null => {
  const { moves } = match.game;
  if (match.mode.kind !== 'computer' || moves.length === 0) return null;
  const mover: Player = moves.length % 2 === 1 ? 'X' : 'O';
  if (personOf(match, mover) !== 'p2') return null;
  return `Computer played ${squareName(moves[moves.length - 1]).toLowerCase()}.`;
};
