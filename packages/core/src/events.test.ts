import { deriveState, newGame } from './rules';
import { diffEvents, tapEvents } from './events';

const g = (...moves: number[]) => deriveState(moves);

describe('diffEvents', () => {
  it('reports nothing when nothing changed', () => {
    expect(diffEvents(g(4, 0), g(4, 0))).toEqual([]);
    expect(diffEvents(newGame(), newGame())).toEqual([]);
  });

  it('reports a drop for a normal move', () => {
    expect(diffEvents(g(4), g(4, 0))).toEqual([{ type: 'drop', player: 'O', square: 0 }]);
  });

  it('reports a drop then a pop for a 4th piece', () => {
    expect(diffEvents(g(0, 3, 1, 4, 5, 8), g(0, 3, 1, 4, 5, 8, 6))).toEqual([
      { type: 'drop', player: 'X', square: 6 },
      { type: 'pop', player: 'X', square: 0 },
    ]);
  });

  it('reports a drop then a win', () => {
    expect(diffEvents(g(0, 3, 1, 4), g(0, 3, 1, 4, 2))).toEqual([
      { type: 'drop', player: 'X', square: 2 },
      { type: 'win', player: 'X', line: [0, 1, 2] },
    ]);
  });

  it('reports drop, pop and win for a winning 4th piece', () => {
    expect(diffEvents(g(6, 0, 1, 2, 4, 3), g(6, 0, 1, 2, 4, 3, 7))).toEqual([
      { type: 'drop', player: 'X', square: 7 },
      { type: 'pop', player: 'X', square: 6 },
      { type: 'win', player: 'X', line: [1, 4, 7] },
    ]);
  });

  it('reports every move when several arrive at once', () => {
    expect(diffEvents(g(4), g(4, 0, 8))).toEqual([
      { type: 'drop', player: 'O', square: 0 },
      { type: 'drop', player: 'X', square: 8 },
    ]);
  });

  it('reports a reset when the board is cleared', () => {
    expect(diffEvents(g(0, 3, 1, 4, 2), newGame())).toEqual([{ type: 'reset' }]);
  });

  it('reports a reset and the new moves when a different game replaces this one', () => {
    expect(diffEvents(g(0, 3), g(4))).toEqual([{ type: 'reset' }, { type: 'drop', player: 'X', square: 4 }]);
  });
});

describe('tapEvents', () => {
  it('gives the move events for an allowed tap', () => {
    expect(tapEvents(g(0, 3, 1, 4, 5, 8), 6)).toEqual([
      { type: 'drop', player: 'X', square: 6 },
      { type: 'pop', player: 'X', square: 0 },
    ]);
  });

  it('matches diffEvents for the same move', () => {
    const before = g(6, 0, 1, 2, 4, 3);
    expect(tapEvents(before, 7)).toEqual(diffEvents(before, g(6, 0, 1, 2, 4, 3, 7)));
  });

  it.each([
    ['an occupied square', [4], 4],
    ['the square the oldest piece is leaving', [0, 3, 1, 4, 5, 8], 0],
    ['any square after a win', [0, 3, 1, 4, 2], 5],
  ])('reports invalid for %s', (_name, moves, square) => {
    expect(tapEvents(deriveState(moves), square)).toEqual([{ type: 'invalid', square }]);
  });
});
