import {
  HOW_TO_PLAY_SEEN_KEY,
  markHowToPlaySeen,
  memoryStore,
  shouldAutoOpenHowToPlay,
  type KeyValueStore,
} from './firstRun';

const failing: KeyValueStore = {
  getItem: async () => {
    throw new Error('storage unavailable');
  },
  setItem: async () => {
    throw new Error('storage full');
  },
};

describe('How to play on first run', () => {
  it('opens by itself on first launch', async () => {
    expect(await shouldAutoOpenHowToPlay(memoryStore())).toBe(true);
  });

  it('stays closed once it has been closed', async () => {
    const store = memoryStore();
    await markHowToPlaySeen(store);
    expect(await shouldAutoOpenHowToPlay(store)).toBe(false);
  });

  it('stays closed on a later launch with the same storage', async () => {
    const store = memoryStore();
    await markHowToPlaySeen(store);
    // A "relaunch" reads the same storage again.
    expect(await shouldAutoOpenHowToPlay(store)).toBe(false);
    expect(await shouldAutoOpenHowToPlay(store)).toBe(false);
  });

  it('keeps closed after being closed again', async () => {
    const store = memoryStore();
    await markHowToPlaySeen(store);
    await markHowToPlaySeen(store); // reopened with ? and closed again
    expect(await shouldAutoOpenHowToPlay(store)).toBe(false);
  });

  it('records when it was seen under a versioned key', async () => {
    const store = memoryStore();
    await markHowToPlaySeen(store);
    expect(HOW_TO_PLAY_SEEN_KEY).toMatch(/\.v\d+$/);
    expect(new Date((await store.getItem(HOW_TO_PLAY_SEEN_KEY))!).getTime()).not.toBeNaN();
  });

  it('opens again when the key is bumped to a new version', async () => {
    const store = memoryStore({ 'tictacthree.howToPlaySeen.v0': '2026-01-01T00:00:00.000Z' });
    expect(await shouldAutoOpenHowToPlay(store)).toBe(true);
  });

  it('shows the instructions when storage cannot be read', async () => {
    expect(await shouldAutoOpenHowToPlay(failing)).toBe(true);
  });

  it('still lets the player close it when storage cannot be written', async () => {
    await expect(markHowToPlaySeen(failing)).resolves.toBeUndefined();
  });
});
