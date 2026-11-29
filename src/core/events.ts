/**
 * What just happened, as a list of events. Sounds, haptics, animations and screen-reader
 * announcements all react to these, on web and mobile, for local taps and (later) moves
 * that arrive from an online opponent.
 */
import { canPlay, MAX_PIECES, newGame, play, type Game, type Player } from './rules';

export type GameEvent =
  /** A piece landed on a square. */
  | { type: 'drop'; player: Player; square: number }
  /** A player's oldest piece popped off, because they placed another. */
  | { type: 'pop'; player: Player; square: number }
  | { type: 'win'; player: Player; line: readonly number[] }
  /** A tap that couldn't be played: an occupied square, or the game is over. */
  | { type: 'invalid'; square: number }
  /** The board was cleared for a new game. */
  | { type: 'reset' };

/** The events one allowed move causes, in the order they should be felt: drop, then pop, then win. */
const moveEvents = (before: Game, square: number, after: Game): GameEvent[] => {
  const player = before.current;
  const events: GameEvent[] = [{ type: 'drop', player, square }];
  if (before.pieces[player].length === MAX_PIECES) {
    events.push({ type: 'pop', player, square: before.pieces[player][0] });
  }
  if (after.winner) events.push({ type: 'win', player: after.winner, line: after.line! });
  return events;
};

const isContinuationOf = (longer: readonly number[], shorter: readonly number[]) =>
  longer.length >= shorter.length && shorter.every((m, i) => longer[i] === m);

/**
 * The events between two states of a game. If `next` continues `prev`, one set of move events per
 * new move (an online opponent may send several at once after a reconnect). Anything else is a new
 * game: a reset, followed by the moves of the new game if it already has any.
 */
export const diffEvents = (prev: Game, next: Game): GameEvent[] => {
  const continues = isContinuationOf(next.moves, prev.moves);
  const events: GameEvent[] = continues ? [] : [{ type: 'reset' }];

  let game = continues ? prev : newGame();
  for (const square of next.moves.slice(game.moves.length)) {
    const after = play(game, square);
    if (!after) break; // Can't happen for a Game built by the rules; stop rather than invent events.
    events.push(...moveEvents(game, square, after));
    game = after;
  }
  return events;
};

/** Events for a tap: the move's events if it's allowed, otherwise a single 'invalid'. */
export const tapEvents = (game: Game, square: number): GameEvent[] => {
  if (!canPlay(game, square)) return [{ type: 'invalid', square }];
  return moveEvents(game, square, play(game, square)!);
};
