import { render, screen } from '@testing-library/react-native';
import { processColor } from 'react-native';
import { pieceColors } from '@tictacthree/core';
import { Piece } from './Piece';

/** react-native-svg hands colours to native code as processed integers (0xAARRGGBB). */
const svgColor = (hex: string) => ({ type: 0, payload: processColor(hex) });

describe('Piece', () => {
  it('is hidden from screen readers', async () => {
    await render(<Piece player="X" size={78} />);
    const piece = screen.getByTestId('piece-X', { includeHiddenElements: true });
    expect(piece.props.accessible).toBe(false);
    expect(piece.props.importantForAccessibility).toBe('no-hide-descendants');
    expect(piece.props.accessibilityElementsHidden).toBe(true);
    expect(piece).not.toBeVisible();
  });

  it('draws X as strokes in its colours, with the lip below', async () => {
    await render(<Piece player="X" size={78} />);
    const opts = { includeHiddenElements: true };
    expect(screen.getByTestId('piece-body', opts).props.stroke).toEqual(svgColor(pieceColors.X.fill));
    expect(screen.getByTestId('piece-lip', opts).props.stroke).toEqual(svgColor(pieceColors.X.lip));
    expect(screen.getByTestId('piece-body', opts).props.d).toBeDefined();
  });

  it('draws O as a ring', async () => {
    await render(<Piece player="O" size={78} />);
    const body = screen.getByTestId('piece-body', { includeHiddenElements: true });
    expect(body.props.r).toBe(22);
    expect(body.props.stroke).toEqual(svgColor(pieceColors.O.fill));
  });

  it('has a shine, and a two-stroke crack only when cracked', async () => {
    const opts = { includeHiddenElements: true };
    const { rerender } = await render(<Piece player="O" size={78} />);
    expect(screen.getByTestId('piece-shine', opts)).toBeTruthy();
    expect(screen.queryAllByTestId('piece-crack', opts)).toHaveLength(0);
    await rerender(<Piece player="O" size={78} cracked />);
    expect(screen.queryAllByTestId('piece-crack', opts)).toHaveLength(2);
  });
});
