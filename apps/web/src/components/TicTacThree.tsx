import React from 'react';
import { useGameLogic } from '../hooks/useGameLogic';
import { doomedSquare, headline, hint, squareLabel, type Player } from '@tictacthree/core';
import { ChunkyButton } from './ChunkyButton';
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

  const outcomeFor = (index: number): SquareOutcome => (winningLine?.includes(index) ? 'win' : null);

  const statusTone = STATUS_TONE[tonePlayer];

  return (
    <div className="min-h-dvh bg-ttt-ground flex justify-center px-6 pt-4 pb-6">
      <main className="w-full max-w-[420px] flex flex-col justify-between gap-5">
        <div className="text-center">
          <header className="flex items-center justify-between mb-4">
            {/* Balances the ? button so the title stays centred. */}
            <span className="w-12" aria-hidden="true" />
            <h1 className="font-display font-bold text-2xl text-ttt-on-ground">Tic Tac Three</h1>
            <HowToPlay />
          </header>
          {/* Headline and hint are announced together, so a screen reader hears what this turn means. */}
          <div className="mt-2 flex flex-col items-center gap-1" role="status" aria-live="polite" aria-atomic="true">
            <div className={`px-4 py-1 rounded-full ring-2 text-lg font-semibold transition-colors duration-300 ${statusTone}`}>
              {headline(game)}
            </div>
            <p className="text-sm text-gray-600">{hint(game)}</p>
          </div>
        </div>

        {/* The tray. Rows are spaced by the tile gap plus the tiles' lip, as on the canvas. */}
        <div
          role="group"
          aria-label="Board"
          className="grid grid-cols-3 gap-x-[10px] gap-y-4 p-[14px] pb-5 mx-auto w-[min(100%,46dvh,460px)] rounded-tray bg-ttt-tray shadow-lip-tray"
        >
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

        {/* Different keys, so Play again mounts fresh on a win and its autoFocus fires. */}
        {isOver ? (
          <ChunkyButton key="play-again" variant="go" onClick={resetGame} autoFocus className="w-full">
            Play again
          </ChunkyButton>
        ) : (
          <ChunkyButton key="new-game" onClick={resetGame} className="w-full">
            New game
          </ChunkyButton>
        )}
      </main>
    </div>
  );
};

export default TicTacThree;