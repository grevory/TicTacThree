/**
 * Piece artwork from the design canvas as SVG data in a 100×100 box, so web (<svg>) and
 * mobile (react-native-svg) draw exactly the same shapes.
 */
import type { Player } from './rules';

export const PIECE_VIEWBOX = '0 0 100 100';

/** Each piece is drawn three times: the lip (offset down), the body, then a 50% white shine. */
export const PIECE_LIP_OFFSET = 6;

export const X_PIECE = {
  body: { d: 'M30 30 L70 70 M70 30 L30 70', strokeWidth: 20 },
  shine: { d: 'M31 28 L42 39', strokeWidth: 5 },
} as const;

export const O_PIECE = {
  body: { cx: 50, cy: 49, r: 22, strokeWidth: 18 },
  shine: { d: 'M33 40 A21 21 0 0 1 44 29', strokeWidth: 5 },
} as const;

export const PIECES: Record<Player, typeof X_PIECE | typeof O_PIECE> = { X: X_PIECE, O: O_PIECE };

/** The crack on a doomed piece, drawn in white on top of the body. It crosses both the X and the O ring. */
export const CRACK = [
  { d: 'M60 24 L55 36 L63 44 L52 54 L58 62 L49 76', strokeWidth: 4 },
  { d: 'M63 44 L72 47', strokeWidth: 3 },
] as const;

/**
 * The gold strike through a winning line, in board units: the board is 3×3 and square centres sit
 * at 0.5, 1.5 and 2.5. The strike runs a little past the outer centres, as on the canvas.
 */
export const STRIKE_OVERSHOOT = 0.2;
export const STRIKE_WIDTH = 0.15;
/**
 * The strike is see-through, applied to the strike as a whole (lip, gold and shine together), so
 * the winning pieces still show beneath it. On a diagonal it runs right along an X's stroke.
 */
export const STRIKE_OPACITY = 0.6;

export const strikeEnds = (line: readonly number[]) => {
  const centre = (i: number) => ({ x: (i % 3) + 0.5, y: Math.floor(i / 3) + 0.5 });
  const a = centre(line[0]);
  const b = centre(line[line.length - 1]);
  const len = Math.hypot(b.x - a.x, b.y - a.y);
  const ux = (b.x - a.x) / len;
  const uy = (b.y - a.y) / len;
  return {
    x1: a.x - ux * STRIKE_OVERSHOOT,
    y1: a.y - uy * STRIKE_OVERSHOOT,
    x2: b.x + ux * STRIKE_OVERSHOOT,
    y2: b.y + uy * STRIKE_OVERSHOOT,
  };
};
