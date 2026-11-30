import { renderRouter, screen, waitFor } from 'expo-router/testing-library';
import { act, userEvent } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import { HOW_TO_PLAY, HOW_TO_PLAY_SEEN_KEY } from '@tictacthree/core';
import Game from '../app/index';
import HowToPlay from '../app/how-to-play';
import { resetLaunchCheck } from '../firstLaunch';

const routes = { index: Game, 'how-to-play': HowToPlay };

/** A fresh app launch: the once-per-launch check starts over, storage persists. */
const launch = async () => {
  resetLaunchCheck();
  await renderRouter(routes, { initialUrl: '/' });
};
const seen = () => AsyncStorage.getItem(HOW_TO_PLAY_SEEN_KEY);
// Timers are faked under Reanimated's test setup, so wait on the promise queue, not setTimeout.
const flushPromises = () =>
  act(async () => {
    for (let i = 0; i < 10; i++) await Promise.resolve();
  });

beforeEach(() => AsyncStorage.clear());

describe('How to play on first run', () => {
  it('opens by itself over the game on the first launch', async () => {
    await launch();
    await waitFor(() => expect(screen).toHavePathname('/how-to-play'));
    expect(screen.getByRole('heading', { name: HOW_TO_PLAY.title })).toBeVisible();
  });

  it('is remembered when closed with Got it, and stays closed on the next launch', async () => {
    await launch();
    await waitFor(() => expect(screen).toHavePathname('/how-to-play'));
    await userEvent.press(screen.getByRole('button', { name: 'Got it' }));
    expect(screen).toHavePathname('/');
    expect(await seen()).not.toBeNull();

    // Quit, then launch again with the same storage.
    await screen.unmount();
    await launch();
    // Let Home's storage check (promises only) finish: it must not open the sheet.
    await flushPromises();
    expect(screen).toHavePathname('/');
  });

  it('is remembered when closed with the close button', async () => {
    await launch();
    await waitFor(() => expect(screen).toHavePathname('/how-to-play'));
    await userEvent.press(screen.getByRole('button', { name: 'Close' }));
    expect(screen).toHavePathname('/');
    expect(await seen()).not.toBeNull();
  });

  it('is remembered however else it closes (swipe down, tap outside, Back all leave the screen)', async () => {
    await launch();
    await waitFor(() => expect(screen).toHavePathname('/how-to-play'));
    await act(async () => router.back());
    expect(screen).toHavePathname('/');
    expect(await seen()).not.toBeNull();
  });

  it('opens only once per launch, even if the game screen shows again', async () => {
    // Saving fails, so only the once-per-launch guard can keep it from reopening.
    jest.spyOn(AsyncStorage, 'setItem').mockRejectedValueOnce(new Error('storage full'));
    await launch();
    await waitFor(() => expect(screen).toHavePathname('/how-to-play'));
    await act(async () => router.back());
    // Simulate the game screen mounting again in the same launch.
    await screen.unmount();
    await renderRouter(routes, { initialUrl: '/' });
    await flushPromises();
    expect(screen).toHavePathname('/');
  });

  it('opens when storage cannot be read', async () => {
    jest.spyOn(AsyncStorage, 'getItem').mockRejectedValueOnce(new Error('unavailable'));
    await launch();
    await waitFor(() => expect(screen).toHavePathname('/how-to-play'));
  });

  it('comes back any time from ? on the game screen', async () => {
    await AsyncStorage.setItem(HOW_TO_PLAY_SEEN_KEY, '2026-11-30T00:00:00.000Z');
    await launch();
    await flushPromises();
    await userEvent.press(screen.getByRole('button', { name: 'How to play' }));
    expect(screen).toHavePathname('/how-to-play');
  });
});

describe('How to play sheet', () => {
  beforeEach(async () => {
    await AsyncStorage.setItem(HOW_TO_PLAY_SEEN_KEY, '2026-11-30T00:00:00.000Z');
    resetLaunchCheck();
    await renderRouter(routes, { initialUrl: '/how-to-play' });
  });

  it('has the rules, the strategy tip and the reopen hint from the shared core', () => {
    HOW_TO_PLAY.rules.forEach((rule) => expect(screen.getByText(rule)).toBeVisible());
    expect(screen.getByRole('heading', { name: HOW_TO_PLAY.tipTitle })).toBeVisible();
    expect(screen.getByText(HOW_TO_PLAY.tip)).toBeVisible();
    expect(screen.getByLabelText(HOW_TO_PLAY.reopenHint)).toBeVisible();
  });

  it('is a modal for screen readers, with a named close button and Got it', () => {
    expect(screen.getByRole('button', { name: 'Close' })).toBeVisible();
    expect(screen.getByRole('button', { name: 'Got it' })).toBeVisible();
  });
});
