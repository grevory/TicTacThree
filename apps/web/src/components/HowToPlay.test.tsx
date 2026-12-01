import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HOW_TO_PLAY, HOW_TO_PLAY_SEEN_KEY } from '@tictacthree/core';
import TicTacThree from './TicTacThree';

const dialog = () => screen.getByRole('dialog', { hidden: true }) as HTMLDialogElement;
const seen = () => localStorage.getItem(HOW_TO_PLAY_SEEN_KEY);
/** A first visit: render, then let the storage check finish. */
const visit = async () => {
  render(<TicTacThree />);
  await waitFor(() => expect(screen.getByRole('button', { name: 'How to play' })).toBeInTheDocument());
  await new Promise((r) => setTimeout(r, 0));
};

beforeEach(() => localStorage.clear());
afterEach(() => vi.restoreAllMocks());

describe('How to play on the first visit', () => {
  it('opens by itself, with focus on its title', async () => {
    await visit();
    await waitFor(() => expect(dialog().open).toBe(true));
    expect(screen.getByRole('heading', { name: HOW_TO_PLAY.title })).toHaveFocus();
  });

  it.each([
    ['Got it', async (user: ReturnType<typeof userEvent.setup>) => user.click(screen.getByRole('button', { name: 'Got it' }))],
    ['the close button', async (user: ReturnType<typeof userEvent.setup>) => user.click(screen.getByRole('button', { name: 'Close' }))],
    ['a click outside the sheet', async (user: ReturnType<typeof userEvent.setup>) => user.click(dialog())],
    // Browsers close a modal dialog on Escape and fire the same 'close' event.
    ['Escape', async () => dialog().close()],
  ])('is remembered when closed with %s, and stays closed on the next visit', async (_how, closeIt) => {
    const user = userEvent.setup();
    await visit();
    await waitFor(() => expect(dialog().open).toBe(true));
    await closeIt(user);
    expect(dialog().open).toBe(false);
    await waitFor(() => expect(seen()).not.toBeNull());

    // Next visit, same browser.
    document.body.innerHTML = '';
    await visit();
    expect(dialog().open).toBe(false);
  });

  it('opens when storage cannot be read', async () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    await visit();
    await waitFor(() => expect(dialog().open).toBe(true));
  });

  it('still closes when storage cannot be written', async () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('quota');
    });
    const user = userEvent.setup();
    await visit();
    await waitFor(() => expect(dialog().open).toBe(true));
    await user.click(screen.getByRole('button', { name: 'Got it' }));
    expect(dialog().open).toBe(false);
  });

  it('comes back any time from ?', async () => {
    localStorage.setItem(HOW_TO_PLAY_SEEN_KEY, '2026-11-30T00:00:00.000Z');
    const user = userEvent.setup();
    await visit();
    expect(dialog().open).toBe(false);
    await user.click(screen.getByRole('button', { name: 'How to play' }));
    expect(dialog().open).toBe(true);
  });
});

describe('How to play sheet', () => {
  beforeEach(async () => {
    localStorage.setItem(HOW_TO_PLAY_SEEN_KEY, '2026-11-30T00:00:00.000Z');
    await visit();
    await userEvent.setup().click(screen.getByRole('button', { name: 'How to play' }));
  });

  it('is a labelled dialog with the rules, the tip and the reopen hint from the shared core', () => {
    expect(screen.getByRole('dialog', { name: HOW_TO_PLAY.title })).toBeInTheDocument();
    HOW_TO_PLAY.rules.forEach((rule) => expect(screen.getByText(rule)).toBeInTheDocument());
    expect(screen.getByRole('heading', { name: HOW_TO_PLAY.tipTitle })).toBeInTheDocument();
    expect(screen.getByText(HOW_TO_PLAY.tip)).toBeInTheDocument();
    expect(screen.getByText(HOW_TO_PLAY.reopenHint)).toHaveClass('sr-only');
  });
});
