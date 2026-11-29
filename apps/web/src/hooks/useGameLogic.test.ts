import { renderHook, act } from '@testing-library/react';
import { useGameLogic } from './useGameLogic';

const setup = () => renderHook(() => useGameLogic());
type Game = ReturnType<typeof setup>;

/** Plays squares in order, alternating X and O starting with X. Returns each makeMove result. */
const play = (game: Game, ...squares: number[]): boolean[] =>
  squares.map((square) => {
    let ok = false;
    act(() => {
      ok = game.result.current.makeMove(square);
    });
    return ok;
  });

describe('useGameLogic', () => {
  it('starts with an empty board and X to play', () => {
    const game = setup();
    expect(game.result.current.board).toEqual(Array(9).fill(null));
    expect(game.result.current.currentPlayer).toBe('X');
    expect(game.result.current.gameState).toBe('playing');
    expect(game.result.current.winner).toBeNull();
    expect(game.result.current.winningLine).toBeNull();
  });

  it('places a piece and passes the turn', () => {
    const game = setup();
    expect(play(game, 4)).toEqual([true]);
    expect(game.result.current.board[4]).toBe('X');
    expect(game.result.current.currentPlayer).toBe('O');
    expect(game.result.current.gameHistory.X.map((m) => m.position)).toEqual([4]);
  });

  it('rejects a move on an occupied square and keeps the turn', () => {
    const game = setup();
    expect(play(game, 4, 4)).toEqual([true, false]);
    expect(game.result.current.board[4]).toBe('X');
    expect(game.result.current.currentPlayer).toBe('O');
    expect(game.result.current.gameHistory.O).toEqual([]);
  });

  it("removes the player's oldest piece when they place a 4th", () => {
    const game = setup();
    // X: 0, 1, 5   O: 3, 4, 8   (no line for either)
    play(game, 0, 3, 1, 4, 5, 8);
    expect(game.result.current.gameHistory.X.map((m) => m.position)).toEqual([0, 1, 5]);

    play(game, 6); // X's 4th piece: square 0 empties
    const { board, gameHistory, currentPlayer } = game.result.current;
    expect(board[0]).toBeNull();
    expect(board[6]).toBe('X');
    expect(gameHistory.X.map((m) => m.position)).toEqual([1, 5, 6]);
    expect(gameHistory.O.map((m) => m.position)).toEqual([3, 4, 8]);
    expect(board.filter((s) => s === 'X')).toHaveLength(3);
    expect(currentPlayer).toBe('O');
  });

  it("does not let a 4th piece land on the square the oldest piece is leaving", () => {
    const game = setup();
    play(game, 0, 3, 1, 4, 5, 8);
    expect(play(game, 0)).toEqual([false]);
    expect(game.result.current.board[0]).toBe('X');
    expect(game.result.current.currentPlayer).toBe('X');
  });

  it.each([
    ['top row', [0, 3, 1, 4, 2], [0, 1, 2]],
    ['middle row', [3, 0, 4, 1, 5], [3, 4, 5]],
    ['bottom row', [6, 0, 7, 1, 8], [6, 7, 8]],
    ['left column', [0, 1, 3, 2, 6], [0, 3, 6]],
    ['middle column', [1, 0, 4, 2, 7], [1, 4, 7]],
    ['right column', [2, 0, 5, 1, 8], [2, 5, 8]],
    ['main diagonal', [0, 1, 4, 2, 8], [0, 4, 8]],
    ['anti diagonal', [2, 0, 4, 1, 6], [2, 4, 6]],
  ])('detects an X win on the %s', (_name, moves, line) => {
    const game = setup();
    play(game, ...moves);
    expect(game.result.current.gameState).toBe('won');
    expect(game.result.current.winner).toBe('X');
    expect(game.result.current.winningLine).toEqual(line);
  });

  it('detects an O win', () => {
    const game = setup();
    play(game, 0, 3, 1, 4, 8, 5);
    expect(game.result.current.winner).toBe('O');
    expect(game.result.current.winningLine).toEqual([3, 4, 5]);
  });

  it('counts a line made by a 4th piece after the oldest is removed', () => {
    const game = setup();
    // X: 6, 1, 4   O: 0, 2, 3   then X's 4th piece at 7 removes 6, leaving X on 1, 4, 7.
    play(game, 6, 0, 1, 2, 4, 3, 7);
    const { board, winner, winningLine } = game.result.current;
    expect(board[6]).toBeNull();
    expect(winner).toBe('X');
    expect(winningLine).toEqual([1, 4, 7]);
  });

  it('ignores moves after the game is won', () => {
    const game = setup();
    play(game, 0, 3, 1, 4, 2);
    expect(play(game, 5)).toEqual([false]);
    expect(game.result.current.board[5]).toBeNull();
  });

  it('keeps the winner as current player when the game ends', () => {
    const game = setup();
    play(game, 0, 3, 1, 4, 2);
    expect(game.result.current.currentPlayer).toBe('X');
  });

  it('resets to a fresh game', () => {
    const game = setup();
    play(game, 0, 3, 1, 4, 2);
    act(() => game.result.current.resetGame());
    expect(game.result.current.board).toEqual(Array(9).fill(null));
    expect(game.result.current.currentPlayer).toBe('X');
    expect(game.result.current.gameHistory).toEqual({ X: [], O: [] });
    expect(game.result.current.gameState).toBe('playing');
    expect(game.result.current.winner).toBeNull();
    expect(game.result.current.winningLine).toBeNull();
  });
});
