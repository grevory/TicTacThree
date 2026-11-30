/**
 * Everything the game says, to sighted players and screen readers alike, as pure functions of the game.
 * Shared by the web and Expo apps so both read out exactly the same words.
 */
import { MAX_PIECES, type Game } from './rules';

/** Square names, 0-8, as a person would say them. */
export const SQUARE_NAMES = [
  'Top left', 'Top middle', 'Top right',
  'Middle left', 'Center', 'Middle right',
  'Bottom left', 'Bottom middle', 'Bottom right',
] as const;

export const squareName = (index: number): string => SQUARE_NAMES[index];

/**
 * The square holding the current player's oldest piece, once they have 3 on the board:
 * it pops off when they place their next piece, so it is drawn cracked. Null otherwise.
 */
export const doomedSquare = (game: Game): number | null => {
  if (game.winner) return null;
  const mine = game.pieces[game.current];
  return mine.length === MAX_PIECES ? mine[0] : null;
};

/** Screen-reader name for a square, e.g. "Top left, X, leaves on your next move". */
export const squareLabel = (game: Game, index: number): string => {
  const piece = game.board[index];
  if (!piece) return `${squareName(index)}, empty`;
  if (doomedSquare(game) === index) return `${squareName(index)}, ${piece}, leaves on your next move`;
  return `${squareName(index)}, ${piece}`;
};

/** The big line above the board. */
export const headline = (game: Game): string =>
  game.winner ? `${game.winner} wins!` : `${game.current}'s turn`;

const LINE_NAMES: Record<string, string> = {
  '0,1,2': 'Across the top',
  '3,4,5': 'Straight across the middle',
  '6,7,8': 'Along the bottom',
  '0,3,6': 'Down the left side',
  '1,4,7': 'Straight down the middle',
  '2,5,8': 'Down the right side',
  '0,4,8': 'Corner to corner',
  '2,4,6': 'Corner to corner',
};

/** How the game was won, e.g. "Straight down the middle in 14 moves." Null while playing. */
export const describeWin = (game: Game): string | null =>
  game.line ? `${LINE_NAMES[game.line.join(',')]} in ${game.moves.length} moves.` : null;

/** The smaller line under the headline: what happens on this turn, or how the game was won. */
export const hint = (game: Game): string => {
  const win = describeWin(game);
  if (win) return win;

  const placed = game.pieces[game.current].length;
  if (placed === MAX_PIECES) return `Place a piece and your cracked ${game.current} pops off.`;
  if (placed === MAX_PIECES - 1) return 'One more piece, then your oldest starts popping off.';
  if (placed === MAX_PIECES - 2) return 'Two more pieces, then your oldest starts popping off.';
  return 'Get three in a row to win.';
};

/** Copy for the How to play sheet. */
export const HOW_TO_PLAY = {
  title: 'How to play',
  rules: [
    'Take turns placing pieces on empty squares. Get three in a row to win.',
    'You can have only 3 pieces on the board. Once you have 3, your oldest one cracks, and it pops off when you place your next piece.',
  ],
  tipTitle: 'Strategy tip',
  tip: "A line that uses your cracked piece breaks on your next turn. Watch your opponent's oldest piece too: the square it leaves behind opens up.",
  close: 'Got it',
  reopenHint: 'Open this again any time with the ? button.',
} as const;
