import React from 'react';
import { useGameLogic } from '../hooks/useGameLogic';
import { doomedSquare, headline, hint, squareLabel } from '../core/display';
import type { Player } from '../core/rules';
import { GameSquare, type SquareOutcome } from './GameSquare';
import { HowToPlay } from './HowToPlay';

// Status pill tint for whoever's turn it is (or who won). Matches the piece colours.
const STATUS_TONE: Record<Player, string> = {
  X: 'bg-emerald-50 text-emerald-700 ring-emerald-400',
  O: 'bg-pink-50 text-pink-700 ring-pink-400',
};

const TicTacThree = () => {
  const { game, makeMove, resetGame } = useGameLogic();
  const { board, winner, line: winningLine } = game;

  const tonePlayer = winner ?? game.current;
  const isOver = winner !== null;
  const doomed = doomedSquare(game);

  const outcomeFor = (index: number): SquareOutcome => {
    if (!winningLine) return null;
    return winningLine.includes(index) ? 'win' : 'dim';
  };

  const statusTone = STATUS_TONE[tonePlayer];

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-600 via-blue-600 to-teal-500 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl p-5 sm:p-8 max-w-md w-full">
        <div className="text-center mb-4">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-1">
            Tic Tac Three
          </h1>
          <HowToPlay />
          {/* Headline and hint are announced together, so a screen reader hears what this turn means. */}
          <div className="mt-2 flex flex-col items-center gap-1" role="status" aria-live="polite" aria-atomic="true">
            <div className={`px-4 py-1 rounded-full ring-2 text-lg font-semibold transition-colors duration-300 ${statusTone}`}>
              {headline(game)}
            </div>
            <p className="text-sm text-gray-600">{hint(game)}</p>
          </div>
        </div>

        <div role="group" aria-label="Board" className="grid grid-cols-3 gap-2 mb-4 mx-auto w-[min(80vw,50vh)] max-w-full">
          {board.map((square, index) => (
            <GameSquare
              key={index}
              index={index}
              value={square}
              label={squareLabel(game, index)}
              doomed={doomed === index}
              playable={!isOver && square === null}
              outcome={outcomeFor(index)}
              onClick={makeMove}
            />
          ))}
        </div>

        {isOver ? (
          <button
            onClick={resetGame}
            autoFocus
            className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold py-3 px-6 rounded-xl hover:from-purple-600 hover:to-pink-600 transition-colors motion-safe:transition-all duration-200 motion-safe:hover:scale-105 motion-safe:active:scale-95 shadow-lg"
          >
            🎮 Play again
          </button>
        ) : (
          <div className="flex justify-center">
            <button
              onClick={resetGame}
              className="text-sm text-gray-500 hover:text-purple-600 underline-offset-4 hover:underline px-2 py-1 rounded"
            >
              New game
            </button>
          </div>
        )}

      </div>
    </div>
  );
};

export default TicTacThree;