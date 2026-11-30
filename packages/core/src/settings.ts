/**
 * The player's Sound and Vibration choices, remembered on the device through the same storage
 * interface as How to play (AsyncStorage on mobile, localStorage on web).
 */
import type { KeyValueStore } from './firstRun';

export interface Settings {
  sound: boolean;
  vibration: boolean;
}

/** Both on until the player turns them off (the system's own silent and haptics settings still apply). */
export const DEFAULT_SETTINGS: Readonly<Settings> = { sound: true, vibration: true };

export const SETTINGS_KEY = 'tictacthree.settings.v1';

/**
 * Saved settings, or the defaults when nothing is saved, storage can't be read, or what's saved
 * is unreadable. Each setting falls back on its own, so one bad value doesn't reset the other.
 */
export const loadSettings = async (store: KeyValueStore): Promise<Settings> => {
  try {
    const raw = await store.getItem(SETTINGS_KEY);
    if (raw === null) return { ...DEFAULT_SETTINGS };
    const saved = JSON.parse(raw) as Partial<Record<keyof Settings, unknown>>;
    return {
      sound: typeof saved.sound === 'boolean' ? saved.sound : DEFAULT_SETTINGS.sound,
      vibration: typeof saved.vibration === 'boolean' ? saved.vibration : DEFAULT_SETTINGS.vibration,
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
};

/** Best effort: a storage failure is ignored, and the choice still applies until the app closes. */
export const saveSettings = async (store: KeyValueStore, settings: Settings): Promise<void> => {
  try {
    await store.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Nothing to do.
  }
};
