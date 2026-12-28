import { renderRouter, screen } from 'expo-router/testing-library';
import { act, fireEvent } from '@testing-library/react-native';
import { AccessibilityInfo } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { computer, HOW_TO_PLAY_SEEN_KEY, SQUARE_NAMES, type Level } from '@tictacthree/core';
import HowToPlay from '../app/how-to-play';
import { resetLaunchCheck } from '../firstLaunch';
import { GameScreen } from '../screens/GameScreen';
import { COMPUTER_DELAY_MS } from '../useComputerTurn';

jest.mock('expo-haptics', () => ({
  impactAsync: jest.fn(() => Promise.resolve()),
  notificationAsync: jest.fn(() => Promise.resolve()),
  ImpactFeedbackStyle: { Light: 'light', Medium: 'medium' },
  NotificationFeedbackType: { Success: 'success' },
}));

/** The computer's dice: always the first of its options, so its moves are predictable. */
const first = () => 0;

const open = (level: Level = 'easy') =>
  renderRouter(
    { index: () => <GameScreen mode={computer(level)} random={first} />, 'how-to-play': HowToPlay },
    { initialUrl: '/' }
  );

const square = (index: number) => screen.getByRole('button', { name: new RegExp(`^${SQUARE_NAMES[index]},`) });
const tap = async (index: number) => {
  await fireEvent.press(square(index));
};
const wait = (ms: number) => act(() => jest.advanceTimersByTime(ms));
const pieces = (piece: 'X' | 'O') => screen.queryAllByRole('button', { name: new RegExp(`, ${piece}(,|$)`) }).length;

beforeEach(async () => {
  resetLaunchCheck();
  await AsyncStorage.clear();
  await AsyncStorage.setItem(HOW_TO_PLAY_SEEN_KEY, '2026-11-30T00:00:00.000Z');
  jest.useFakeTimers();
});
afterEach(() => jest.useRealTimers());

describe('playing the computer', () => {
  it('starts with you, as X, against the computer', async () => {
    await open();
    expect(screen.getByLabelText('You, X, your turn')).toBeVisible();
    expect(screen.getByLabelText('Computer, O, waiting')).toBeVisible();
    expect(screen.getByRole('heading', { name: 'Your turn' })).toBeVisible();
  });

  it('thinks for a moment after your move, with the board locked, then plays', async () => {
    await open();
    await tap(4);
    expect(screen.getByRole('heading', { name: "Computer's turn" })).toBeVisible();
    expect(screen.getByLabelText('Computer, O, thinking')).toBeVisible();
    expect(square(0)).toHaveAccessibleName("Top left, empty, computer's turn");
    expect(square(0)).toBeDisabled();

    await wait(COMPUTER_DELAY_MS - 1);
    expect(pieces('O')).toBe(0);
    await wait(1);
    expect(pieces('O')).toBe(1);
    expect(screen.getByRole('heading', { name: 'Your turn' })).toBeVisible();
    expect(square(1)).toBeEnabled();
  });

  it('ignores taps while it thinks', async () => {
    await open();
    await tap(4);
    await tap(0);
    await tap(8);
    expect(pieces('X')).toBe(1);
    expect(pieces('O')).toBe(0);
  });

  it('tells screen readers where it played', async () => {
    const announce = jest.spyOn(AccessibilityInfo, 'announceForAccessibilityWithOptions');
    await open();
    await tap(4);
    await wait(COMPUTER_DELAY_MS);
    // Easy, with the dice at 0, takes the first empty square.
    expect(announce).toHaveBeenLastCalledWith(
      'Computer played top left. Your turn. Two more pieces, then your oldest starts popping off.',
      { queue: true }
    );
  });

  it('drops a move it was thinking about when you start a new game, then opens game 2 itself', async () => {
    await open();
    await tap(4);
    await fireEvent.press(screen.getByRole('button', { name: 'New game' }));
    // Game 2: the computer is X and goes first.
    expect(screen.getByLabelText('Computer, X, thinking')).toBeVisible();
    expect(pieces('X') + pieces('O')).toBe(0);
    await wait(COMPUTER_DELAY_MS);
    expect(pieces('X')).toBe(1);
    expect(pieces('O')).toBe(0);
    expect(screen.getByLabelText('You, O, your turn')).toBeVisible();
  });

  it('on Hard, blocks the line you are about to finish', async () => {
    await open('hard');
    await wait(1); // the solved table is built as the screen opens
    await tap(0);
    await wait(COMPUTER_DELAY_MS);
    // Whatever Hard answered, take another square on the top row if it's free, else the left column.
    const topFree = square(1).props.accessibilityLabel.endsWith('empty') && square(2).props.accessibilityLabel.endsWith('empty');
    const [second, threat] = topFree ? [1, 2] : [3, 6];
    await tap(second);
    await wait(COMPUTER_DELAY_MS);
    expect(square(threat)).toHaveAccessibleName(`${SQUARE_NAMES[threat]}, O`);
  });
});
