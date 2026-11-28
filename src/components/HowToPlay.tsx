import React, { useRef } from 'react';

export const HowToPlay: React.FC = () => {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const open = () => dialogRef.current?.showModal();
  const close = () => dialogRef.current?.close();

  return (
    <>
      <button
        type="button"
        onClick={open}
        className="text-sm text-purple-600 underline underline-offset-2 hover:text-purple-800"
      >
        How to play
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby="how-to-play-title"
        // Clicking the backdrop (the dialog element itself, outside the panel) closes it.
        onClick={(e) => e.target === dialogRef.current && close()}
        className="rounded-2xl p-0 shadow-2xl max-w-sm w-[calc(100%-2rem)] backdrop:bg-black/50"
      >
        <div className="p-6 text-left">
          <h2 id="how-to-play-title" className="text-xl font-bold text-gray-800 mb-3">
            How to play
          </h2>
          <p className="text-gray-700 text-sm mb-4">
            Take turns placing pieces on empty squares. You can have only 3 on the board: when you
            place your 4th, your oldest piece disappears.
          </p>

          <p className="text-gray-700 text-sm mb-4">
            Pieces fade as they age. The faintest piece of each color is the next one to go.
          </p>

          <h3 className="font-semibold text-gray-800 text-sm mb-1">💡 Strategy tip</h3>
          <p className="text-sm text-gray-700 mb-5">
            A line that uses your faintest piece breaks on your next turn. Watch your opponent's
            faintest piece too: the square it leaves behind opens up.
          </p>

          <button
            type="button"
            onClick={close}
            className="w-full bg-purple-600 text-white font-semibold py-2 rounded-xl hover:bg-purple-700"
          >
            Got it
          </button>
        </div>
      </dialog>
    </>
  );
};
