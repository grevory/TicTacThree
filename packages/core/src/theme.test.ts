import { contrastRatio } from './contrast';
import { colors as c, pieceColors } from './theme';
import { CRACK, STRIKE_OPACITY, strikeEnds } from './pieces';
import { LINES } from './rules';

describe('contrastRatio', () => {
  it('matches known WCAG values', () => {
    expect(contrastRatio('#000000', '#FFFFFF')).toBeCloseTo(21, 1);
    expect(contrastRatio('#FFFFFF', '#FFFFFF')).toBeCloseTo(1, 5);
    expect(contrastRatio('#777777', '#FFFFFF')).toBeCloseTo(4.48, 2);
  });

  it('is symmetric', () => {
    expect(contrastRatio(c.ink, c.tile)).toBeCloseTo(contrastRatio(c.tile, c.ink), 10);
  });
});

// Every text and graphic pairing the design uses. Text needs 4.5:1 (WCAG 1.4.3);
// pieces and icons that carry meaning need 3:1 (WCAG 1.4.11).
const TEXT: [string, string, string][] = [
  ['title, headline and buttons on the ground', c.onGround, c.ground],
  ['hint on the ground', c.onGroundSoft, c.ground],
  ['New game on its button', c.onGround, c.button],
  ['waiting player name', c.onGround, c.cardIdle],
  ['waiting player status', c.onGroundSoft, c.cardIdle],
  ['active player name', c.ink, c.cardActive],
  ['active player status', c.inkSoft, c.cardActive],
  ['Play again on gold', c.ink, c.go],
  ['text on tiles', c.ink, c.tile],
];

const GRAPHICS: [string, string, string][] = [
  ['X on a tile', c.x, c.tile],
  ['O on a tile', c.o, c.tile],
  ['X on its win tint', pieceColors.X.fill, pieceColors.X.win],
  ['O on its win tint', pieceColors.O.fill, pieceColors.O.win],
  ['X on the active card', c.x, c.cardActive],
  ['O on the active card', c.o, c.cardActive],
  ['crack on X', c.shine, c.x],
  ['crack on O', c.shine, c.o],
  ['icons on small buttons', c.onGround, c.button],
  // Large text (56px), so 3:1 applies.
  ['gold "X wins!" on the ground', c.go, c.ground],
];

describe('design contrast', () => {
  it.each(TEXT)('text: %s is at least 4.5:1', (_name, fg, bg) => {
    expect(contrastRatio(fg, bg)).toBeGreaterThanOrEqual(4.5);
  });

  it.each(GRAPHICS)('graphic: %s is at least 3:1', (_name, fg, bg) => {
    expect(contrastRatio(fg, bg)).toBeGreaterThanOrEqual(3);
  });

  // Known gap in the canvas: on the waiting card, the X and O icons are about 1.9:1. The name
  // ("Player 2") still identifies the player, but the icon needs a fix in the design.
  it.todo('graphic: X and O icons on the waiting card reach 3:1 (now about 1.9:1)');
});

describe('crack', () => {
  it('is two strokes, the main one running top to bottom through the piece', () => {
    expect(CRACK).toHaveLength(2);
    const ys = CRACK[0].d.match(/\d+ (\d+)/g)!.map((p) => Number(p.split(' ')[1]));
    expect(Math.min(...ys)).toBeLessThan(30);
    expect(Math.max(...ys)).toBeGreaterThan(70);
  });
});

describe('strike opacity', () => {
  it('lets the pieces beneath show through without fading the strike away', () => {
    expect(STRIKE_OPACITY).toBeGreaterThan(0.4);
    expect(STRIKE_OPACITY).toBeLessThan(0.8);
  });
});

describe('strikeEnds', () => {
  const round = (e: ReturnType<typeof strikeEnds>) =>
    Object.fromEntries(Object.entries(e).map(([k, v]) => [k, Math.round(v * 100) / 100]));

  it('runs down the middle column a little past the outer centres', () => {
    expect(round(strikeEnds([1, 4, 7]))).toEqual({ x1: 1.5, y1: 0.3, x2: 1.5, y2: 2.7 });
  });

  it('runs across the top row', () => {
    expect(round(strikeEnds([0, 1, 2]))).toEqual({ x1: 0.3, y1: 0.5, x2: 2.7, y2: 0.5 });
  });

  it('runs corner to corner on a diagonal', () => {
    const e = strikeEnds([0, 4, 8]);
    expect(e.x1).toBeCloseTo(e.y1, 10);
    expect(e.x1).toBeLessThan(0.5);
    expect(e.x2).toBeGreaterThan(2.5);
  });

  it('stays on the board for every line', () => {
    LINES.forEach((line) => {
      Object.values(strikeEnds(line)).forEach((v) => {
        expect(v).toBeGreaterThanOrEqual(0);
        expect(v).toBeLessThanOrEqual(3);
      });
    });
  });
});
