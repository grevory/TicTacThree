import type { Player, GameHistory, GameState } from '../types/game';

export const useGameDisplay = (
  currentPlayer: Player,
  gameHistory: GameHistory,
  winner: Player | null,
  gameState: GameState
) => {
  // A player's oldest piece is the next one they'll have to move, once all 3 are on the board.
  const getNextMovePosition = (player: Player): number | null => {
    if (gameHistory[player].length === 3 && gameState === 'playing') {
      return gameHistory[player][0]?.position ?? null;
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
    getNextMovePosition,
    getGameStatus,
  };
};
