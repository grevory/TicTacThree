import React from 'react';
import type { Player } from '../core/rules';

/** How a square reads once the game is over: part of the winning line, or faded behind it. */
export type SquareOutcome = 'win' | 'dim' | null;

interface GameSquareProps {
  index: number;
  value: Player | null;
  /** Screen-reader name from core/display.ts squareLabel. */
  label: string;
  /** True for the current player's oldest piece: it pops off on their next move. */
  doomed: boolean;
  /** True only for an empty square while the game is in progress. */
  playable: boolean;
  outcome: SquareOutcome;
  onClick: (index: number) => void;
}

const WIN_STYLE: Record<Player, string> = {
  X: 'bg-emerald-100 border-emerald-500 motion-safe:scale-105 shadow-xl',
  O: 'bg-pink-100 border-pink-500 motion-safe:scale-105 shadow-xl',
};

/** The crack drawn over a doomed piece, from the design (100×100 piece box). */
const Crack = () => (
  <svg viewBox="0 0 100 100" aria-hidden="true" className="absolute inset-0 w-full h-full pointer-events-none">
    <path
      d="M60 24 L55 36 L63 44 L52 54 L58 62 L49 76"
      stroke="#FFFFFF"
      strokeWidth="4"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
    <path d="M63 44 L72 47" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" fill="none" />
  </svg>
);

export const GameSquare: React.FC<GameSquareProps> = ({ index, value, label, doomed, playable, outcome, onClick }) => {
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

  return (
    // aria-disabled rather than disabled, so filled squares stay focusable and still read out their piece.
    <button
      type="button"
      className={`${base} ${interaction} ${look}`}
      aria-label={label}
      aria-disabled={!playable}
      onClick={playable ? () => onClick(index) : undefined}
    >
      {/* Reduce Motion stops the wobble; the crack stays. */}
      <span aria-hidden="true" className={`relative inline-block leading-none ${playerStyle} ${doomed ? 'motion-safe:animate-wobble' : ''}`}>
        {value}
        {doomed && <Crack />}
      </span>
    </button>
  );
};
