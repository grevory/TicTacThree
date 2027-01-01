import { useEffect } from 'react';
import { chooseMove, solve, type Random } from './ai';
import { isComputerTurn, type Match } from './match';

/** How long the computer "thinks" before it moves: a natural beat, so its move can be seen landing. */
export const COMPUTER_DELAY_MS = 600;

/**
 * Plays the computer's move once it's its turn, after a short pause. The move goes through the
 * same makeMove as a tap, so it drops in, pops, sounds and buzzes exactly like a person's.
 *
 * Starting a new game or leaving the screen cancels a move that hasn't landed yet. Returns true
 * while the computer is thinking, so the screen can lock the board.
 */
export const useComputerTurn = (match: Match, makeMove: (index: number) => boolean, random: Random = Math.random) => {
  const thinking = isComputerTurn(match);
  const level = match.mode.kind === 'computer' ? match.mode.level : null;

  // Hard looks its moves up in the solved game. Build that table as the screen opens, not on its
  // first move, so its first move takes no longer than the rest.
  useEffect(() => {
    if (level !== 'hard') return;
    const timer = setTimeout(solve, 0);
    return () => clearTimeout(timer);
  }, [level]);

  useEffect(() => {
    if (!thinking || !level) return;
    const timer = setTimeout(() => {
      const square = chooseMove(match.game, level, random);
      if (square !== null) makeMove(square);
    }, COMPUTER_DELAY_MS);
    return () => clearTimeout(timer);
  }, [thinking, level, match.game, makeMove, random]);

  return thinking;
};
