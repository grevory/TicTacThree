import { useCallback, useReducer } from 'react';
import { canPlay, newGame, play, type Game } from '@tictacthree/core';

type Action = { type: 'play'; index: number } | { type: 'reset' };

const reducer = (game: Game, action: Action): Game =>
  action.type === 'reset' ? newGame() : play(game, action.index) ?? game;

/** React wrapper around the pure rules in @tictacthree/core. */
export const useGameLogic = () => {
  const [game, dispatch] = useReducer(reducer, undefined, newGame);

  /** Places the current player's piece. Returns false (and changes nothing) if the move isn't allowed. */
  const makeMove = useCallback(
    (index: number): boolean => {
      if (!canPlay(game, index)) return false;
      dispatch({ type: 'play', index });
      return true;
    },
    [game]
  );

  const resetGame = useCallback(() => dispatch({ type: 'reset' }), []);

  return {
    game,
    board: game.board,
    currentPlayer: game.current,
    gameHistory: {
      X: game.pieces.X.map((position) => ({ position })),
      O: game.pieces.O.map((position) => ({ position })),
    },
    winner: game.winner,
    winningLine: game.line,
    gameState: game.winner ? ('won' as const) : ('playing' as const),
    makeMove,
    resetGame,
  };
};
