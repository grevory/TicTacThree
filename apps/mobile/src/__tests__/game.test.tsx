import { renderRouter, screen } from 'expo-router/testing-library';
import { act, fireEvent, userEvent } from '@testing-library/react-native';
import { AccessibilityInfo, StyleSheet } from 'react-native';
import * as Haptics from 'expo-haptics';
import { createAudioPlayer } from 'expo-audio';
import { MIN_BOARD_WIDTH, SCREEN } from '../layout';

jest.mock('expo-haptics', () => ({
  impactAsync: jest.fn(() => Promise.resolve()),
  notificationAsync: jest.fn(() => Promise.resolve()),
  ImpactFeedbackStyle: { Light: 'light', Medium: 'medium' },
  NotificationFeedbackType: { Success: 'success' },
}));
import AsyncStorage from '@react-native-async-storage/async-storage';
import { HOW_TO_PLAY_SEEN_KEY, SQUARE_NAMES } from '@tictacthree/core';
import Home from '../app/index';
import HowToPlay from '../app/how-to-play';
import PlayFriend from '../app/play/friend';
import { resetLaunchCheck } from '../firstLaunch';

const routes = { index: Home, 'how-to-play': HowToPlay, 'play/friend': PlayFriend };
/** A game between two people, opened straight from its address. */
const open = () => renderRouter(routes, { initialUrl: '/play/friend' });

// A device that has already seen How to play, so it doesn't open by itself (see firstRun.test).
beforeEach(async () => {
  resetLaunchCheck();
  await AsyncStorage.clear();
  await AsyncStorage.setItem(HOW_TO_PLAY_SEEN_KEY, '2026-11-30T00:00:00.000Z');
});

const at = (index: number) => screen.getByRole('button', { name: new RegExp(`^${SQUARE_NAMES[index]},`) });
const play = async (...indexes: number[]) => {
  for (const i of indexes) await userEvent.press(at(i));
};

describe('game screen', () => {
  it('opens a game between two people at /play/friend', async () => {
    await open();
    expect(screen).toHavePathname('/play/friend');
    expect(screen.getByRole('heading', { name: "X's turn" })).toBeVisible();
    expect(screen.queryByText(/vs Computer/)).toBeNull();
  });

  it('lays out the header, player cards, status, board and bottom bar', async () => {
    await open();
    expect(screen.getByText('Tic Tac Three')).toBeVisible();
    expect(screen.getByRole('button', { name: 'How to play' })).toBeVisible();
    expect(screen.getByLabelText('Player 1, X, your turn')).toBeVisible();
    expect(screen.getByLabelText('Player 2, O, waiting')).toBeVisible();
    expect(screen.getByRole('heading', { name: "X's turn" })).toBeVisible();
    expect(screen.getAllByRole('button', { name: /, empty$/ })).toHaveLength(9);
    expect(screen.getByRole('button', { name: 'New game' })).toBeVisible();
  });

  it('goes Home from the Home button, and a new game from there starts the tally again', async () => {
    await open();
    await play(0, 3, 1, 4, 2); // X wins
    expect(screen.getByLabelText('Player 1, X, 1 win')).toBeVisible();
    await userEvent.press(screen.getByRole('button', { name: 'Home' }));
    expect(screen).toHavePathname('/');
    await userEvent.press(screen.getByRole('button', { name: 'Play a friend' }));
    expect(screen).toHavePathname('/play/friend');
    await play(0, 3, 1, 4, 2);
    expect(screen.getByLabelText('Player 1, X, 1 win')).toBeVisible();
  });

  it('plays moves and keeps the cards and status in step', async () => {
    await open();
    await play(4);
    expect(at(4)).toHaveAccessibleName('Center, X');
    expect(screen.getByLabelText('Player 2, O, your turn')).toBeVisible();
    expect(screen.getByRole('heading', { name: "O's turn" })).toBeVisible();
  });

  it('starts over from New game mid-game', async () => {
    await open();
    await play(4, 0);
    await userEvent.press(screen.getByRole('button', { name: 'New game' }));
    expect(screen.getAllByRole('button', { name: /, empty$/ })).toHaveLength(9);
    expect(screen.getByRole('heading', { name: "X's turn" })).toBeVisible();
  });

  it('opens How to play from ?', async () => {
    await open();
    await userEvent.press(screen.getByRole('button', { name: 'How to play' }));
    expect(screen).toHavePathname('/how-to-play');
  });

  it('remembers a Sound or Vibration choice on the next launch', async () => {
    await open();
    await userEvent.press(screen.getByRole('switch', { name: 'Sound' }));
    expect(screen.getByRole('switch', { name: 'Sound' })).not.toBeChecked();
    await screen.unmount();

    await open();
    await act(async () => {
      for (let i = 0; i < 10; i++) await Promise.resolve();
    });
    expect(screen.getByRole('switch', { name: 'Sound' })).not.toBeChecked();
    expect(screen.getByRole('switch', { name: 'Vibration' })).toBeChecked();
  });

  it('taps the phone when a piece drops in, and not once Vibration is off', async () => {
    const impact = Haptics.impactAsync as jest.Mock;
    impact.mockClear();
    await open();
    await play(4);
    expect(impact).toHaveBeenCalledWith('light');

    impact.mockClear();
    await userEvent.press(screen.getByRole('switch', { name: 'Vibration' }));
    await play(0);
    expect(impact).not.toHaveBeenCalled();
  });

  it("taps on the first move straight away, however recently an earlier game screen tapped", async () => {
    // Regression: haptics were shared app-wide, so a tap just before (on CI, the previous test's)
    // pushed this screen's first tap into a delay and the check ran before it fired.
    const impact = Haptics.impactAsync as jest.Mock;
    await open();
    await play(4);
    await screen.unmount();

    impact.mockClear();
    await open();
    await play(4);
    expect(impact).toHaveBeenCalledWith('light');
  });

  it('plays the drop sound for a move, and not once Sound is off', async () => {
    await open();
    // The app loads drop, pop and win (in that order) when the game screen appears.
    const loaded = (createAudioPlayer as jest.Mock).mock.results.map((r) => r.value);
    const drop = loaded[0];
    drop.play.mockClear();

    await play(4);
    expect(drop.play).toHaveBeenCalledTimes(1);

    drop.play.mockClear();
    await userEvent.press(screen.getByRole('switch', { name: 'Sound' }));
    await play(0);
    expect(drop.play).not.toHaveBeenCalled();
  });

  it.each(['Sound', 'Vibration'])('has a %s switch that starts on and turns off', async (name) => {
    await open();
    const toggle = screen.getByRole('switch', { name });
    expect(toggle).toBeChecked();
    await userEvent.press(toggle);
    expect(screen.getByRole('switch', { name })).not.toBeChecked();
    await userEvent.press(screen.getByRole('switch', { name }));
    expect(screen.getByRole('switch', { name })).toBeChecked();
  });

  describe('once someone wins', () => {
    let focus: jest.SpyInstance;
    beforeEach(() => {
      focus = jest.spyOn(AccessibilityInfo, 'sendAccessibilityEvent').mockImplementation(() => {});
    });
    afterEach(() => focus.mockRestore());

    it('shows the win, tally and crown, with Play again in place of the bottom bar', async () => {
      await open();
      await play(0, 3, 1, 4, 2);
      expect(screen.getByRole('heading', { name: 'X wins!' })).toBeVisible();
      expect(screen.getByText('Across the top in 5 moves.')).toBeVisible();
      expect(screen.getByLabelText('Player 1, X, 1 win')).toBeVisible();
      expect(screen.getByRole('button', { name: 'Play again' })).toBeVisible();
      expect(screen.queryByRole('button', { name: 'New game' })).toBeNull();
      expect(screen.queryByRole('switch', { name: 'Sound' })).toBeNull();
    });

    it('moves screen-reader focus to Play again', async () => {
      await open();
      await play(0, 3, 1, 4, 2);
      expect(focus).toHaveBeenCalledWith(expect.anything(), 'focus');
    });

    it('throws confetti that screen readers skip', async () => {
      await open();
      expect(screen.queryByTestId('confetti', { includeHiddenElements: true })).toBeNull();
      await play(0, 3, 1, 4, 2);
      const confetti = screen.getByTestId('confetti', { includeHiddenElements: true });
      expect(confetti).not.toBeVisible();
      expect(confetti.props.pointerEvents).toBe('none');
    });

    it('starts the next game from Play again, keeping the tally', async () => {
      await open();
      await play(0, 3, 1, 4, 2);
      await userEvent.press(screen.getByRole('button', { name: 'Play again' }));
      expect(screen.getAllByRole('button', { name: /, empty$/ })).toHaveLength(9);
      expect(screen.getByRole('button', { name: 'New game' })).toBeVisible();
      await play(4, 0, 2, 8, 6); // X wins again, corner to corner
      expect(screen.getByLabelText('Player 1, X, 2 wins')).toBeVisible();
    });
  });

  describe('fitting the screen', () => {
    const layout = async (testID: string, width: number, height: number) =>
      fireEvent(screen.getByTestId(testID), 'layout', { nativeEvent: { layout: { x: 0, y: 0, width, height } } });
    /** The board is the only lipped box given an explicit width. */
    const boardWidth = () =>
      screen
        .getAllByTestId('lip-box', { includeHiddenElements: true })
        .map((b) => StyleSheet.flatten(b.props.style).width)
        .find((w) => typeof w === 'number');

    it('shrinks the board into the space left on a 320×568 phone, without scrolling', async () => {
      await open();
      await layout('game-scroll', 320, 548); // 568 minus the status bar
      await layout('game-top', 272, 244);
      await layout('game-bottom', 272, 57);
      const available = 548 - SCREEN.top - SCREEN.bottom - SCREEN.gap * 2 - 244 - 57;
      const width = boardWidth()!;
      expect(width).toBeLessThan(272);
      expect((width * 370) / 342).toBeLessThanOrEqual(available);
      expect(screen.getByTestId('game-scroll').props.scrollEnabled).toBe(false);
    });

    it('keeps the smallest usable board and scrolls, rather than clipping, with very large text', async () => {
      await open();
      await layout('game-scroll', 320, 548);
      await layout('game-top', 272, 430);
      await layout('game-bottom', 272, 90);
      expect(boardWidth()).toBe(MIN_BOARD_WIDTH);
      expect(screen.getByTestId('game-scroll').props.scrollEnabled).toBe(true);
    });

    it('fills the width on a roomy phone', async () => {
      await open();
      await layout('game-scroll', 390, 763);
      await layout('game-top', 342, 244);
      await layout('game-bottom', 342, 57);
      expect(boardWidth()).toBe(342);
    });
  });
});

