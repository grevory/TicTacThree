import { useCallback, useSyncExternalStore } from 'react';
import { DEFAULT_SETTINGS, loadSettings, saveSettings, type Settings } from '@tictacthree/core';
import { deviceStore } from '../storage';

/**
 * Sound and Vibration, remembered on this device, and shared by every screen that shows them. Home
 * stays mounted under the game, so a switch flipped in the game must show on Home too, and a later
 * change on Home must not write back a stale copy of the other switch.
 *
 * Starts on the defaults (both on) for the moment it takes to read storage, then shows what was
 * saved. Storage is read when the first screen starts using it, and again after every screen has
 * gone (as between tests), never while one is still showing.
 *
 * A switch flipped before that read finishes wins, but only for that switch: the saved value of the
 * other one is kept. Nothing is written until the read finishes, so a default the player never
 * touched can't overwrite what's stored.
 */
let settings: Settings = { ...DEFAULT_SETTINGS };
let loaded = false;
/** Settings the player changed before storage was read. */
let changedEarly = new Set<keyof Settings>();
/** Bumped on every read, and when the last screen goes, so a read nobody is waiting for is dropped. */
let generation = 0;
const listeners = new Set<() => void>();

const emit = () => listeners.forEach((listener) => listener());

const load = () => {
  const mine = ++generation;
  settings = { ...DEFAULT_SETTINGS };
  loaded = false;
  changedEarly = new Set();
  loadSettings(deviceStore).then((saved) => {
    if (mine !== generation) return;
    const merged = { ...saved };
    for (const key of changedEarly) merged[key] = settings[key];
    // Persist the early changes now, combined with the saved values they didn't touch.
    if (changedEarly.size > 0) saveSettings(deviceStore, merged);
    changedEarly.clear();
    loaded = true;
    settings = merged;
    emit();
  });
};

const subscribe = (listener: () => void) => {
  if (listeners.size === 0) load();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) generation++;
  };
};

const toggle = (key: keyof Settings) => {
  if (!loaded) changedEarly.add(key);
  settings = { ...settings, [key]: !settings[key] };
  if (loaded) saveSettings(deviceStore, settings);
  emit();
};

const getSettings = () => settings;

export const useSettings = () => ({
  settings: useSyncExternalStore(subscribe, getSettings),
  toggleSound: useCallback(() => toggle('sound'), []),
  toggleVibration: useCallback(() => toggle('vibration'), []),
});
