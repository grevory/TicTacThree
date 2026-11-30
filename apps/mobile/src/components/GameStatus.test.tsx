import { render, screen } from '@testing-library/react-native';
import { AccessibilityInfo, Platform } from 'react-native';
import { deriveState, newGame } from '@tictacthree/core';
import { GameStatus, statusAnnouncement } from './GameStatus';

describe('GameStatus', () => {
  let announce: jest.SpyInstance;
  const originalOS = Platform.OS;

  beforeEach(() => {
    announce = jest.spyOn(AccessibilityInfo, 'announceForAccessibilityWithOptions').mockImplementation(() => {});
  });
  afterEach(() => {
    announce.mockRestore();
    Platform.OS = originalOS;
  });

  it('shows the headline as a heading, with the hint below', async () => {
    await render(<GameStatus game={newGame()} />);
    expect(screen.getByRole('heading', { name: "X's turn" })).toBeVisible();
    expect(screen.getByText('Get three in a row to win.')).toBeVisible();
  });

  it('shows the win and how it happened', async () => {
    await render(<GameStatus game={deriveState([0, 3, 1, 4, 2])} />);
    expect(screen.getByRole('heading', { name: 'X wins!' })).toBeVisible();
    expect(screen.getByText('Across the top in 5 moves.')).toBeVisible();
  });

  it('does not announce on first render', async () => {
    Platform.OS = 'ios';
    await render(<GameStatus game={newGame()} />);
    expect(announce).not.toHaveBeenCalled();
  });

  it('announces the headline and hint together on iOS when they change', async () => {
    Platform.OS = 'ios';
    const { rerender } = await render(<GameStatus game={newGame()} />);
    await rerender(<GameStatus game={deriveState([4])} />);
    expect(announce).toHaveBeenCalledTimes(1);
    expect(announce).toHaveBeenCalledWith("O's turn. Get three in a row to win.", { queue: true });

    await rerender(<GameStatus game={deriveState([0, 3, 1, 4, 2])} />);
    expect(announce).toHaveBeenLastCalledWith('X wins! Across the top in 5 moves.', { queue: true });
  });

  it('does not announce when nothing it says has changed', async () => {
    Platform.OS = 'ios';
    // Two different games with the same headline and hint.
    const { rerender } = await render(<GameStatus game={deriveState([4, 0])} />);
    await rerender(<GameStatus game={deriveState([2, 6])} />);
    expect(announce).not.toHaveBeenCalled();
  });

  it('relies on a polite live region on Android instead of announcing', async () => {
    Platform.OS = 'android';
    const { rerender } = await render(<GameStatus game={newGame()} />);
    expect(screen.getByTestId('game-status').props.accessibilityLiveRegion).toBe('polite');
    await rerender(<GameStatus game={deriveState([4])} />);
    expect(announce).not.toHaveBeenCalled();
  });

  it('builds the announcement from the shared core text', () => {
    expect(statusAnnouncement(deriveState([0, 3, 1, 4, 5, 8]))).toBe(
      "X's turn. Place a piece and your cracked X pops off."
    );
  });
});
