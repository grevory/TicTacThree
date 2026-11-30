import { MIN_TOUCH_TARGET } from '@tictacthree/core';
import { boardHeightForWidth, tileSizeForWidth } from './components/Board';
import { fitBoard, MAX_BOARD_WIDTH, MIN_BOARD_WIDTH, SCREEN } from './layout';

// Roughly what the design's header + cards + status and bottom bar measure at default text size.
const TOP = 244;
const BOTTOM = 57;
const chrome = SCREEN.top + SCREEN.bottom + SCREEN.gap * 2;

describe('board geometry', () => {
  it('is 370pt tall at the design width of 342', () => {
    expect(boardHeightForWidth(342)).toBeCloseTo(370, 5);
  });

  it('has 98pt tiles at the design width', () => {
    expect(tileSizeForWidth(342)).toBeCloseTo(98, 5);
  });

  it('keeps tiles at the touch target at its smallest', () => {
    expect(tileSizeForWidth(MIN_BOARD_WIDTH)).toBeGreaterThanOrEqual(MIN_TOUCH_TARGET);
    expect(tileSizeForWidth(MIN_BOARD_WIDTH - 1)).toBeLessThan(MIN_TOUCH_TARGET);
  });
});

describe('fitBoard', () => {
  it('fills the width on a roomy phone (390×844, safe area about 390×763)', () => {
    const fit = fitBoard({ viewportWidth: 390, viewportHeight: 763, topHeight: TOP, bottomHeight: BOTTOM });
    expect(fit.width).toBe(342);
    expect(fit.overflows).toBe(false);
  });

  it('shrinks the board to fit the height left on a 320×568 phone', () => {
    const viewportHeight = 548; // 568 minus the 20pt status bar
    const fit = fitBoard({ viewportWidth: 320, viewportHeight, topHeight: TOP, bottomHeight: BOTTOM });
    const available = viewportHeight - chrome - TOP - BOTTOM;
    expect(fit.height).toBeLessThanOrEqual(available);
    expect(fit.width).toBeLessThan(320 - SCREEN.side * 2);
    expect(fit.width).toBeGreaterThanOrEqual(MIN_BOARD_WIDTH);
    expect(fit.overflows).toBe(false);
  });

  it('stops at the smallest usable board and asks to scroll when text is very large', () => {
    const fit = fitBoard({ viewportWidth: 320, viewportHeight: 548, topHeight: 420, bottomHeight: 80 });
    expect(fit.width).toBe(MIN_BOARD_WIDTH);
    expect(fit.overflows).toBe(true);
  });

  it('never grows past the maximum on a tablet', () => {
    const fit = fitBoard({ viewportWidth: 1024, viewportHeight: 1300, topHeight: TOP, bottomHeight: BOTTOM });
    expect(fit.width).toBe(MAX_BOARD_WIDTH);
  });

  it('follows the space as it changes, shrinking as well as growing', () => {
    const tall = fitBoard({ viewportWidth: 390, viewportHeight: 763, topHeight: TOP, bottomHeight: BOTTOM });
    const short = fitBoard({ viewportWidth: 390, viewportHeight: 600, topHeight: TOP, bottomHeight: BOTTOM });
    expect(short.width).toBeLessThan(tall.width);
  });
});
