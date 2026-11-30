import type { GameEvent } from '@tictacthree/core';

/** Something that reacts to game events: the haptics engine, or the sound player. */
export interface FeedbackChannel {
  play(event: GameEvent): void;
}

export interface FeedbackChannels {
  haptics: FeedbackChannel;
  sound: FeedbackChannel;
}

export const silent: FeedbackChannel = { play: () => {} };
