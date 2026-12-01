import type { KeyValueStore } from '@tictacthree/core';

/**
 * This browser's localStorage, in the async shape the core expects. Reading or writing can throw
 * (storage blocked, some private modes, quota); inside these async functions that becomes a
 * rejected promise, which the core already handles.
 */
export const browserStore: KeyValueStore = {
  getItem: async (key) => window.localStorage.getItem(key),
  setItem: async (key, value) => {
    window.localStorage.setItem(key, value);
  },
};
