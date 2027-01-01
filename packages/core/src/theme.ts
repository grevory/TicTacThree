/**
 * Design tokens from the "Tic Tac Three: chunky toy" design canvas, shared by web (Tailwind) and
 * mobile (NativeWind). Depth is always a solid "lip" under a surface, never a blurred shadow, so it
 * renders the same on iOS, Android and web.
 */
export const colors = {
  /** Screen background. White text 6.7:1. */
  ground: '#5B3FD9',
  /** The board tray. */
  tray: '#3B23A6',
  trayLip: '#2A1880',
  /** Board squares. */
  tile: '#FFF8EE',
  tileLip: '#D9C7AE',
  /** Main text on light surfaces. */
  ink: '#24145F',
  /** Secondary text on light surfaces. */
  inkSoft: '#5B4F94',
  /** Text on the ground. */
  onGround: '#FFFFFF',
  /** Secondary text on the ground and on the waiting card. */
  onGroundSoft: '#E4DEFF',

  x: '#0B8A6B',
  xLip: '#06604A',
  o: '#D63A6E',
  oLip: '#9C1F4B',

  /** Gold: Play again, the win headline, the strike and the crown. */
  go: '#FFC93C',
  goLip: '#D99A00',

  /** Tiles in X's winning line. */
  xWin: '#DDF7EC',
  xWinLip: '#A8E6CC',
  /** Tiles in O's winning line. Not on the canvas: chosen to match X's tint (O on it 3.9:1). */
  oWin: '#FDEAF1',
  oWinLip: '#F2B8CD',

  /** The thin "or" line on Home, between the computer's buttons and Play a friend. Decorative. */
  divider: '#8C76EC',

  /** Small square buttons (Home, ?, Sound, Vibration) and New game. */
  button: '#6E55E3',
  buttonLip: '#4A31BE',

  /** The player card whose turn it is. */
  cardActive: '#FFFFFF',
  cardActiveLip: '#C9BEF5',
  /** The waiting player's card. */
  cardIdle: '#4A31BE',
  cardIdleLip: '#2A1880',

  /** Highlight stroke on pieces (used at 50% opacity) and the crack. */
  shine: '#FFFFFF',

  confetti: ['#FFC93C', '#FFFFFF', '#7FE3C3', '#FF9CC0'],
} as const;

export const pieceColors = {
  X: { fill: colors.x, lip: colors.xLip, win: colors.xWin, winLip: colors.xWinLip },
  O: { fill: colors.o, lip: colors.oLip, win: colors.oWin, winLip: colors.oWinLip },
} as const;

export const fonts = {
  /** Headlines (700) and buttons and names (600). */
  display: 'Fredoka',
  /** Hints and body text (700). */
  body: 'Nunito',
} as const;

/** Corner radii in px, at the design's 390-wide phone size. */
export const radii = { tile: 22, tray: 34, card: 20, button: 18, iconButton: 16 } as const;

/**
 * Lip depth in px: resting, and while pressed (the surface also moves down by the difference).
 * Tiles, cards and gold buttons use `rest`, small buttons `small`, and the board tray `tray`.
 */
export const lip = { rest: 6, pressed: 2, small: 5, tray: 10 } as const;

/** Motion specs. All of it is skipped under Reduce Motion, except that the crack stays visible. */
export const motion = {
  drop: { durationMs: 220, scale: [0.6, 1.08, 1] },
  pop: { durationMs: 300, chips: 6 },
  wobble: { periodMs: 1800, degrees: [-8, 7, -5, 3] },
  pulse: { periodMs: 1400, scale: 1.06 },
} as const;

/** Smallest touch target, in px / pt. */
export const MIN_TOUCH_TARGET = 44;
