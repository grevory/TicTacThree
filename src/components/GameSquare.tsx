import React from 'react';
import type { Player } from '../types/game';
import type { PieceAge } from '../hooks/useGameDisplay';

/** How a square reads once the game is over: part of the winning line, or faded behind it. */
export type SquareOutcome = 'win' | 'dim' | null;

interface GameSquareProps {
  index: number;
  value: Player | null;
  /** 0 = newest, 2 = oldest (the next of its owner's pieces to disappear). Null for no fade. */
  age: PieceAge | null;
  /** True only for an empty square while the game is in progress. */
  playable: boolean;
  outcome: SquareOutcome;
  onClick: (index: number) => void;
}

// Newest piece solid, oldest faint.
const AGE_OPACITY: Record<PieceAge, string> = {
  0: 'opacity-100',
  1: 'opacity-70',
  2: 'opacity-25',
};

const WIN_STYLE: Record<Player, string> = {
  X: 'bg-emerald-100 border-emerald-500 scale-105 shadow-xl',
  O: 'bg-pink-100 border-pink-500 scale-105 shadow-xl',
};

export const GameSquare: React.FC<GameSquareProps> = ({ index, value, age, playable, outcome, onClick }) => {
  const base =
    'w-full aspect-square border-4 flex items-center justify-center text-[min(12vw,7.5vh,3.5rem)] font-bold transition-all duration-300 shadow-md';

  const interaction = playable
    ? 'cursor-pointer hover:scale-105 active:scale-95 hover:bg-purple-50'
    : 'cursor-default';

  const look =
    outcome === 'win' && value ? WIN_STYLE[value] :
    outcome === 'dim' ? 'bg-white border-purple-600 opacity-30' :
    'bg-white border-purple-600';

  const playerStyle =
    value === 'X' ? 'text-emerald-500 drop-shadow-lg' :
    value === 'O' ? 'text-pink-500 drop-shadow-lg' : '';

  const fade = age === null ? '' : AGE_OPACITY[age];

  return (
    <div
      className={`${base} ${interaction} ${look}`}
      onClick={playable ? () => onClick(index) : undefined}
    >
      <span className={`${playerStyle} ${fade} transition-opacity duration-300`}>{value}</span>
    </div>
  );
};
