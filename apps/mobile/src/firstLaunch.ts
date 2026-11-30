import { shouldAutoOpenHowToPlay } from '@tictacthree/core';
import { deviceStore } from './storage';

/** Checked once per app launch, so the game screen showing again never reopens How to play by itself. */
let checked = false;

/** True the first time it's called in a launch, if this device hasn't seen How to play yet. */
export const shouldOpenHowToPlayOnLaunch = async (): Promise<boolean> => {
  if (checked) return false;
  checked = true;
  return shouldAutoOpenHowToPlay(deviceStore);
};

/** Lets tests start each case as a fresh launch. */
export const resetLaunchCheck = () => {
  checked = false;
};
