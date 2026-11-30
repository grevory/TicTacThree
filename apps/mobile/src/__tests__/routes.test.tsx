import { renderRouter, screen } from 'expo-router/testing-library';
import { userEvent } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { HOW_TO_PLAY_SEEN_KEY } from '@tictacthree/core';
import { resetLaunchCheck } from '../firstLaunch';
import Home from '../app/index';
import Play from '../app/play';
import HowToPlay from '../app/how-to-play';

const routes = { index: Home, play: Play, 'how-to-play': HowToPlay };

describe('routes', () => {
  // A device that has already seen How to play, so it doesn't open by itself (see firstRun.test).
  beforeEach(async () => {
    resetLaunchCheck();
    await AsyncStorage.clear();
    await AsyncStorage.setItem(HOW_TO_PLAY_SEEN_KEY, '2026-11-30T00:00:00.000Z');
  });

  it('opens on Home', async () => {
    await renderRouter(routes, { initialUrl: '/' });
    expect(screen).toHavePathname('/');
    expect(screen.getByRole('heading', { name: 'Tic Tac Three' })).toBeVisible();
  });

  it('goes to the game from Play on this phone, where the shared core says whose turn it is', async () => {
    await renderRouter(routes, { initialUrl: '/' });
    await userEvent.press(screen.getByRole('button', { name: 'Play on this phone' }));
    expect(screen).toHavePathname('/play');
    expect(screen.getByRole('heading', { name: "X's turn" })).toBeVisible();
    expect(screen.getByText('Get three in a row to win.')).toBeVisible();
  });

  it('opens How to play and closes it with Got it', async () => {
    await renderRouter(routes, { initialUrl: '/' });
    await userEvent.press(screen.getByRole('button', { name: 'How to play' }));
    expect(screen).toHavePathname('/how-to-play');
    expect(screen.getByRole('heading', { name: 'How to play' })).toBeVisible();

    await userEvent.press(screen.getByRole('button', { name: 'Got it' }));
    expect(screen).toHavePathname('/');
  });
});
