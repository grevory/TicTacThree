import { renderRouter, screen } from 'expo-router/testing-library';
import { userEvent } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { HOW_TO_PLAY_SEEN_KEY } from '@tictacthree/core';
import Home from '../app/index';
import HowToPlay from '../app/how-to-play';
import PlayComputer, { levelFrom } from '../app/play/computer/[level]';
import PlayFriend from '../app/play/friend';
import { resetLaunchCheck } from '../firstLaunch';

const routes = {
  index: Home,
  'how-to-play': HowToPlay,
  'play/friend': PlayFriend,
  'play/computer/[level]': PlayComputer,
};
const open = () => renderRouter(routes, { initialUrl: '/' });
const press = (name: string) => userEvent.press(screen.getByRole('button', { name }));

// A device that has already seen How to play (first launch is covered in firstRun.test).
beforeEach(async () => {
  resetLaunchCheck();
  await AsyncStorage.clear();
  await AsyncStorage.setItem(HOW_TO_PLAY_SEEN_KEY, '2026-11-30T00:00:00.000Z');
});

describe('Home', () => {
  it('is the first screen the app opens to', async () => {
    await open();
    expect(screen).toHavePathname('/');
    expect(screen.getByRole('heading', { name: 'Tic Tac Three' })).toBeVisible();
    expect(screen.getByText('Three pieces each. Your oldest pops off.')).toBeVisible();
  });

  it('offers the computer at Easy or Hard, or a friend, each named in full for screen readers', async () => {
    await open();
    expect(screen.getByRole('heading', { name: 'Play the computer' })).toBeVisible();
    expect(screen.getByRole('button', { name: 'Play the computer, Easy' })).toHaveTextContent('Easy');
    expect(screen.getByRole('button', { name: 'Play the computer, Hard' })).toHaveTextContent('Hard');
    expect(screen.getByRole('button', { name: 'Play a friend' })).toBeVisible();
    expect(screen.getByRole('button', { name: 'How to play' })).toBeVisible();
    expect(screen.getByRole('switch', { name: 'Sound' })).toBeChecked();
    expect(screen.getByRole('switch', { name: 'Vibration' })).toBeChecked();
  });

  it("keeps the picture of a board and the 'or' line away from screen readers", async () => {
    await open();
    expect(screen.queryAllByRole('button', { name: /, (X|O|empty)/ })).toHaveLength(0);
    expect(screen.queryByText('or')).toBeNull(); // hidden, so not found by accessible queries
    expect(screen.getByText('or', { includeHiddenElements: true })).toBeTruthy();
  });

  it.each([
    ['Easy', '/play/computer/easy', 'vs Computer · Easy'],
    ['Hard', '/play/computer/hard', 'vs Computer · Hard'],
  ])('starts a game against the computer on %s', async (level, path, line) => {
    await open();
    await press(`Play the computer, ${level}`);
    expect(screen).toHavePathname(path);
    expect(screen.getByText(line)).toBeVisible();
    expect(screen.getByLabelText('You, X, your turn')).toBeVisible();
    expect(screen.getByLabelText('Computer, O, waiting')).toBeVisible();
  });

  it('starts a game between two people from Play a friend', async () => {
    await open();
    await press('Play a friend');
    expect(screen).toHavePathname('/play/friend');
    expect(screen.getByLabelText('Player 1, X, your turn')).toBeVisible();
  });

  it('comes back from a game with the Home button', async () => {
    await open();
    await press('Play the computer, Easy');
    await press('Home');
    expect(screen).toHavePathname('/');
    expect(screen.getByRole('heading', { name: 'Play the computer' })).toBeVisible();
  });

  it('opens How to play from ?', async () => {
    await open();
    await press('How to play');
    expect(screen).toHavePathname('/how-to-play');
  });
});

describe('levelFrom', () => {
  it.each([
    ['hard', 'hard'],
    ['easy', 'easy'],
    ['HARD', 'easy'],
    ['impossible', 'easy'],
    [undefined, 'easy'],
    [['hard', 'easy'], 'easy'],
  ])('reads %j as %s', (param, level) => expect(levelFrom(param)).toBe(level));
});
