import {
  applyMove,
  canPlay,
  deriveState,
  findWinningLine,
  LINES,
  MAX_PIECES,
  newGame,
  play,
  type Board,
  type Player,
} from './rules';

/** Builds a board from a 9-char string like "XO.X....." ('.' = empty). */
const board = (s: string): Board => s.split('').map((c) => (c === '.' ? null : (c as Player)));

describe('findWinningLine', () => {
  it.each(LINES.map((line) => [line.join(','), line] as const))('finds the line %s', (_name, line) => {
    const cells = Array(9).fill('.');
    line.forEach((i) => (cells[i] = 'O'));
    expect(findWinningLine(board(cells.join('')))).toEqual(line);
  });

  it.each([
    ['an empty board', '.........'],
    ['a row of mixed pieces', 'XXO......'],
    ['a board with no three in a row', 'XO.OX....'],
  ])('finds nothing on %s', (_name, s) => {
    expect(findWinningLine(board(s))).toBeNull();
  });
});

describe('newGame', () => {
  it('is empty with X to play', () => {
    expect(newGame()).toEqual({
      moves: [],
      board: Array(9).fill(null),
      pieces: { X: [], O: [] },
      current: 'X',
      winner: null,
      line: null,
    });
  });
});

describe('play', () => {
  it('places the current piece and passes the turn', () => {
    const game = play(newGame(), 4)!;
    expect(game.board[4]).toBe('X');
    expect(game.current).toBe('O');
    expect(game.pieces).toEqual({ X: [4], O: [] });
    expect(game.moves).toEqual([4]);
  });

  it('does not change the game it was given', () => {
    const start = newGame();
    play(start, 4);
    expect(start).toEqual(newGame());
  });

  it.each([
    ['an occupied square', [4], 4],
    ['a square below 0', [], -1],
    ['a square above 8', [], 9],
    ['a fractional square', [], 1.5],
    ['any square after a win', [0, 3, 1, 4, 2], 5],
    ["the square X's oldest piece is leaving", [0, 3, 1, 4, 5, 8], 0],
  ])('refuses %s', (_name, moves, index) => {
    const game = deriveState(moves);
    expect(canPlay(game, index)).toBe(false);
    expect(play(game, index)).toBeNull();
  });

  it("removes the player's oldest piece when they place a 4th", () => {
    const game = deriveState([0, 3, 1, 4, 5, 8, 6]);
    expect(game.board).toEqual(board('.X.OOXX.O'));
    expect(game.pieces).toEqual({ X: [1, 5, 6], O: [3, 4, 8] });
    expect(game.current).toBe('O');
  });
});

describe('winning', () => {
  it.each([
    ['top row', [0, 3, 1, 4, 2], 'X', [0, 1, 2]],
    ['middle column', [1, 0, 4, 2, 7], 'X', [1, 4, 7]],
    ['anti diagonal', [2, 0, 4, 1, 6], 'X', [2, 4, 6]],
    ['O on the middle row', [0, 3, 1, 4, 8, 5], 'O', [3, 4, 5]],
    ['a line made right after a removal', [6, 0, 1, 2, 4, 3, 7], 'X', [1, 4, 7]],
  ])('%s', (_name, moves, winner, line) => {
    const game = deriveState(moves);
    expect(game.winner).toBe(winner);
    expect(game.line).toEqual(line);
    expect(game.current).toBe(winner);
  });

  it('does not count a line broken by the removal', () => {
    // X: 0, 1, 5. X's 4th piece at 2 removes 0 in the same move, so 0-1-2 is never complete.
    const game = deriveState([0, 3, 1, 4, 5, 8, 2]);
    expect(game.board[0]).toBeNull();
    expect(game.winner).toBeNull();
  });
});

describe('deriveState', () => {
  it('replays an empty list as a new game', () => {
    expect(deriveState([])).toEqual(newGame());
  });

  it('names the first move that is not allowed', () => {
    expect(() => deriveState([4, 4])).toThrow('Move 2 (square 4) is not allowed');
    expect(() => deriveState([0, 3, 1, 4, 2, 5])).toThrow('Move 6 (square 5) is not allowed');
  });
});

describe('applyMove', () => {
  it('appends an allowed move without changing the input', () => {
    const moves = [4];
    expect(applyMove(moves, 0)).toEqual([4, 0]);
    expect(moves).toEqual([4]);
  });

  it('returns null for a move that is not allowed', () => {
    expect(applyMove([4], 4)).toBeNull();
  });
});

describe('invariants over many random games', () => {
  // Deterministic pseudo-random sequence so a failure is reproducible.
  let seed = 1;
  const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

  it('never has more than 3 pieces per player, and the board matches the pieces', () => {
    for (let g = 0; g < 200; g++) {
      let game = newGame();
      for (let turn = 0; turn < 60 && !game.winner; turn++) {
        const open = game.board.flatMap((s, i) => (s === null ? [i] : []));
        game = play(game, open[Math.floor(random() * open.length)])!;

        for (const p of ['X', 'O'] as const) {
          expect(game.pieces[p].length).toBeLessThanOrEqual(MAX_PIECES);
          expect(game.board.filter((s) => s === p)).toHaveLength(game.pieces[p].length);
          game.pieces[p].forEach((i) => expect(game.board[i]).toBe(p));
        }
      }
      expect(deriveState(game.moves)).toEqual(game);
    }
  });
});

describe('every reachable game', () => {
  // Breadth-first search over all positions reachable from a new game. A position is fully
  // described by each player's pieces (oldest first) plus whose turn it is.
  const reachable = (() => {
    const key = (g: ReturnType<typeof newGame>) => `${g.pieces.X}|${g.pieces.O}|${g.current}`;
    const seen = new Map([[key(newGame()), newGame()]]);
    const queue = [newGame()];
    for (let q = 0; q < queue.length; q++) {
      const game = queue[q];
      for (let i = 0; i < 9; i++) {
        const next = play(game, i);
        if (next && !seen.has(key(next))) {
          seen.set(key(next), next);
          queue.push(next);
        }
      }
    }
    return Array.from(seen.values());
  })();

  it('includes both wins and unfinished positions', () => {
    expect(reachable.some((g) => g.winner === 'X')).toBe(true);
    expect(reachable.some((g) => g.winner === 'O')).toBe(true);
    expect(reachable.some((g) => g.winner === null)).toBe(true);
  });

  it('can never be a draw: at most 6 pieces, so an unfinished game always has a legal move', () => {
    // One assertion over the whole set: thousands of expect() calls would take seconds.
    const stuck = reachable.filter(
      (g) =>
        g.board.filter((s) => s !== null).length > 2 * MAX_PIECES ||
        (g.winner === null && !g.board.some((_s, i) => canPlay(g, i)))
    );
    expect(reachable.length).toBeGreaterThan(1000);
    expect(stuck).toEqual([]);
  });
});
