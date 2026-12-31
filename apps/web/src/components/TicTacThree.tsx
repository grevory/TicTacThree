import React, { useEffect, useRef } from 'react';
import {
  computerMoveText,
  doomedSquare,
  FRIEND,
  matchHeadline,
  matchHint,
  matchSquareLabel,
  modeLine,
  useComputerTurn,
  useMatch,
  type Mode,
  type Random,
} from '@tictacthree/core';
import { ChunkyButton, HomeIcon } from './ChunkyButton';
import { GameSquare, type SquareOutcome } from './GameSquare';
import { HowToPlay } from './HowToPlay';
import { PlayerCards } from './PlayerCards';
import { Confetti, Strike } from './WinDecorations';

interface TicTacThreeProps {
  /** A friend at the same screen, or the computer at a level. Fixed for the match. */
  mode?: Mode;
  /** Back to Home. Without it there's no Home button (the page is just the game). */
  onHome?: () => void;
  /** The computer's dice, for tests. */
  random?: Random;
}

/**
 * The game, laid out as the design's "In play" artboard, as "vs Computer" while the computer moves,
 * and as "Win moment" once someone wins.
 */
const TicTacThree = ({ mode = FRIEND, onHome, random }: TicTacThreeProps) => {
  const { match, game, makeMove, rematch } = useMatch(mode);
  // Against the computer: it moves by itself, and the board is locked while it thinks.
  const thinking = useComputerTurn(match, makeMove, random);
  const play = (index: number) => !thinking && makeMove(index);
  const { board, winner, line: winningLine } = game;
  const subtitle = modeLine(mode);
  const lead = computerMoveText(match);

  // Arriving from Home, focus starts on the title, not on a button that's no longer there.
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (onHome) title.current?.focus();
  }, [onHome]);

  const isOver = winner !== null;
  const doomed = doomedSquare(game);
  const outcomeFor = (index: number): SquareOutcome => (winningLine?.includes(index) ? 'win' : null);

  return (
    <div className="relative min-h-dvh bg-ttt-ground flex justify-center px-6 pt-4 pb-6">
      {isOver && <Confetti />}
      <main className="relative w-full max-w-[420px] flex flex-col justify-between gap-5">
        <div className="flex flex-col gap-6">
          <header className="flex items-center justify-between">
            {onHome ? (
              <ChunkyButton variant="icon" onClick={onHome} aria-label="Home">
                <HomeIcon />
              </ChunkyButton>
            ) : (
              // Balances the ? button so the title stays centred.
              <span className="w-12" aria-hidden="true" />
            )}
            <div className="flex flex-col items-center">
              <h1 ref={title} tabIndex={-1} className="font-display font-bold text-2xl text-ttt-on-ground outline-none">
                Tic Tac Three
              </h1>
              {subtitle && <p className="text-[13px] font-bold text-ttt-on-ground-soft">{subtitle}</p>}
            </div>
            {/* Coming from Home, Home has already offered How to play: don't open it again here. */}
            <HowToPlay openOnFirstVisit={!onHome} />
          </header>

          <PlayerCards match={match} />

          {/* Headline and hint are announced together, so a screen reader hears what this turn means.
              After the computer moves, it first hears where ("Computer played center."). */}
          <div className="flex flex-col items-center gap-1.5 text-center" role="status" aria-live="polite" aria-atomic="true">
            {lead && <span className="sr-only">{lead}</span>}
            <h2
              className={
                isOver
                  ? 'font-display font-bold text-[56px] leading-none text-ttt-go [text-shadow:0_4px_0_theme(colors.ttt.tray-lip)] motion-safe:animate-pulse-win'
                  : 'font-display font-bold text-[44px] leading-tight text-ttt-on-ground'
              }
            >
              {matchHeadline(match)}
            </h2>
            <p className="text-base leading-snug text-ttt-on-ground-soft">{matchHint(match)}</p>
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
                label={matchSquareLabel(match, index)}
                doomed={doomed === index}
                playable={!isOver && !thinking && square === null}
                outcome={outcomeFor(index)}
                onClick={play}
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
