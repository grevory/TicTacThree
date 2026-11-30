import { deriveState, LINES, newGame } from './rules';
import { describeWin, doomedSquare, headline, hint, HOW_TO_PLAY, squareLabel, squareName } from './display';

describe('squareName', () => {
  it.each([
    [0, 'Top left'], [1, 'Top middle'], [2, 'Top right'],
    [3, 'Middle left'], [4, 'Center'], [5, 'Middle right'],
    [6, 'Bottom left'], [7, 'Bottom middle'], [8, 'Bottom right'],
  ])('names square %i "%s"', (index, name) => {
    expect(squareName(index)).toBe(name);
  });
});

describe('doomedSquare', () => {
  it('is null while the current player has fewer than 3 pieces', () => {
    expect(doomedSquare(newGame())).toBeNull();
    expect(doomedSquare(deriveState([0, 3, 1, 4]))).toBeNull();
  });

  it("is the current player's oldest square once they have 3", () => {
    expect(doomedSquare(deriveState([0, 3, 1, 4, 5, 8]))).toBe(0); // X to play, X: 0, 1, 5
    expect(doomedSquare(deriveState([0, 3, 1, 4, 5, 8, 6]))).toBe(3); // O to play, O: 3, 4, 8
  });

  it("ignores the waiting player's oldest piece", () => {
    // X has 3 pieces but it's O's turn, and O has only 2.
    expect(doomedSquare(deriveState([0, 3, 1, 4, 5]))).toBeNull();
  });

  it('is null once the game is won', () => {
    expect(doomedSquare(deriveState([6, 0, 1, 2, 4, 3, 7]))).toBeNull();
  });
});

describe('squareLabel', () => {
  const game = deriveState([0, 3, 1, 4, 5, 8]); // X to play, X: 0, 1, 5 (0 is doomed), O: 3, 4, 8

  it.each([
    [0, 'Top left, X, leaves on your next move'],
    [1, 'Top middle, X'],
    [2, 'Top right, empty'],
    [3, 'Middle left, O'],
    [4, 'Center, O'],
    [5, 'Middle right, X'],
    [8, 'Bottom right, O'],
  ])('labels square %i "%s"', (index, label) => {
    expect(squareLabel(game, index)).toBe(label);
  });
});

describe('headline', () => {
  it.each([
    ['X to play', [], "X's turn"],
    ['O to play', [4], "O's turn"],
    ['X won', [0, 3, 1, 4, 2], 'X wins!'],
    ['O won', [0, 3, 1, 4, 8, 5], 'O wins!'],
  ])('%s', (_name, moves, text) => {
    expect(headline(deriveState(moves))).toBe(text);
  });
});

describe('describeWin', () => {
  it('is null while playing', () => {
    expect(describeWin(deriveState([0, 3]))).toBeNull();
  });

  it.each([
    ['top row', [0, 3, 1, 4, 2], 'Across the top in 5 moves.'],
    ['middle row', [3, 0, 4, 1, 5], 'Straight across the middle in 5 moves.'],
    ['bottom row', [6, 0, 7, 1, 8], 'Along the bottom in 5 moves.'],
    ['left column', [0, 1, 3, 2, 6], 'Down the left side in 5 moves.'],
    ['middle column', [6, 0, 1, 2, 4, 3, 7], 'Straight down the middle in 7 moves.'],
    ['right column', [2, 0, 5, 1, 8], 'Down the right side in 5 moves.'],
    ['main diagonal', [0, 1, 4, 2, 8], 'Corner to corner in 5 moves.'],
    ['anti diagonal', [2, 0, 4, 1, 6], 'Corner to corner in 5 moves.'],
  ])('describes a win on the %s', (_name, moves, text) => {
    expect(describeWin(deriveState(moves))).toBe(text);
  });

  it('has a description for every line', () => {
    LINES.forEach((line) => {
      // Fake a won game on this line; only `line` and `moves` are read.
      const game = { ...newGame(), line, moves: [0, 0, 0, 0, 0] };
      expect(describeWin(game)).toMatch(/^[A-Z].+ in 5 moves\.$/);
      expect(describeWin(game)).not.toMatch(/undefined/);
    });
  });
});

describe('hint', () => {
  it.each([
    ['first move', [], 'Get three in a row to win.'],
    ["O's first move", [4], 'Get three in a row to win.'],
    ['1 piece down', [4, 0], 'Two more pieces, then your oldest starts popping off.'],
    ['2 pieces down', [4, 0, 2, 6], 'One more piece, then your oldest starts popping off.'],
    ['3 pieces down, X', [0, 3, 1, 4, 5, 8], 'Place a piece and your cracked X pops off.'],
    ['3 pieces down, O', [0, 3, 1, 4, 5, 8, 6], 'Place a piece and your cracked O pops off.'],
    ['won', [0, 3, 1, 4, 2], 'Across the top in 5 moves.'],
  ])('%s', (_name, moves, text) => {
    expect(hint(deriveState(moves))).toBe(text);
  });
});

describe('HOW_TO_PLAY', () => {
  it('tells the player how to open it again', () => {
    expect(HOW_TO_PLAY.reopenHint).toBe('Open this again any time with the ? button.');
  });

  it('describes the cracked piece, not the old fading', () => {
    const all = [...HOW_TO_PLAY.rules, HOW_TO_PLAY.tip].join(' ');
    expect(all).toMatch(/crack/);
    expect(all).not.toMatch(/fade|faint/);
  });
});
