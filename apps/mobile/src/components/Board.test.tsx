import { render, screen, userEvent, within } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';
import { colors, pieceColors, SQUARE_NAMES, STRIKE_OPACITY, useMatch } from '@tictacthree/core';
import { Board } from './Board';

/** A board driven by the real shared match logic. */
function Harness({ width }: { width?: number }) {
  const { game, makeMove } = useMatch();
  return <Board game={game} onPlay={makeMove} width={width} />;
}

const at = (index: number) => screen.getByRole('button', { name: new RegExp(`^${SQUARE_NAMES[index]},`) });

const play = async (...indexes: number[]) => {
  for (const i of indexes) await userEvent.press(at(i));
};

describe('Board', () => {
  it('shows nine empty, playable squares in reading order', async () => {
    await render(<Harness />);
    const squares = screen.getAllByRole('button', { name: /, empty$/ });
    expect(squares.map((s) => s.props.accessibilityLabel)).toEqual(SQUARE_NAMES.map((n) => `${n}, empty`));
    squares.forEach((s) => expect(s).toBeEnabled());
  });

  it('places a piece, labels the square and disables it', async () => {
    await render(<Harness />);
    await play(4);
    expect(at(4)).toHaveAccessibleName('Center, X');
    expect(at(4)).toBeDisabled();
    expect(within(at(4)).getByTestId('piece-X', { includeHiddenElements: true })).toBeTruthy();
  });

  it('ignores a press on a filled square', async () => {
    await render(<Harness />);
    await play(4, 4);
    expect(at(4)).toHaveAccessibleName('Center, X');
    // Still O's turn: O's next press lands as O.
    await play(0);
    expect(at(0)).toHaveAccessibleName('Top left, O');
  });

  it("cracks only the current player's oldest piece, once they have three", async () => {
    await render(<Harness />);
    await play(0, 3, 1, 4, 5, 8);
    expect(at(0)).toHaveAccessibleName('Top left, X, leaves on your next move');
    expect(at(3)).toHaveAccessibleName('Middle left, O');
    const opts = { includeHiddenElements: true };
    expect(within(at(0)).queryAllByTestId('piece-crack', opts)).toHaveLength(2);
    expect(within(at(3)).queryAllByTestId('piece-crack', opts)).toHaveLength(0);
  });

  it('removes the oldest piece when a 4th is placed', async () => {
    await render(<Harness />);
    await play(0, 3, 1, 4, 5, 8, 6);
    expect(at(0)).toHaveAccessibleName('Top left, empty');
    expect(at(6)).toHaveAccessibleName('Bottom left, X');
    expect(at(3)).toHaveAccessibleName('Middle left, O, leaves on your next move');
  });

  it('disables every square once the game is won', async () => {
    await render(<Harness />);
    await play(0, 3, 1, 4, 2);
    screen.getAllByRole('button').forEach((s) => expect(s).toBeDisabled());
  });

  it('scales the design proportions to the width it is given', async () => {
    await render(<Harness width={171} />);
    // Half the design width: tiles 49pt tall instead of 98.
    const surfaces = screen.getAllByTestId('lip-surface').map((s) => StyleSheet.flatten(s.props.style));
    expect(surfaces.filter((s) => s.height === 49)).toHaveLength(9);
  });
});

describe('Board once someone wins', () => {
  const surfaceOf = (index: number) =>
    StyleSheet.flatten(within(at(index)).getByTestId('lip-surface', { includeHiddenElements: true }).props.style);

  it("tints the winning line in the winner's colour and leaves the rest", async () => {
    await render(<Harness />);
    await play(1, 0, 4, 2, 7); // X down the middle
    [1, 4, 7].forEach((i) => expect(surfaceOf(i).backgroundColor).toBe(pieceColors.X.win));
    [0, 2, 3].forEach((i) => expect(surfaceOf(i).backgroundColor).toBe(colors.tile));
  });

  it("uses O's tint when O wins", async () => {
    await render(<Harness />);
    await play(0, 3, 1, 4, 8, 5);
    [3, 4, 5].forEach((i) => expect(surfaceOf(i).backgroundColor).toBe(pieceColors.O.win));
  });

  it('draws the strike only once the game is won, hidden from screen readers', async () => {
    await render(<Harness />);
    expect(screen.queryByTestId('strike', { includeHiddenElements: true })).toBeNull();
    await play(1, 0, 4, 2, 7);
    const strike = screen.getByTestId('strike', { includeHiddenElements: true });
    expect(strike).not.toBeVisible();
    expect(strike.props.pointerEvents).toBe('none');
  });

  it('makes the strike see-through as a whole, so the winning pieces show beneath it', async () => {
    await render(<Harness />);
    await play(0, 1, 4, 2, 8); // X corner to corner: the strike runs along the X strokes
    const strike = screen.getByTestId('strike', { includeHiddenElements: true });
    expect(StyleSheet.flatten(strike.props.style).opacity).toBe(STRIKE_OPACITY);
    // The individual lines stay solid, so the lip never shows through the gold.
    expect(screen.getByTestId('strike-line', { includeHiddenElements: true }).props.strokeOpacity).toBeUndefined();
  });

  it('runs the strike down the centre of the middle column, past the outer tiles, as on the canvas', async () => {
    await render(<Harness />); // design width, 342
    await play(1, 0, 4, 2, 7);
    const { x1, y1, x2, y2, strokeWidth } = screen.getByTestId('strike-line', { includeHiddenElements: true }).props;
    // Canvas: x 171, from y 44 to 300, 16 wide.
    expect(x1).toBeCloseTo(171, 0);
    expect(x2).toBeCloseTo(171, 0);
    expect(y1).toBeGreaterThan(30);
    expect(y1).toBeLessThan(63); // starts above the top tile's centre (14 + 49)
    expect(y2).toBeGreaterThan(14 + 49 + 2 * (98 + 6 + 10)); // ends below the bottom tile's centre
    expect(strokeWidth).toBeCloseTo(16, 0);
  });
});

