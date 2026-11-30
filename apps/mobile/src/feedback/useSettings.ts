import { useCallback, useEffect, useRef, useState } from 'react';
import { DEFAULT_SETTINGS, loadSettings, saveSettings, type Settings } from '@tictacthree/core';
import { deviceStore } from '../storage';

/**
 * Sound and Vibration, remembered on this device. Starts on the defaults (both on) for the moment
 * it takes to read storage, then shows what was saved.
 *
 * A switch flipped before that read finishes wins, but only for that switch: the saved value of the
 * other one is kept. Nothing is written until the read finishes, so a default the player never
 * touched can't overwrite what's stored.
 */
export const useSettings = () => {
  const [settings, setSettings] = useState<Settings>({ ...DEFAULT_SETTINGS });
  const loaded = useRef(false);
  /** Settings the player changed before storage was read. */
  const changedEarly = useRef(new Set<keyof Settings>());

  useEffect(() => {
    let active = true;
    loadSettings(deviceStore).then((saved) => {
      if (!active) return;
      loaded.current = true;
      setSettings((current) => {
        const merged = { ...saved };
        for (const key of changedEarly.current) merged[key] = current[key];
        // Persist the early changes now, combined with the saved values they didn't touch.
        if (changedEarly.current.size > 0) saveSettings(deviceStore, merged);
        changedEarly.current.clear();
        return merged;
      });
    });
    return () => {
      active = false;
    };
  }, []);

  const toggle = useCallback((key: keyof Settings) => {
    if (!loaded.current) changedEarly.current.add(key);
    setSettings((current) => {
      const next = { ...current, [key]: !current[key] };
      if (loaded.current) saveSettings(deviceStore, next);
      return next;
    });
  }, []);

  return {
    settings,
    toggleSound: useCallback(() => toggle('sound'), [toggle]),
    toggleVibration: useCallback(() => toggle('vibration'), [toggle]),
  };
};
