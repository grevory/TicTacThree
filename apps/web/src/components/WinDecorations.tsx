import React from 'react';
import { colors, STRIKE_OPACITY, STRIKE_WIDTH, strikeEnds } from '@tictacthree/core';

/**
 * The gold strike through the winning line, over the tiles. Board units (0-3, square centres at
 * 0.5/1.5/2.5) map straight onto a 3×3 viewBox laid over the tile grid. See-through, as a whole,
 * so the winning pieces show beneath it. Decorative: the tint and the announcement say who won.
 */
export const Strike: React.FC<{ line: readonly number[] }> = ({ line }) => {
  const { x1, y1, x2, y2 } = strikeEnds(line);
  const shine = { x2: x1 + (x2 - x1) * 0.25, y2: y1 + (y2 - y1) * 0.25 };
  return (
    <svg
      data-testid="strike"
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 3 3"
      preserveAspectRatio="none"
      className="absolute inset-0 w-full h-full pointer-events-none"
      style={{ opacity: STRIKE_OPACITY }}
    >
      <line x1={x1} y1={y1 + 0.045} x2={x2} y2={y2 + 0.045} stroke={colors.goLip} strokeWidth={STRIKE_WIDTH} strokeLinecap="round" />
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={colors.go} strokeWidth={STRIKE_WIDTH} strokeLinecap="round" />
      <line x1={x1 - 0.03} y1={y1 + 0.03} x2={shine.x2 - 0.03} y2={shine.y2 + 0.03} stroke={colors.shine} strokeOpacity={0.6} strokeWidth={0.04} strokeLinecap="round" />
    </svg>
  );
};

const [gold, white, mint, pink] = colors.confetti;

/** The "Win moment" artboard's confetti, as a share of a 390pt-wide screen so it scales. */
const BITS = [
  { left: 40, top: 150, w: 12, h: 22, color: gold, rotate: -20 },
  { left: 88, top: 118, w: 10, h: 10, color: white, round: true },
  { left: 300, top: 126, w: 12, h: 22, color: mint, rotate: 25 },
  { left: 330, top: 190, w: 10, h: 10, color: gold, round: true },
  { left: 28, top: 232, w: 10, h: 10, color: pink, round: true },
  { left: 342, top: 250, w: 12, h: 20, color: pink, rotate: -30 },
  { left: 250, top: 104, w: 8, h: 16, color: white, rotate: 40 },
  { left: 130, top: 96, w: 12, h: 20, color: mint, rotate: -35 },
];

export const Confetti: React.FC = () => (
  <div data-testid="confetti" aria-hidden="true" className="absolute inset-0 pointer-events-none overflow-hidden">
    {BITS.map((b, i) => (
      <span
        key={i}
        className="absolute"
        style={{
          left: `${(b.left / 390) * 100}%`,
          top: b.top,
          width: b.w,
          height: b.h,
          borderRadius: b.round ? '50%' : 4,
          background: b.color,
          transform: `rotate(${b.rotate ?? 0}deg)`,
        }}
      />
    ))}
  </div>
);
