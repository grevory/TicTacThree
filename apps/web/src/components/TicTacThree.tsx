import React from 'react';
import { doomedSquare, headline, hint, squareLabel, useMatch } from '@tictacthree/core';
import { ChunkyButton } from './ChunkyButton';
import { GameSquare, type SquareOutcome } from './GameSquare';
import { HowToPlay } from './HowToPlay';
import { PlayerCards } from './PlayerCards';
import { Confetti, Strike } from './WinDecorations';

/** The game, laid out as the design's "In play" artboard, and as "Win moment" once someone wins. */
const TicTacThree = () => {
  const { match, game, makeMove, rematch } = useMatch();
  const { board, winner, line: winningLine } = game;

  const isOver = winner !== null;
  const doomed = doomedSquare(game);
  const outcomeFor = (index: number): SquareOutcome => (winningLine?.includes(index) ? 'win' : null);

  return (
    <div className="relative min-h-dvh bg-ttt-ground flex justify-center px-6 pt-4 pb-6">
      {isOver && <Confetti />}
      <main className="relative w-full max-w-[420px] flex flex-col justify-between gap-5">
        <div className="flex flex-col gap-6">
          <header className="flex items-center justify-between">
            {/* Balances the ? button so the title stays centred. */}
            <span className="w-12" aria-hidden="true" />
            <h1 className="font-display font-bold text-2xl text-ttt-on-ground">Tic Tac Three</h1>
            <HowToPlay />
          </header>

          <PlayerCards match={match} />

          {/* Headline and hint are announced together, so a screen reader hears what this turn means. */}
          <div className="flex flex-col items-center gap-1.5 text-center" role="status" aria-live="polite" aria-atomic="true">
            <h2
              className={
                isOver
                  ? 'font-display font-bold text-[56px] leading-none text-ttt-go [text-shadow:0_4px_0_theme(colors.ttt.tray-lip)] motion-safe:animate-pulse-win'
                  : 'font-display font-bold text-[44px] leading-tight text-ttt-on-ground'
              }
            >
              {headline(game)}
            </h2>
            <p className="text-base leading-snug text-ttt-on-ground-soft">{hint(game)}</p>
          </div>
        </div>

        {/* The tray. Rows are spaced by the tile gap plus the tiles' lip, as on the canvas. */}
        <div
          role="group"
          aria-label="Board"
          className="p-[14px] pb-5 mx-auto w-[min(100%,46dvh,460px)] rounded-tray bg-ttt-tray shadow-lip-tray"
        >
          <div className="relative grid grid-cols-3 gap-x-[10px] gap-y-4">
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
            {winningLine && <Strike line={winningLine} />}
          </div>
        </div>

        {/* Different keys, so Play again mounts fresh on a win and its autoFocus fires. */}
        {isOver ? (
          <ChunkyButton key="play-again" variant="go" onClick={rematch} autoFocus className="w-full">
            Play again
          </ChunkyButton>
        ) : (
          <ChunkyButton key="new-game" onClick={rematch} className="w-full">
            New game
          </ChunkyButton>
        )}
      </main>
    </div>
  );
};

export default TicTacThree;
