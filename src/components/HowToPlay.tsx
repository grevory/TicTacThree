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
            Each player can only have 3 pieces. When all 3 are placed, you must move your oldest
            piece to an empty square.
          </p>

          <h3 className="font-semibold text-gray-800 text-sm mb-1">Colors</h3>
          <ul className="text-sm mb-4 space-y-1">
            <li className="text-emerald-600">🟢 Emerald glow = X's next piece to move</li>
            <li className="text-pink-600">🔴 Pink glow = O's next piece to move</li>
            <li className="text-yellow-700">🟡 Yellow = the piece you must move now</li>
          </ul>

          <h3 className="font-semibold text-gray-800 text-sm mb-1">💡 Strategy tip</h3>
          <p className="text-sm text-gray-700 mb-5">
            Plan which piece you'll need to move next, and watch your opponent's oldest pieces to
            predict their moves.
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
