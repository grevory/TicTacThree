import { useCallback, useEffect, useRef, useState } from 'react';
import { DEFAULT_SETTINGS, loadSettings, saveSettings, type Settings } from '@tictacthree/core';
import { deviceStore } from '../storage';

/**
 * Sound and Vibration, remembered on this device. Starts on the defaults (both on) for the moment
 * it takes to read storage, then shows what was saved. A change made before that read finishes wins.
 */
export const useSettings = () => {
  const [settings, setSettings] = useState<Settings>({ ...DEFAULT_SETTINGS });
  const changed = useRef(false);

  useEffect(() => {
    let active = true;
    loadSettings(deviceStore).then((saved) => {
      if (active && !changed.current) setSettings(saved);
    });
    return () => {
      active = false;
    };
  }, []);

  const toggle = useCallback((key: keyof Settings) => {
    changed.current = true;
    setSettings((current) => {
      const next = { ...current, [key]: !current[key] };
      saveSettings(deviceStore, next);
      return next;
    });
  }, []);

  return {
    settings,
    toggleSound: useCallback(() => toggle('sound'), [toggle]),
    toggleVibration: useCallback(() => toggle('vibration'), [toggle]),
  };
};
