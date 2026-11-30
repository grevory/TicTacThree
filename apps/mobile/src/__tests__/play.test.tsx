import { renderRouter, screen } from 'expo-router/testing-library';
import { userEvent } from '@testing-library/react-native';
import { SQUARE_NAMES } from '@tictacthree/core';
import Home from '../app/index';
import Play from '../app/play';
import HowToPlay from '../app/how-to-play';

const routes = { index: Home, play: Play, 'how-to-play': HowToPlay };
const open = () => renderRouter(routes, { initialUrl: '/play' });

const at = (index: number) => screen.getByRole('button', { name: new RegExp(`^${SQUARE_NAMES[index]},`) });
const play = async (...indexes: number[]) => {
  for (const i of indexes) await userEvent.press(at(i));
};

describe('game screen', () => {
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

  it('has no Home button for now', async () => {
    await open();
    expect(screen.queryByRole('button', { name: 'Home' })).toBeNull();
  });

  it('plays moves and keeps the cards and status in step', async () => {
    await open();
    await play(4);
    expect(at(4)).toHaveAccessibleName('Center, X');
    expect(screen.getByLabelText('Player 2, O, your turn')).toBeVisible();
    expect(screen.getByRole('heading', { name: "O's turn" })).toBeVisible();
  });

  it('starts a new game from New game, keeping the tally', async () => {
    await open();
    await play(0, 3, 1, 4, 2); // X wins
    expect(screen.getByLabelText('Player 1, X, 1 win')).toBeVisible();
    await userEvent.press(screen.getByRole('button', { name: 'New game' }));
    expect(screen.getAllByRole('button', { name: /, empty$/ })).toHaveLength(9);
    expect(screen.getByRole('heading', { name: "X's turn" })).toBeVisible();
    await play(4, 0, 2, 8, 6); // X wins again
    expect(screen.getByLabelText('Player 1, X, 2 wins')).toBeVisible();
  });

  it('opens How to play from ?', async () => {
    await open();
    await userEvent.press(screen.getByRole('button', { name: 'How to play' }));
    expect(screen).toHavePathname('/how-to-play');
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
});
