import React from 'react';
import { useGameLogic } from '../hooks/useGameLogic';
import { useGameDisplay } from '../hooks/useGameDisplay';
import { GameSquare } from './GameSquare';
import { PlayerStatus } from './PlayerStatus';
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

  const {
    getNextMovePosition,
    getMustMoveInfo,
    getGameStatus,
  } = useGameDisplay(currentPlayer, gameHistory, winner, gameState);

  const { mustMove, highlightedSquare } = getMustMoveInfo();

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-600 via-blue-600 to-teal-500 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl p-5 sm:p-8 max-w-md w-full">
        <div className="text-center mb-4">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-1">
            Tic Tac Three
          </h1>
          <HowToPlay />
          {/* Reserve two lines on phones (one on wider screens) so a wrapping status doesn't push the board down. */}
          <div className="mt-2 min-h-[3.5rem] sm:min-h-[1.75rem] flex items-center justify-center text-lg font-semibold text-gray-800">
            {getGameStatus()}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 mb-4 mx-auto w-[min(80vw,50vh)] max-w-full">
          {board.map((square, index) => (
            <GameSquare
              key={index}
              index={index}
              value={square}
              isHighlighted={highlightedSquare === index}
              isNextMoveX={getNextMovePosition('X') === index}
              isNextMoveO={getNextMovePosition('O') === index}
              mustMove={mustMove}
              onClick={makeMove}
            />
          ))}
        </div>

        <div className="flex justify-between items-center mb-4">
          <PlayerStatus
            player="X"
            pieceCount={gameHistory.X.length}
            nextMovePosition={getNextMovePosition('X')}
            mustMove={mustMove}
            isCurrentPlayer={currentPlayer === 'X'}
            winner={winner}
            gameState={gameState}
          />
          <PlayerStatus
            player="O"
            pieceCount={gameHistory.O.length}
            nextMovePosition={getNextMovePosition('O')}
            mustMove={mustMove}
            isCurrentPlayer={currentPlayer === 'O'}
            winner={winner}
            gameState={gameState}
          />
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