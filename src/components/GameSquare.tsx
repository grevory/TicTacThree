import React from 'react';
import type { Player } from '../types/game';

interface GameSquareProps {
  index: number;
  value: Player | null;
  /** This piece is the one the current player has to move this turn. */
  mustMoveNow: boolean;
  /** This piece is the opponent's oldest, so it's the one they'll have to move next turn. */
  opponentNext: Player | null;
  onClick: (index: number) => void;
}

export const GameSquare: React.FC<GameSquareProps> = ({
  index,
  value,
  mustMoveNow,
  opponentNext,
  onClick,
}) => {
  const getSquareStyle = (): string => {
    const baseStyle = "w-full aspect-square border-4 border-purple-600 flex items-center justify-center text-[min(12vw,7.5vh,3.5rem)] font-bold cursor-pointer transition-all duration-200 hover:scale-105 active:scale-95";

    if (mustMoveNow) {
      return `${baseStyle} bg-yellow-300 shadow-lg ring-4 ring-yellow-400`;
    }
    if (opponentNext === 'X') {
      return `${baseStyle} bg-white hover:bg-purple-50 shadow-md ring-2 ring-emerald-400`;
    }
    if (opponentNext === 'O') {
      return `${baseStyle} bg-white hover:bg-purple-50 shadow-md ring-2 ring-pink-400`;
    }
    return `${baseStyle} bg-white hover:bg-purple-50 shadow-md`;
  };

  const playerStyle =
    value === 'X' ? "text-emerald-500 drop-shadow-lg" :
    value === 'O' ? "text-pink-500 drop-shadow-lg" : "";

  return (
    <div className={getSquareStyle()} onClick={() => onClick(index)}>
      <span className={playerStyle}>{value}</span>
    </div>
  );
};
