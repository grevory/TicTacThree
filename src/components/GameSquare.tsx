import React from 'react';
import type { Player } from '../types/game';
import type { PieceAge } from '../hooks/useGameDisplay';

interface GameSquareProps {
  index: number;
  value: Player | null;
  /** 0 = newest, 2 = oldest (the next of its owner's pieces to disappear). Null for no fade. */
  age: PieceAge | null;
  onClick: (index: number) => void;
}

// Newest piece solid, oldest faint.
const AGE_OPACITY: Record<PieceAge, string> = {
  0: 'opacity-100',
  1: 'opacity-70',
  2: 'opacity-25',
};

export const GameSquare: React.FC<GameSquareProps> = ({ index, value, age, onClick }) => {
  const squareStyle =
    "w-full aspect-square border-4 border-purple-600 flex items-center justify-center text-[min(12vw,7.5vh,3.5rem)] font-bold cursor-pointer transition-all duration-200 hover:scale-105 active:scale-95 bg-white hover:bg-purple-50 shadow-md";

  const playerStyle =
    value === 'X' ? "text-emerald-500 drop-shadow-lg" :
    value === 'O' ? "text-pink-500 drop-shadow-lg" : "";

  const fade = age === null ? '' : AGE_OPACITY[age];

  return (
    <div className={squareStyle} onClick={() => onClick(index)}>
      <span className={`${playerStyle} ${fade} transition-opacity duration-300`}>{value}</span>
    </div>
  );
};
