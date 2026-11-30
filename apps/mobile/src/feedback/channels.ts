import type { GameEvent } from '@tictacthree/core';

/** Something that reacts to game events: the haptics engine, or the sound player. */
export interface FeedbackChannel {
  play(event: GameEvent): void;
}

export interface FeedbackChannels {
  haptics: FeedbackChannel;
  sound: FeedbackChannel;
}

const silent: FeedbackChannel = { play: () => {} };

/** Placeholders until expo-haptics (M4.2) and expo-audio (M4.3) are wired in. */
export const defaultChannels: FeedbackChannels = { haptics: silent, sound: silent };
