import React from 'react';
import { useGameLogic } from '../hooks/useGameLogic';
import { useGameDisplay } from '../hooks/useGameDisplay';
import { GameSquare } from './GameSquare';
import { HowToPlay } from './HowToPlay';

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

  const { getNextMovePosition, getGameStatus } = useGameDisplay(
    currentPlayer,
    gameHistory,
    winner,
    gameState
  );

  const opponent = currentPlayer === 'X' ? 'O' : 'X';
  const mustMoveSquare = getNextMovePosition(currentPlayer);
  const opponentNextSquare = getNextMovePosition(opponent);

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-600 via-blue-600 to-teal-500 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl p-5 sm:p-8 max-w-md w-full">
        <div className="text-center mb-4">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-1">
            Tic Tac Three
          </h1>
          <HowToPlay />
          <div className="mt-2 min-h-[1.75rem] flex items-center justify-center text-lg font-semibold text-gray-800">
            {getGameStatus()}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 mb-4 mx-auto w-[min(80vw,50vh)] max-w-full">
          {board.map((square, index) => (
            <GameSquare
              key={index}
              index={index}
              value={square}
              mustMoveNow={mustMoveSquare === index}
              opponentNext={opponentNextSquare === index ? opponent : null}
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