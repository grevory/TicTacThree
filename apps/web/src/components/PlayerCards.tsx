import React from 'react';
import { nameOf, PEOPLE, personOf, pieceOf, playerCardLabel, playerStatus, type Match, type Person } from '@tictacthree/core';
import { Piece } from './Piece';

const Crown = () => (
  <span
    aria-hidden="true"
    className="absolute -top-3.5 right-2.5 w-[30px] h-[30px] rounded-full bg-ttt-go shadow-[0_3px_0_theme(colors.ttt.go-lip)] flex items-center justify-center"
    data-testid="crown"
  >
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className="text-ttt-ink">
      <path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5L3 8z" />
    </svg>
  </span>
);

/** One person's card: raised and white on their turn (or once they've won), sunk and purple otherwise. */
const PlayerCard: React.FC<{ match: Match; person: Person }> = ({ match, person }) => {
  const { game } = match;
  const active = personOf(match, game.current) === person; // the winner stays current once the game is won
  const won = game.winner !== null && personOf(match, game.winner) === person;

  return (
    <div
      data-testid={`player-card-${person}`}
      className={`relative flex-1 min-w-0 flex items-center gap-2.5 py-3 px-3.5 rounded-card transition-transform duration-150 ${
        active ? 'bg-ttt-card-active shadow-lip-card-active -translate-y-1' : 'bg-ttt-card-idle shadow-lip-card-idle'
      }`}
    >
      <Piece player={pieceOf(match, person)} className="w-10 h-10 shrink-0" />
      {/* Read as one phrase ("Player 1, X, your turn"); the visible text is for sighted players. */}
      <span className="sr-only">{playerCardLabel(match, person)}</span>
      <div aria-hidden="true" className="flex flex-col gap-0.5 min-w-0 text-left">
        <span className={`font-display font-semibold text-lg truncate ${active ? 'text-ttt-ink' : 'text-ttt-on-ground'}`}>
          {nameOf(match, person)}
        </span>
        <span className={`text-[13px] ${active ? 'text-ttt-ink-soft' : 'text-ttt-on-ground-soft'}`}>{playerStatus(match, person)}</span>
      </div>
      {won && <Crown />}
    </div>
  );
};

export const PlayerCards: React.FC<{ match: Match }> = ({ match }) => (
  <div className="flex gap-3">
    {PEOPLE.map((person) => (
      <PlayerCard key={person} match={match} person={person} />
    ))}
  </div>
);
