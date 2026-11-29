import React from 'react';
import type { Player } from '../core/rules';
import { CRACK, O_PIECE, PIECE_LIP_OFFSET, PIECE_VIEWBOX, X_PIECE } from '../core/pieces';
import { colors, pieceColors } from '../core/theme';

interface PieceProps {
  player: Player;
  /** Draw the crack: this piece pops off on its owner's next move. */
  cracked?: boolean;
  className?: string;
}

const round = { strokeLinecap: 'round', strokeLinejoin: 'round', fill: 'none' } as const;

/**
 * An X or O drawn from the design's artwork: a lip offset below, the body, then a white shine.
 * Decorative only: the square's label says what's on it.
 */
export const Piece: React.FC<PieceProps> = ({ player, cracked = false, className }) => {
  const { fill, lip } = pieceColors[player];

  const body = (stroke: string) =>
    player === 'X' ? (
      <path d={X_PIECE.body.d} stroke={stroke} strokeWidth={X_PIECE.body.strokeWidth} {...round} />
    ) : (
      <circle
        cx={O_PIECE.body.cx}
        cy={O_PIECE.body.cy}
        r={O_PIECE.body.r}
        stroke={stroke}
        strokeWidth={O_PIECE.body.strokeWidth}
        fill="none"
      />
    );

  const shine = player === 'X' ? X_PIECE.shine : O_PIECE.shine;

  return (
    <svg viewBox={PIECE_VIEWBOX} aria-hidden="true" focusable="false" className={className} data-piece={player}>
      <g transform={`translate(0 ${PIECE_LIP_OFFSET})`} data-part="lip">{body(lip)}</g>
      <g data-part="body">{body(fill)}</g>
      <path d={shine.d} stroke={colors.shine} strokeOpacity={0.5} strokeWidth={shine.strokeWidth} {...round} data-part="shine" />
      {cracked && (
        <g data-part="crack">
          {CRACK.map(({ d, strokeWidth }) => (
            <path key={d} d={d} stroke={colors.shine} strokeWidth={strokeWidth} {...round} />
          ))}
        </g>
      )}
    </svg>
  );
};
