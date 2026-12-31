import React, { useEffect, useRef } from 'react';
import type { Level, Player } from '@tictacthree/core';
import { ChunkyButton } from './ChunkyButton';
import { HowToPlay } from './HowToPlay';
import { Piece } from './Piece';

/** The little board on the canvas's Home artboard: a game in progress, X's oldest cracked. */
const PICTURE: (Player | null)[] = ['X', null, 'O', null, 'X', 'O', null, 'O', 'X'];

/** Decorative: it shows what the game looks like, so screen readers skip it. */
const BoardPicture = () => (
  <div aria-hidden="true" data-testid="home-board" className="w-60 p-2.5 rounded-[26px] bg-ttt-tray shadow-[0_8px_0_theme(colors.ttt.tray-lip)] grid grid-cols-3 gap-2">
    {PICTURE.map((piece, i) => (
      <div key={i} className="h-[66px] rounded-2xl bg-ttt-tile shadow-[0_5px_0_theme(colors.ttt.tile-lip)] flex items-center justify-center">
        {piece && (
          <Piece player={piece} cracked={i === 0} className={`w-[52px] h-[52px] ${i === 0 ? 'motion-safe:animate-wobble origin-[50%_60%]' : ''}`} />
        )}
      </div>
    ))}
  </div>
);

interface HomeProps {
  onPlayComputer: (level: Level) => void;
  onPlayFriend: () => void;
  /** Move focus to the title as Home appears, e.g. on coming back from a game. Not on first load. */
  focusTitle?: boolean;
}

/**
 * The first page, from the canvas's Home artboard: play the computer (Easy or Hard), or a friend at
 * the same screen. How to play opens over it on the first visit.
 */
export const Home: React.FC<HomeProps> = ({ onPlayComputer, onPlayFriend, focusTitle = false }) => {
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (focusTitle) title.current?.focus();
  }, [focusTitle]);

  return (
    <div className="min-h-dvh bg-ttt-ground flex justify-center px-6 pt-4 pb-9">
      <main className="w-full max-w-[420px] flex flex-col justify-between gap-6">
        <header className="flex justify-end">
          <HowToPlay />
        </header>

        <div className="flex flex-col items-center gap-7">
          <div className="flex flex-col items-center gap-2.5 text-center">
            <h1
              ref={title}
              tabIndex={-1}
              className="font-display font-bold text-[52px] leading-none text-ttt-on-ground [text-shadow:0_5px_0_theme(colors.ttt.tray-lip)] outline-none"
            >
              Tic Tac Three
            </h1>
            <p className="font-bold text-[17px] leading-snug text-ttt-on-ground-soft">Three pieces each. Your oldest pops off.</p>
          </div>
          <BoardPicture />
        </div>

        <div className="flex flex-col gap-[18px]">
          <section aria-labelledby="play-the-computer" className="flex flex-col gap-2.5">
            <h2 id="play-the-computer" className="text-center font-display font-semibold text-lg text-ttt-on-ground">
              Play the computer
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <ChunkyButton variant="go" aria-label="Play the computer, Easy" onClick={() => onPlayComputer('easy')}>
                Easy
              </ChunkyButton>
              <ChunkyButton variant="go" aria-label="Play the computer, Hard" onClick={() => onPlayComputer('hard')}>
                Hard
              </ChunkyButton>
            </div>
          </section>
          <div aria-hidden="true" className="flex items-center gap-3 text-sm font-bold text-ttt-on-ground-soft">
            <span className="flex-1 h-0.5 rounded-full bg-ttt-divider" />
            or
            <span className="flex-1 h-0.5 rounded-full bg-ttt-divider" />
          </div>
          <ChunkyButton onClick={onPlayFriend} className="w-full">
            Play a friend
          </ChunkyButton>
        </div>
      </main>
    </div>
  );
};
