/**
 * Tic Tac Three rules as pure functions. No React, no DOM, no React Native, so the web app,
 * the Expo app and (later) an online game server can all share them.
 *
 * A game is just its list of moves: square indexes 0-8, X first, then alternating.
 * Everything else (board, whose turn, winner) is derived from that list.
 *
 * There is no draw: each player has at most 3 pieces, so the board never fills and an unfinished
 * game always has a legal move (proved by the exhaustive search in rules.test.ts).
 */

export type Player = 'X' | 'O';
export type Square = Player | null;
export type Board = readonly Square[];

/** Pieces a player may have on the board at once. Placing one more removes their oldest. */
export const MAX_PIECES = 3;

/** Squares 0-8, left to right, top to bottom. */
export const SQUARES = [0, 1, 2, 3, 4, 5, 6, 7, 8] as const;

export const LINES: readonly (readonly [number, number, number])[] = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
  [0, 3, 6], [1, 4, 7], [2, 5, 8], // columns
  [0, 4, 8], [2, 4, 6], // diagonals
];

export interface Game {
  readonly moves: readonly number[];
  readonly board: Board;
  /** Each player's squares on the board, oldest first. */
  readonly pieces: Readonly<Record<Player, readonly number[]>>;
  /** Whose turn it is while playing; the winner once the game is won. */
  readonly current: Player;
  readonly winner: Player | null;
  readonly line: readonly number[] | null;
}

export const other = (player: Player): Player => (player === 'X' ? 'O' : 'X');

/** The three squares of the first completed line, or null. */
export const findWinningLine = (board: Board): readonly number[] | null =>
  LINES.find(([a, b, c]) => board[a] !== null && board[a] === board[b] && board[a] === board[c]) ?? null;

export const newGame = (): Game => ({
  moves: [],
  board: Array<Square>(9).fill(null),
  pieces: { X: [], O: [] },
  current: 'X',
  winner: null,
  line: null,
});

/** True if the player whose turn it is may place a piece on `index`. */
export const canPlay = (game: Game, index: number): boolean =>
  game.winner === null && Number.isInteger(index) && index >= 0 && index < 9 && game.board[index] === null;

/** The game after the current player places on `index`, or null if that move isn't allowed. */
export const play = (game: Game, index: number): Game | null => {
  if (!canPlay(game, index)) return null;

  const player = game.current;
  const board = [...game.board];
  let mine = [...game.pieces[player], index];

  if (mine.length > MAX_PIECES) {
    board[mine[0]] = null;
    mine = mine.slice(1);
  }
  board[index] = player;

  const line = findWinningLine(board);
  return {
    moves: [...game.moves, index],
    board,
    pieces: { ...game.pieces, [player]: mine },
    current: line ? player : other(player),
    winner: line ? player : null,
    line,
  };
};

/** Replays a move list. Throws if any move is not allowed, so untrusted lists (e.g. from a server) fail loudly. */
export const deriveState = (moves: readonly number[]): Game =>
  moves.reduce((game, index, n) => {
    const next = play(game, index);
    if (!next) throw new RangeError(`Move ${n + 1} (square ${index}) is not allowed`);
    return next;
  }, newGame());

/** The move list with `index` appended, or null if that move isn't allowed. */
export const applyMove = (moves: readonly number[], index: number): number[] | null => {
  const next = play(deriveState(moves), index);
  return next ? [...next.moves] : null;
};
