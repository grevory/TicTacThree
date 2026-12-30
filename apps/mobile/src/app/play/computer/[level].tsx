import { useLocalSearchParams } from 'expo-router';
import { computer, type Level } from '@tictacthree/core';
import { GameScreen } from '../../../screens/GameScreen';

/** "hard" is Hard; anything else (including a mistyped link) is Easy. */
export const levelFrom = (param: string | string[] | undefined): Level => (param === 'hard' ? 'hard' : 'easy');

/** You against the computer, at the level in the address: /play/computer/easy or /play/computer/hard. */
export default function PlayComputer() {
  const { level } = useLocalSearchParams<{ level: string }>();
  const chosen = levelFrom(level);
  // Keyed by level, so switching level always starts a fresh match.
  return <GameScreen key={chosen} mode={computer(chosen)} />;
}
