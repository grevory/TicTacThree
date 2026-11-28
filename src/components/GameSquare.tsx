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
  X: 'bg-emerald-100 border-emerald-500 motion-safe:scale-105 shadow-xl',
  O: 'bg-pink-100 border-pink-500 motion-safe:scale-105 shadow-xl',
};

/** Screen-reader name, e.g. "Row 1, column 3, X". The oldest piece is flagged, matching its faint look. */
const squareLabel = (index: number, value: Player | null, age: PieceAge | null): string => {
  const where = `Row ${Math.floor(index / 3) + 1}, column ${(index % 3) + 1}`;
  if (!value) return `${where}, empty`;
  return age === 2 ? `${where}, ${value}, oldest` : `${where}, ${value}`;
};

export const GameSquare: React.FC<GameSquareProps> = ({ index, value, age, playable, outcome, onClick }) => {
  const base =
    'w-full aspect-square border-4 flex items-center justify-center text-[min(12vw,7.5vh,3.5rem)] font-bold transition-[background-color,border-color,opacity,box-shadow] motion-safe:transition-all duration-300 shadow-md focus:outline-none focus-visible:ring-4 focus-visible:ring-purple-400 focus-visible:ring-offset-2';

  const interaction = playable
    ? 'cursor-pointer motion-safe:hover:scale-105 motion-safe:active:scale-95 hover:bg-purple-50'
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
    // aria-disabled rather than disabled, so filled squares stay focusable and still read out their piece.
    <button
      type="button"
      className={`${base} ${interaction} ${look}`}
      aria-label={squareLabel(index, value, age)}
      aria-disabled={!playable}
      onClick={playable ? () => onClick(index) : undefined}
    >
      <span aria-hidden="true" className={`${playerStyle} ${fade} transition-opacity duration-300`}>{value}</span>
    </button>
  );
};
