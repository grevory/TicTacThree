import { useCallback, useReducer } from 'react';
import { canPlay } from './rules';
import { FRIEND, matchReducer, newMatch, type Mode } from './match';

/** React wrapper around core/match.ts: the current game plus the win tally. The mode is fixed for the match. */
export const useMatch = (mode: Mode = FRIEND) => {
  const [match, dispatch] = useReducer(matchReducer, mode, newMatch);

  /** Places the current player's piece. Returns false (and changes nothing) if the move isn't allowed. */
  const makeMove = useCallback(
    (index: number): boolean => {
      if (!canPlay(match.game, index)) return false;
      dispatch({ type: 'play', index });
      return true;
    },
    [match.game]
  );

  /** Play again: new game, same tally. */
  const rematch = useCallback(() => dispatch({ type: 'rematch' }), []);
  /** Home: new game, tally back to 0-0. */
  const reset = useCallback(() => dispatch({ type: 'reset' }), []);

  return { match, game: match.game, scores: match.scores, makeMove, rematch, reset };
};
