import { render } from '@testing-library/react';
import { Piece } from './Piece';
import { pieceColors } from '@tictacthree/core';

const svgOf = (ui: React.ReactElement) => render(ui).container.querySelector('svg')!;
const part = (svg: SVGElement, name: string) => svg.querySelector(`[data-part="${name}"]`);

describe('Piece', () => {
  it('is hidden from screen readers', () => {
    const svg = svgOf(<Piece player="X" />);
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(svg).toHaveAttribute('focusable', 'false');
  });

  it('draws X as crossed strokes, with its lip below the body', () => {
    const svg = svgOf(<Piece player="X" />);
    expect(svg.querySelectorAll('circle')).toHaveLength(0);
    expect(part(svg, 'body')!.querySelector('path')).toHaveAttribute('stroke', pieceColors.X.fill);
    expect(part(svg, 'lip')!.querySelector('path')).toHaveAttribute('stroke', pieceColors.X.lip);
    expect(part(svg, 'lip')).toHaveAttribute('transform', 'translate(0 6)');
  });

  it('draws O as a ring', () => {
    const svg = svgOf(<Piece player="O" />);
    expect(part(svg, 'body')!.querySelector('circle')).toHaveAttribute('stroke', pieceColors.O.fill);
    expect(part(svg, 'lip')!.querySelector('circle')).toHaveAttribute('stroke', pieceColors.O.lip);
  });

  it('adds a shine to every piece', () => {
    expect(part(svgOf(<Piece player="X" />), 'shine')).toBeInTheDocument();
    expect(part(svgOf(<Piece player="O" />), 'shine')).toBeInTheDocument();
  });

  it('draws the crack only when cracked', () => {
    expect(part(svgOf(<Piece player="O" />), 'crack')).toBeNull();
    expect(part(svgOf(<Piece player="O" cracked />), 'crack')!.querySelectorAll('path')).toHaveLength(2);
  });
});
