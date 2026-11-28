import type { Player, GameHistory, GameState } from '../types/game';

/** 0 = newest piece, 1 = the one before it, 2 = oldest (disappears when its owner places their 4th). */
export type PieceAge = 0 | 1 | 2;

export const useGameDisplay = (
  currentPlayer: Player,
  gameHistory: GameHistory,
  winner: Player | null,
  gameState: GameState
) => {
  // How old the piece on a square is, counting from its owner's newest piece.
  // Only reported while playing, so the final board shows every piece solid.
  const getPieceAge = (position: number): PieceAge | null => {
    if (gameState !== 'playing') return null;
    for (const player of ['X', 'O'] as const) {
      const moves = gameHistory[player];
      const i = moves.findIndex((move) => move.position === position);
      if (i !== -1) return (moves.length - 1 - i) as PieceAge;
    }
    return null;
  };

  const getGameStatus = (): string => {
    if (winner) {
      return `🎉 Player ${winner} wins!`;
    }
    if (gameState === 'draw') {
      return "🤝 It's a draw!";
    }
    return `Player ${currentPlayer}'s turn`;
  };

  return {
    getPieceAge,
    getGameStatus,
  };
};
