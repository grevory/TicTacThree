/**
 * How to play opens by itself on the first launch only. Closing it, in any way, is remembered on
 * the device, and the ? button always brings it back.
 *
 * Storage is passed in, so each app supplies its own: AsyncStorage on mobile (it already matches
 * this interface) and localStorage on web, wrapped to be async.
 */
export interface KeyValueStore {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
}

/** Versioned, so a rewritten How to play can be shown again by bumping it. */
export const HOW_TO_PLAY_SEEN_KEY = 'tictacthree.howToPlaySeen.v1';

/**
 * True unless storage confirms How to play was seen: nothing stored, or storage that can't be
 * read, both show it. Better to show the rules again than to skip them for a new player.
 */
export const shouldAutoOpenHowToPlay = async (store: KeyValueStore): Promise<boolean> => {
  try {
    return (await store.getItem(HOW_TO_PLAY_SEEN_KEY)) === null;
  } catch {
    return true;
  }
};

/** Call on every way of closing How to play. A storage failure is ignored: closing must always work. */
export const markHowToPlaySeen = async (store: KeyValueStore): Promise<void> => {
  try {
    await store.setItem(HOW_TO_PLAY_SEEN_KEY, new Date().toISOString());
  } catch {
    // Nothing to do: it will simply open again next launch.
  }
};

/** A store that lives only as long as the app is open. For tests, and as a fallback with no storage. */
export const memoryStore = (initial: Record<string, string> = {}): KeyValueStore => {
  const items = new Map(Object.entries(initial));
  return {
    getItem: async (key) => items.get(key) ?? null,
    setItem: async (key, value) => {
      items.set(key, value);
    },
  };
};
