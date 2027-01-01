/**
 * The computer opponent.
 *
 * Tic Tac Three is small enough to solve outright: there are 66,682 positions, and a position is
 * just each side's pieces in age order plus whose turn it is (X and O play by the same rules, so
 * only "the player to move" and "the other player" matter). `solve()` works out, for every
 * position, whether the player to move can force a win, will lose against best play, or can keep
 * the game going forever, and how many moves that takes.
 *
 * - Easy takes a win it can see, otherwise plays any empty square.
 * - Hard plays perfectly: it wins as fast as it can, holds out as long as it can when it's losing,
 *   and in a position that never has to end it never steps into one it would lose.
 */
import { LINES, MAX_PIECES, type Game } from './rules';

export type Level = 'easy' | 'hard';

/** What the player to move gets with best play from both sides. */
export type Outcome = 'win' | 'loss' | 'endless';

export interface Evaluation {
  readonly outcome: Outcome;
  /** Moves (by both players) until the game ends with best play: 1 = a win this move. 0 when endless. */
  readonly moves: number;
}

/** A source of numbers in [0, 1), like Math.random. Injected so tests can pin the computer's choices. */
export type Random = () => number;

type Pieces = readonly number[];

const LINE_MASKS = LINES.map((line) => line.reduce((mask, i) => mask | (1 << i), 0));

const isWin = (pieces: Pieces): boolean => {
  if (pieces.length < 3) return false;
  const mask = pieces.reduce((m, i) => m | (1 << i), 0);
  return LINE_MASKS.some((line) => (mask & line) === line);
};

/** A player's pieces after placing on `square`: their oldest goes once they have three. */
const place = (pieces: Pieces, square: number): Pieces =>
  pieces.length < MAX_PIECES ? [...pieces, square] : [...pieces.slice(1), square];

/** Each side's squares in age order, packed into one number: 3 digits for the mover, 3 for the other. */
const encode = (pieces: Pieces) => pieces.reduce((code, square) => code * 10 + square + 1, 0);
const keyOf = (mine: Pieces, theirs: Pieces) => encode(mine) * 1000 + encode(theirs);

/** Squares the player to move may place on. Their own oldest piece still blocks its square. */
const emptySquares = (mine: Pieces, theirs: Pieces): number[] => {
  const taken = new Set([...mine, ...theirs]);
  return [0, 1, 2, 3, 4, 5, 6, 7, 8].filter((square) => !taken.has(square));
};

interface Position {
  readonly mine: Pieces;
  readonly theirs: Pieces;
  /** True if the player to move has a winning move. */
  readonly canWin: boolean;
  /** Positions after each move that doesn't win on the spot (the other player then moves). */
  readonly next: readonly number[];
}

let table: ReadonlyMap<number, Evaluation> | null = null;

/**
 * Every position reachable from the start, with its outcome for the player to move. Built once on
 * first use (a moment on a phone) and kept. Retrograde analysis: positions with a winning move are
 * wins; a position is a loss once every move from it hands the other player a win; anything left
 * when nothing more can be decided is endless.
 */
export const solve = (): ReadonlyMap<number, Evaluation> => {
  if (table) return table;

  const positions = new Map<number, Position>();
  const start = keyOf([], []);
  const queue: [Pieces, Pieces][] = [[[], []]];
  positions.set(start, { mine: [], theirs: [], canWin: false, next: [] });

  for (let i = 0; i < queue.length; i++) {
    const [mine, theirs] = queue[i];
    let canWin = false;
    const next: number[] = [];
    for (const square of emptySquares(mine, theirs)) {
      const placed = place(mine, square);
      if (isWin(placed)) {
        canWin = true;
        continue;
      }
      const key = keyOf(theirs, placed);
      next.push(key);
      if (!positions.has(key)) {
        positions.set(key, { mine: theirs, theirs: placed, canWin: false, next: [] });
        queue.push([theirs, placed]);
      }
    }
    positions.set(keyOf(mine, theirs), { mine, theirs, canWin, next });
  }

  const previous = new Map<number, number[]>();
  const undecided = new Map<number, number>();
  for (const [key, position] of positions) {
    undecided.set(key, position.next.length);
    for (const n of position.next) {
      const list = previous.get(n);
      if (list) list.push(key);
      else previous.set(n, [key]);
    }
  }

  const solved = new Map<number, Evaluation>();
  const settled: number[] = [];
  for (const [key, position] of positions) {
    if (position.canWin) {
      solved.set(key, { outcome: 'win', moves: 1 });
      settled.push(key);
    }
  }
  // Breadth first, so a win is recorded at its fastest and a loss at its slowest.
  for (let i = 0; i < settled.length; i++) {
    const key = settled[i];
    const { outcome, moves } = solved.get(key)!;
    for (const before of previous.get(key) ?? []) {
      if (solved.has(before)) continue;
      if (outcome === 'loss') {
        solved.set(before, { outcome: 'win', moves: moves + 1 });
        settled.push(before);
      } else {
        const left = undecided.get(before)! - 1;
        undecided.set(before, left);
        if (left === 0) {
          solved.set(before, { outcome: 'loss', moves: moves + 1 });
          settled.push(before);
        }
      }
    }
  }
  for (const key of positions.keys()) {
    if (!solved.has(key)) solved.set(key, { outcome: 'endless', moves: 0 });
  }

  table = solved;
  return table;
};

const sides = (game: Game): [Pieces, Pieces] => {
  const other = game.current === 'X' ? 'O' : 'X';
  return [game.pieces[game.current], game.pieces[other]];
};

/** How the game stands for the player whose turn it is. */
export const evaluate = (game: Game): Evaluation => {
  const [mine, theirs] = sides(game);
  const found = solve().get(keyOf(mine, theirs));
  if (!found) throw new RangeError('Not a position this game can reach');
  return found;
};

/** How good `square` is for the player to move: higher is better. */
const score = (mine: Pieces, theirs: Pieces, square: number): number => {
  const placed = place(mine, square);
  if (isWin(placed)) return 1000;
  const reply = solve().get(keyOf(theirs, placed))!;
  // Their loss is our win (sooner is better); their win is our loss (later is better).
  if (reply.outcome === 'loss') return 1000 - reply.moves;
  if (reply.outcome === 'endless') return 0;
  return -1000 + reply.moves;
};

/** Every move Hard considers best in this position. */
export const bestMoves = (game: Game): number[] => {
  const [mine, theirs] = sides(game);
  const options = emptySquares(mine, theirs).map((square) => ({ square, value: score(mine, theirs, square) }));
  const top = Math.max(...options.map((o) => o.value));
  return options.filter((o) => o.value === top).map((o) => o.square);
};

const pick = <T>(items: readonly T[], random: Random): T =>
  items[Math.min(items.length - 1, Math.floor(random() * items.length))];

/** The square the computer plays for the player to move, or null if the game is over. */
export const chooseMove = (game: Game, level: Level, random: Random = Math.random): number | null => {
  if (game.winner) return null;
  if (level === 'hard') return pick(bestMoves(game), random);

  const [mine, theirs] = sides(game);
  const empty = emptySquares(mine, theirs);
  const win = empty.find((square) => isWin(place(mine, square)));
  return win ?? pick(empty, random);
};
