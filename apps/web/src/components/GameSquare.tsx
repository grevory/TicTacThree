import React from 'react';
import type { Player } from '@tictacthree/core';
import { Piece } from './Piece';

/** How a square reads once the game is over: part of the winning line, or faded behind it. */
export type SquareOutcome = 'win' | 'dim' | null;

interface GameSquareProps {
  index: number;
  value: Player | null;
  /** Screen-reader name from squareLabel in @tictacthree/core. */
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

export const GameSquare: React.FC<GameSquareProps> = ({ index, value, label, doomed, playable, outcome, onClick }) => {
  const base =
    'w-full aspect-square border-4 flex items-center justify-center transition-[background-color,border-color,opacity,box-shadow] motion-safe:transition-all duration-300 shadow-md focus:outline-none focus-visible:ring-4 focus-visible:ring-purple-400 focus-visible:ring-offset-2';

  const interaction = playable
    ? 'cursor-pointer motion-safe:hover:scale-105 motion-safe:active:scale-95 hover:bg-purple-50'
    : 'cursor-default';

  const look =
    outcome === 'win' && value ? WIN_STYLE[value] :
    outcome === 'dim' ? 'bg-white border-purple-600 opacity-30' :
    'bg-white border-purple-600';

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
      {value && (
        <Piece
          player={value}
          cracked={doomed}
          className={`w-4/5 h-4/5 ${doomed ? 'motion-safe:animate-wobble origin-[50%_60%]' : ''}`}
        />
      )}
    </button>
  );
};
