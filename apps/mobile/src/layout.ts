import { MIN_TOUCH_TARGET } from '@tictacthree/core';
import { boardHeightForWidth, boardWidthForHeight, tileSizeForWidth } from './components/Board';

/** Side padding and spacing on the game screen, from the design (24pt sides at 390 wide). */
export const SCREEN = { side: 24, top: 12, bottom: 16, gap: 20 } as const;

/** Never wider than this, even on tablets. */
export const MAX_BOARD_WIDTH = 460;

/** The smallest board whose tiles still meet the 44pt touch target. */
export const MIN_BOARD_WIDTH = Math.ceil(
  // tileSizeForWidth is linear in width, so solve tile = 44 from its value at width 1.
  MIN_TOUCH_TARGET / tileSizeForWidth(1)
);

interface Space {
  /** The safe-area viewport: the screen minus notches, status bar and home indicator. */
  viewportWidth: number;
  viewportHeight: number;
  /** Measured heights of everything above the board (header, cards, status) and below it. */
  topHeight: number;
  bottomHeight: number;
}

export interface BoardFit {
  width: number;
  height: number;
  /** True when even the smallest usable board doesn't fit, so the screen must scroll. */
  overflows: boolean;
}

/**
 * Sizes the board from the space actually left after the other controls, rather than a fixed share
 * of the window: as large as fits, no larger than MAX_BOARD_WIDTH, and never so small that tiles
 * drop below the touch target. When it can't fit (tiny screens, very large text), the screen scrolls.
 */
export const fitBoard = ({ viewportWidth, viewportHeight, topHeight, bottomHeight }: Space): BoardFit => {
  const availableWidth = viewportWidth - SCREEN.side * 2;
  const availableHeight = viewportHeight - SCREEN.top - SCREEN.bottom - topHeight - bottomHeight - SCREEN.gap * 2;
  const fits = Math.min(availableWidth, boardWidthForHeight(Math.max(availableHeight, 0)), MAX_BOARD_WIDTH);
  const width = Math.floor(Math.max(fits, Math.min(MIN_BOARD_WIDTH, availableWidth)));
  const height = boardHeightForWidth(width);
  return { width, height, overflows: height > availableHeight };
};
