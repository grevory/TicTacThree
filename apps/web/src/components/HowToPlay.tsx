import React, { useEffect, useRef } from 'react';
import { HOW_TO_PLAY, markHowToPlaySeen, shouldAutoOpenHowToPlay, type Player } from '@tictacthree/core';
import { browserStore } from '../storage';
import { ChunkyButton, HelpIcon } from './ChunkyButton';
import { Piece } from './Piece';

/** A tiny tray-and-tile picture from the canvas. Decorative. */
const MiniTile: React.FC<{ player: Player; cracked?: boolean }> = ({ player, cracked = false }) => (
  <span aria-hidden="true" className="shrink-0 p-[7px] rounded-[20px] bg-ttt-tray shadow-[0_5px_0_theme(colors.ttt.tray-lip)]">
    <span className="flex items-center justify-center w-[58px] h-[50px] rounded-[14px] bg-ttt-tile shadow-[0_4px_0_theme(colors.ttt.tile-lip)]">
      <Piece player={player} cracked={cracked} className={`w-11 h-11 ${cracked ? 'motion-safe:animate-wobble origin-[50%_60%]' : ''}`} />
    </span>
  </span>
);

/**
 * The ? button and the How to play sheet (the canvas's "How to play" artboard). It opens by itself
 * on the first visit. However it closes (Got it, ×, Escape, clicking outside) the dialog fires
 * 'close', and that's remembered in this browser, so it stays closed on later visits. ? always
 * brings it back.
 *
 * Only the first page opens it by itself (`openOnFirstVisit`): the game's ? never does.
 */
export const HowToPlay: React.FC<{ openOnFirstVisit?: boolean }> = ({ openOnFirstVisit = true }) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);

  const open = () => {
    dialogRef.current?.showModal();
    // Start on the title, like the mobile sheet, rather than jumping to the close button.
    titleRef.current?.focus();
  };
  const close = () => dialogRef.current?.close();

  // First visit in this browser: open by itself.
  useEffect(() => {
    if (!openOnFirstVisit) return;
    let active = true;
    shouldAutoOpenHowToPlay(browserStore).then((first) => {
      if (active && first) open();
    });
    return () => {
      active = false;
    };
  }, [openOnFirstVisit]);

  return (
    <>
      <ChunkyButton variant="icon" onClick={open} aria-label={HOW_TO_PLAY.title}>
        <HelpIcon />
      </ChunkyButton>

      <dialog
        ref={dialogRef}
        aria-labelledby="how-to-play-title"
        onClose={() => markHowToPlaySeen(browserStore)}
        // Clicking the backdrop (the dialog element itself, outside the sheet) closes it.
        onClick={(e) => e.target === dialogRef.current && close()}
        className="fixed inset-x-0 bottom-0 top-auto m-0 mx-auto w-full max-w-[420px] max-h-[92dvh] p-0 rounded-t-[34px] bg-ttt-tile text-ttt-ink motion-safe:animate-sheet-in backdrop:bg-ttt-ink/60"
      >
        <div className="flex flex-col gap-5 px-6 pt-3 pb-8 text-left">
          <span aria-hidden="true" className="self-center w-11 h-[5px] rounded-full bg-ttt-tile-lip" />
          <div className="flex items-center justify-between">
            <h2 id="how-to-play-title" ref={titleRef} tabIndex={-1} className="font-display font-bold text-[32px] leading-none outline-none">
              {HOW_TO_PLAY.title}
            </h2>
            <button
              type="button"
              onClick={close}
              aria-label="Close"
              className="w-11 h-11 rounded-[14px] bg-ttt-card-active shadow-[0_4px_0_theme(colors.ttt.tile-lip)] flex items-center justify-center active:translate-y-0.5 focus:outline-none focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-ttt-ink"
            >
              <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>

          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-4">
              <MiniTile player="X" />
              <p className="text-base leading-snug">{HOW_TO_PLAY.rules[0]}</p>
            </div>
            <div className="flex items-center gap-4">
              <MiniTile player="X" cracked />
              <p className="text-base leading-snug">{HOW_TO_PLAY.rules[1]}</p>
            </div>
            <div className="flex flex-col gap-1.5 py-4 px-[18px] rounded-card bg-ttt-card-active shadow-[0_5px_0_theme(colors.ttt.tile-lip)]">
              <div className="flex items-center gap-2">
                <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 18h6" />
                  <path d="M10 21h4" />
                  <path d="M12 3a6 6 0 0 0-3.6 10.8c.7.5 1.1 1.3 1.1 2.2h5c0-.9.4-1.7 1.1-2.2A6 6 0 0 0 12 3z" />
                </svg>
                <h3 className="font-display font-semibold text-lg">{HOW_TO_PLAY.tipTitle}</h3>
              </div>
              <p className="text-[15px] leading-snug text-ttt-ink-soft">{HOW_TO_PLAY.tip}</p>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <ChunkyButton variant="go" onClick={close} className="w-full focus-visible:outline-ttt-ink">
              {HOW_TO_PLAY.close}
            </ChunkyButton>
            <p className="flex items-center justify-center gap-1.5 text-sm text-ttt-ink-soft">
              <span className="sr-only">{HOW_TO_PLAY.reopenHint}</span>
              <span aria-hidden="true" className="flex items-center gap-1.5">
                Open this again any time with
                <span className="inline-flex w-[22px] h-[22px] rounded-[7px] bg-ttt-button text-ttt-on-ground items-center justify-center [&_svg]:w-3.5 [&_svg]:h-3.5">
                  <HelpIcon />
                </span>
                the ? button.
              </span>
            </p>
          </div>
        </div>
      </dialog>
    </>
  );
};
