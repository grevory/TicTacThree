import { render, screen, waitFor } from '@testing-library/react';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import { HOW_TO_PLAY_SEEN_KEY, SQUARE_NAMES } from '@tictacthree/core';
import App from './App';
import TicTacThree from './components/TicTacThree';

const dialog = () => screen.getByRole('dialog', { hidden: true }) as HTMLDialogElement;
const at = (index: number) => screen.getByRole('button', { name: new RegExp(`^${SQUARE_NAMES[index]},`) });

let user: UserEvent;
const press = (name: string) => user.click(screen.getByRole('button', { name }));

describe('the web app', () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem(HOW_TO_PLAY_SEEN_KEY, '2026-11-30T00:00:00.000Z');
    user = userEvent.setup();
    render(<App />);
  });

  it('opens on Home', () => {
    expect(screen.getByRole('heading', { level: 1, name: 'Tic Tac Three' })).toBeVisible();
    expect(screen.getByText('Three pieces each. Your oldest pops off.')).toBeVisible();
    expect(screen.queryByRole('group', { name: 'Board' })).toBeNull();
  });

  it('offers the computer at Easy or Hard, or a friend, each named in full for screen readers', () => {
    const computer = screen.getByRole('region', { name: 'Play the computer' });
    expect(computer).toContainElement(screen.getByRole('button', { name: 'Play the computer, Easy' }));
    expect(screen.getByRole('button', { name: 'Play the computer, Easy' })).toHaveTextContent('Easy');
    expect(screen.getByRole('button', { name: 'Play the computer, Hard' })).toHaveTextContent('Hard');
    expect(screen.getByRole('button', { name: 'Play a friend' })).toBeVisible();
    expect(screen.getByRole('button', { name: 'How to play' })).toBeVisible();
  });

  it("keeps the picture of a board and the 'or' line away from screen readers", () => {
    expect(screen.getByTestId('home-board')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByText('or')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.queryAllByRole('button', { name: /, (X|O|empty)/ })).toHaveLength(0);
  });

  it.each([
    ['Easy', 'vs Computer · Easy'],
    ['Hard', 'vs Computer · Hard'],
  ])('starts a game against the computer on %s, with focus on the title', async (level, line) => {
    await press(`Play the computer, ${level}`);
    expect(screen.getByText(line)).toBeVisible();
    expect(screen.getByText('You, X, your turn')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: 'Tic Tac Three' })).toHaveFocus();
  });

  it('starts a game between two people from Play a friend', async () => {
    await press('Play a friend');
    expect(screen.getByText('Player 1, X, your turn')).toBeInTheDocument();
    expect(screen.queryByText(/vs Computer/)).toBeNull();
  });

  it('goes Home from the game, with focus on the title, and the next game starts the tally again', async () => {
    await press('Play a friend');
    for (const i of [0, 3, 1, 4, 2]) await user.click(at(i)); // X wins
    expect(screen.getByText('Player 1, X, 1 win')).toBeInTheDocument();

    await press('Home');
    expect(screen.getByText('Three pieces each. Your oldest pops off.')).toBeVisible();
    expect(screen.getByRole('heading', { level: 1, name: 'Tic Tac Three' })).toHaveFocus();

    await press('Play a friend');
    for (const i of [0, 3, 1, 4, 2]) await user.click(at(i));
    expect(screen.getByText('Player 1, X, 1 win')).toBeInTheDocument();
  });
});

describe('How to play on the first visit', () => {
  beforeEach(() => {
    localStorage.clear();
    user = userEvent.setup();
  });

  it('opens over Home, and not again on the game once closed', async () => {
    render(<App />);
    await waitFor(() => expect(dialog().open).toBe(true));
    await press('Got it');
    await waitFor(() => expect(localStorage.getItem(HOW_TO_PLAY_SEEN_KEY)).not.toBeNull());
    await press('Play a friend');
    await new Promise((r) => setTimeout(r, 0));
    expect(dialog().open).toBe(false);
  });

  it("isn't opened by a game reached from Home, even if it was never seen", async () => {
    // Storage is empty, as on a first visit; only Home may open it by itself.
    render(<TicTacThree onHome={() => {}} />);
    await new Promise((r) => setTimeout(r, 0));
    expect(dialog().open).toBe(false);
  });
});
