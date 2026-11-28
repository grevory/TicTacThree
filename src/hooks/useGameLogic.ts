import { useState, useCallback } from 'react';
import type { Player, Board, GameHistory, GameState } from '../types/game';

export const useGameLogic = () => {
  const [board, setBoard] = useState<Board>(Array(9).fill(null));
  const [currentPlayer, setCurrentPlayer] = useState<Player>('X');
  const [gameHistory, setGameHistory] = useState<GameHistory>({ X: [], O: [] });
  const [winner, setWinner] = useState<Player | null>(null);
  const [gameState, setGameState] = useState<GameState>('playing');
  const [winningLine, setWinningLine] = useState<number[] | null>(null);

  // Returns the three squares of the first completed line, or null.
  const findWinningLine = useCallback((newBoard: Board): number[] | null => {
    const lines = [
      [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
      [0, 3, 6], [1, 4, 7], [2, 5, 8], // columns
      [0, 4, 8], [2, 4, 6] // diagonals
    ];

    for (const line of lines) {
      const [a, b, c] = line;
      if (newBoard[a] && newBoard[a] === newBoard[b] && newBoard[a] === newBoard[c]) {
        return line;
      }
    }
    return null;
  }, []);

  const checkDraw = useCallback((newBoard: Board): boolean => {
    return newBoard.every(square => square !== null) && !findWinningLine(newBoard);
  }, [findWinningLine]);

  const resetGame = useCallback(() => {
    setBoard(Array(9).fill(null));
    setCurrentPlayer('X');
    setGameHistory({ X: [], O: [] });
    setWinner(null);
    setWinningLine(null);
    setGameState('playing');
  }, []);

  const makeMove = useCallback((index: number): boolean => {
    if (gameState !== 'playing') return false;

    const newBoard = [...board];
    const history = { ...gameHistory };

    // With 3 pieces already down, placing a 4th removes the player's oldest piece.
    const removesOldest = history[currentPlayer].length === 3;

    if (removesOldest) {
      if (newBoard[index] !== null) return false; // Square already occupied

      const oldestMove = history[currentPlayer][0];
      if (!oldestMove) return false;

      // Remove the oldest piece and place the new one
      newBoard[oldestMove.position] = null;
      newBoard[index] = currentPlayer;

      // Update history - remove oldest and add new move
      history[currentPlayer] = [
        ...history[currentPlayer].slice(1),
        { position: index, timestamp: Date.now() }
      ];
    } else {
      // Normal placement
      if (newBoard[index] !== null) return false; // Square already occupied

      newBoard[index] = currentPlayer;
      history[currentPlayer].push({ position: index, timestamp: Date.now() });
    }

    // Check for win condition
    const line = findWinningLine(newBoard);
    if (line) {
      setWinner(newBoard[line[0]]);
      setWinningLine(line);
      setGameState('won');
      setBoard(newBoard);
      setGameHistory(history);
      return true;
    }

    // Check for draw
    if (checkDraw(newBoard)) {
      setGameState('draw');
      setBoard(newBoard);
      setGameHistory(history);
      return true;
    }

    // Update game state and switch players
    setBoard(newBoard);
    setGameHistory(history);
    setCurrentPlayer(currentPlayer === 'X' ? 'O' : 'X');

    return true;
  }, [board, currentPlayer, gameHistory, gameState, findWinningLine, checkDraw]);

  return {
    board,
    currentPlayer,
    gameHistory,
    winner,
    winningLine,
    gameState,
    makeMove,
    resetGame,
  };
};