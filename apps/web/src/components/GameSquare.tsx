import React from 'react';
import type { Player } from '@tictacthree/core';
import { Piece } from './Piece';

/** Once the game is won, squares in the winning line take the winner's tint. Nothing is dimmed. */
export type SquareOutcome = 'win' | null;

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
  X: 'bg-ttt-x-win shadow-lip-x-win',
  O: 'bg-ttt-o-win shadow-lip-o-win',
};

export const GameSquare: React.FC<GameSquareProps> = ({ index, value, label, doomed, playable, outcome, onClick }) => {
  // A lipped tile on the tray. The focus ring is white with a gap, so it shows on both tile and tray.
  const base =
    'w-full aspect-square rounded-tile flex items-center justify-center transition-[transform,box-shadow,background-color] duration-75 focus:outline-none focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-white';

  // A playable tile sinks onto its lip when pressed, like the mobile app.
  const interaction = playable ? 'cursor-pointer active:translate-y-1 active:shadow-lip-tile-pressed' : 'cursor-default';

  const look = outcome === 'win' && value ? WIN_STYLE[value] : 'bg-ttt-tile shadow-lip-tile';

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
