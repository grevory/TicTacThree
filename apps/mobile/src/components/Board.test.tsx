import { render, screen, userEvent, within } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';
import { SQUARE_NAMES, useMatch } from '@tictacthree/core';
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
