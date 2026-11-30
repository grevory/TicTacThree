import { fireEvent, render, screen, userEvent } from '@testing-library/react-native';
import { StyleSheet, Text } from 'react-native';
import { colors } from '@tictacthree/core';
import { ChunkyButton } from './ChunkyButton';

const surface = () => StyleSheet.flatten(screen.getByTestId('lip-surface').props.style);

describe('ChunkyButton', () => {
  it('is a button named by its label', async () => {
    await render(<ChunkyButton label="New game" />);
    expect(screen.getByRole('button', { name: 'New game' })).toBeVisible();
  });

  it('calls onPress', async () => {
    const onPress = jest.fn();
    await render(<ChunkyButton label="New game" onPress={onPress} />);
    await userEvent.press(screen.getByRole('button', { name: 'New game' }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('sinks while held and comes back up on release', async () => {
    await render(<ChunkyButton variant="go" label="Play again" />);
    const button = screen.getByRole('button', { name: 'Play again' });
    expect(surface().transform).toEqual([{ translateY: 0 }]);
    await fireEvent(button, 'pressIn');
    expect(surface().transform).toEqual([{ translateY: 4 }]);
    await fireEvent(button, 'pressOut');
    expect(surface().transform).toEqual([{ translateY: 0 }]);
  });

  it.each([
    ['go', colors.go, colors.goLip, 60],
    ['primary', colors.button, colors.buttonLip, 52],
    ['icon', colors.button, colors.buttonLip, 48],
    ['close', colors.cardActive, colors.tileLip, 44],
  ] as const)('draws the %s variant in its design colours, at least 44pt tall', async (variant, fill, lipColour, height) => {
    await render(<ChunkyButton variant={variant} label={variant === 'icon' || variant === 'close' ? undefined : 'Go'} accessibilityLabel="Go" />);
    expect(surface().backgroundColor).toBe(fill);
    expect(surface().minHeight).toBe(height);
    expect(surface().minHeight).toBeGreaterThanOrEqual(44);
    expect(StyleSheet.flatten(screen.getByTestId('lip').props.style).backgroundColor).toBe(lipColour);
  });

  it('names an icon button by its accessibility label, not its icon', async () => {
    await render(<ChunkyButton variant="icon" accessibilityLabel="How to play" icon={<Text accessible={false}>?</Text>} />);
    expect(screen.getByRole('button', { name: 'How to play' })).toBeVisible();
  });

  it('reports disabled and ignores presses when disabled', async () => {
    const onPress = jest.fn();
    await render(<ChunkyButton label="New game" disabled onPress={onPress} />);
    const button = screen.getByRole('button', { name: 'New game' });
    expect(button).toBeDisabled();
    await userEvent.press(button);
    expect(onPress).not.toHaveBeenCalled();
  });

  it('passes through toggle state for Sound and Vibration', async () => {
    await render(<ChunkyButton variant="icon" accessibilityLabel="Sound" accessibilityState={{ selected: true }} />);
    expect(screen.getByRole('button', { name: 'Sound' })).toBeSelected();
  });
});
