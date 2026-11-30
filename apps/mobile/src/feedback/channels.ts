import type { GameEvent } from '@tictacthree/core';

/** Something that reacts to game events: the haptics engine, or the sound player. */
export interface FeedbackChannel {
  play(event: GameEvent): void;
  /** Gets ready ahead of time (e.g. loads sounds), so the first event isn't late. */
  preload?(): void;
}

export interface FeedbackChannels {
  haptics: FeedbackChannel;
  sound: FeedbackChannel;
}
