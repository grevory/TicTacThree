import React from 'react';
import { useGameLogic } from '../hooks/useGameLogic';
import { useGameDisplay } from '../hooks/useGameDisplay';
import { GameSquare } from './GameSquare';
import { HowToPlay } from './HowToPlay';
import type { Player } from '../types/game';

// Status pill tint for whoever's turn it is (or who won). Matches the piece colours.
const STATUS_TONE: Record<Player, string> = {
  X: 'bg-emerald-50 text-emerald-700 ring-emerald-400',
  O: 'bg-pink-50 text-pink-700 ring-pink-400',
};

const TicTacThree = () => {
  const {
    board,
    currentPlayer,
    gameHistory,
    winner,
    gameState,
    makeMove,
    resetGame,
  } = useGameLogic();

  const { getPieceAge, getGameStatus } = useGameDisplay(
    currentPlayer,
    gameHistory,
    winner,
    gameState
  );

  const tonePlayer = winner ?? (gameState === 'playing' ? currentPlayer : null);
  const statusTone = tonePlayer ? STATUS_TONE[tonePlayer] : 'bg-gray-50 text-gray-700 ring-gray-300';

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-600 via-blue-600 to-teal-500 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl p-5 sm:p-8 max-w-md w-full">
        <div className="text-center mb-4">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-1">
            Tic Tac Three
          </h1>
          <HowToPlay />
          <div className="mt-2 flex justify-center">
            <div
              className={`px-4 py-1 rounded-full ring-2 text-lg font-semibold transition-colors duration-300 ${statusTone}`}
              aria-live="polite"
            >
              {getGameStatus()}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 mb-4 mx-auto w-[min(80vw,50vh)] max-w-full">
          {board.map((square, index) => (
            <GameSquare
              key={index}
              index={index}
              value={square}
              age={getPieceAge(index)}
              onClick={makeMove}
            />
          ))}
        </div>

        <button
          onClick={resetGame}
          className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold py-3 px-6 rounded-xl hover:from-purple-600 hover:to-pink-600 transition-all duration-200 transform hover:scale-105 active:scale-95 shadow-lg"
        >
          🎮 New Game
        </button>

      </div>
    </div>
  );
};

export default TicTacThree;