import React, { useRef } from 'react';
import { HOW_TO_PLAY } from '@tictacthree/core';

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
        {HOW_TO_PLAY.title}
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
            {HOW_TO_PLAY.title}
          </h2>
          {HOW_TO_PLAY.rules.map((rule) => (
            <p key={rule} className="text-gray-700 text-sm mb-4">
              {rule}
            </p>
          ))}

          <h3 className="font-semibold text-gray-800 text-sm mb-1">💡 {HOW_TO_PLAY.tipTitle}</h3>
          <p className="text-sm text-gray-700 mb-5">{HOW_TO_PLAY.tip}</p>

          <button
            type="button"
            onClick={close}
            className="w-full bg-purple-600 text-white font-semibold py-2 rounded-xl hover:bg-purple-700"
          >
            {HOW_TO_PLAY.close}
          </button>
        </div>
      </dialog>
    </>
  );
};
