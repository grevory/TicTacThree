import { memoryStore, type KeyValueStore } from './firstRun';
import { DEFAULT_SETTINGS, loadSettings, saveSettings, SETTINGS_KEY } from './settings';

const failing: KeyValueStore = {
  getItem: async () => {
    throw new Error('unavailable');
  },
  setItem: async () => {
    throw new Error('full');
  },
};

describe('settings', () => {
  it('starts with sound and vibration on', async () => {
    expect(DEFAULT_SETTINGS).toEqual({ sound: true, vibration: true });
    expect(await loadSettings(memoryStore())).toEqual({ sound: true, vibration: true });
  });

  it('remembers what the player chose', async () => {
    const store = memoryStore();
    await saveSettings(store, { sound: false, vibration: true });
    expect(await loadSettings(store)).toEqual({ sound: false, vibration: true });
    await saveSettings(store, { sound: false, vibration: false });
    expect(await loadSettings(store)).toEqual({ sound: false, vibration: false });
  });

  it('returns a fresh copy of the defaults, never the shared object', async () => {
    const loaded = await loadSettings(memoryStore());
    loaded.sound = false;
    expect(DEFAULT_SETTINGS.sound).toBe(true);
  });

  it('falls back to the defaults when storage cannot be read', async () => {
    expect(await loadSettings(failing)).toEqual(DEFAULT_SETTINGS);
  });

  it('falls back to the defaults when what is saved is not JSON', async () => {
    expect(await loadSettings(memoryStore({ [SETTINGS_KEY]: 'not json' }))).toEqual(DEFAULT_SETTINGS);
  });

  it('falls back per setting, keeping a good value next to a bad one', async () => {
    const store = memoryStore({ [SETTINGS_KEY]: JSON.stringify({ sound: false, vibration: 'yes' }) });
    expect(await loadSettings(store)).toEqual({ sound: false, vibration: true });
  });

  it('ignores a failure to save', async () => {
    await expect(saveSettings(failing, { sound: false, vibration: false })).resolves.toBeUndefined();
  });
});
