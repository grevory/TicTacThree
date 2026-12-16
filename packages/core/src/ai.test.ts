import { bestMoves, chooseMove, evaluate, solve, type Level } from './ai';
import { canPlay, deriveState, newGame, play, type Game, type Player, type Square } from './rules';

/** Unpacks one side of a table key (digits are squares + 1, oldest first). */
const decodeSide = (code: number): number[] =>
  code === 0 ? [] : String(code).split('').map((d) => Number(d) - 1);

/** The game for a table key, with X to move (the rules are the same for O). */
const gameFor = (key: number): Game => {
  const mine = decodeSide(Math.floor(key / 1000));
  const theirs = decodeSide(key % 1000);
  const board: Square[] = Array(9).fill(null);
  mine.forEach((i) => (board[i] = 'X'));
  theirs.forEach((i) => (board[i] = 'O'));
  return { moves: [], board, pieces: { X: mine, O: theirs }, current: 'X', winner: null, line: null };
};

const always = (n: number) => () => n;

describe('solve', () => {
  it('covers every position, and decides most of them', () => {
    const outcomes = { win: 0, loss: 0, endless: 0 };
    for (const { outcome } of solve().values()) outcomes[outcome]++;
    expect(solve().size).toBe(66682);
    expect(outcomes).toEqual({ win: 45709, loss: 13388, endless: 7585 });
  });

  it('is built once', () => {
    expect(solve()).toBe(solve());
  });

  it('gives the first player a forced win, on their 7th move (13 moves in all)', () => {
    expect(evaluate(newGame())).toEqual({ outcome: 'win', moves: 13 });
  });

  it('sees a win in one move', () => {
    // X has two across the top; O has two in the middle row. X to move.
    expect(evaluate(deriveState([0, 3, 1, 4]))).toEqual({ outcome: 'win', moves: 1 });
  });

  it('reads the position the same way for O as for X', () => {
    // O to move with two across the top (X threatens the bottom row, but O wins first).
    const game = deriveState([8, 0, 7, 1, 3]);
    expect(game.current).toBe('O');
    expect(evaluate(game)).toEqual({ outcome: 'win', moves: 1 });
  });
});

describe('chooseMove', () => {
  it('returns null once the game is won', () => {
    const won = deriveState([0, 3, 1, 4, 2]);
    expect(won.winner).toBe('X');
    expect(chooseMove(won, 'easy')).toBeNull();
    expect(chooseMove(won, 'hard')).toBeNull();
  });

  it.each(['easy', 'hard'] as Level[])('%s always takes a win it has', (level) => {
    const game = deriveState([0, 3, 1, 4]);
    for (const r of [0, 0.3, 0.6, 0.999]) expect(chooseMove(game, level, always(r))).toBe(2);
  });

  it('easy otherwise plays any empty square, as the random number says', () => {
    const game = deriveState([4]); // O to move, 8 empty squares, no win to take
    const picks = [0, 0.2, 0.5, 0.999].map((r) => chooseMove(game, 'easy', always(r)));
    expect(picks).toEqual([0, 1, 5, 8]);
  });

  it('easy can miss a block (that is what makes it easy)', () => {
    // X threatens the top row; O has no win of its own.
    const game = deriveState([0, 4, 1]);
    expect(chooseMove(game, 'easy', always(0.999))).not.toBe(2);
    expect(chooseMove(game, 'hard', always(0.999))).toBe(2);
  });

  it('hard varies its play when several moves are equally good', () => {
    const options = bestMoves(newGame());
    expect(options.length).toBeGreaterThan(1);
    expect(chooseMove(newGame(), 'hard', always(0))).toBe(options[0]);
    expect(chooseMove(newGame(), 'hard', always(0.999))).toBe(options[options.length - 1]);
  });
});

describe('hard plays perfectly', () => {
  it('in every position: always legal, never throws away a win, never walks into a loss', () => {
    for (const [key, { outcome, moves }] of solve()) {
      const game = gameFor(key);
      for (const square of bestMoves(game)) {
        expect(canPlay(game, square)).toBe(true);
        const after = play(game, square)!;
        if (after.winner) {
          expect(outcome).toBe('win');
          continue;
        }
        const reply = evaluate(after);
        if (outcome === 'win') expect(reply).toEqual({ outcome: 'loss', moves: moves - 1 });
        if (outcome === 'endless') expect(reply.outcome).toBe('endless');
      }
    }
  });

  it('as X, beats every reply O could make', () => {
    let games = 0;
    const visit = (game: Game) => {
      // Hard (X) moves, then O tries everything.
      const afterX = play(game, chooseMove(game, 'hard', always(0))!)!;
      if (afterX.winner) {
        expect(afterX.winner).toBe<Player>('X');
        games++;
        return;
      }
      expect(afterX.moves.length).toBeLessThan(13);
      for (let square = 0; square < 9; square++) {
        const afterO = play(afterX, square);
        if (!afterO) continue;
        expect(afterO.winner).toBeNull();
        visit(afterO);
      }
    };
    visit(newGame());
    expect(games).toBeGreaterThan(0);
  });
});
