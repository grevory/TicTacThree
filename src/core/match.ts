/**
 * A match is a run of games between the same two players, with a running win tally.
 * "Play again" starts a new game and keeps the tally; going Home starts a new match.
 */
import { newGame, play, type Game, type Player } from './rules';

export type Scores = Readonly<Record<Player, number>>;

export interface Match {
  readonly game: Game;
  readonly scores: Scores;
}

export type MatchAction =
  | { type: 'play'; index: number }
  /** A new game, same players: the tally is kept. */
  | { type: 'rematch' }
  /** A new match: the tally goes back to 0-0. */
  | { type: 'reset' };

export const newMatch = (): Match => ({ game: newGame(), scores: { X: 0, O: 0 } });

export const matchReducer = (match: Match, action: MatchAction): Match => {
  switch (action.type) {
    case 'play': {
      const game = play(match.game, action.index);
      if (!game) return match;
      const scores = game.winner ? { ...match.scores, [game.winner]: match.scores[game.winner] + 1 } : match.scores;
      return { game, scores };
    }
    case 'rematch':
      return { game: newGame(), scores: match.scores };
    case 'reset':
      return newMatch();
  }
};

/** Names on the player cards. X always goes first. */
export const PLAYER_NAMES: Record<Player, string> = { X: 'Player 1', O: 'Player 2' };

export const winsLabel = (wins: number): string => `${wins} ${wins === 1 ? 'win' : 'wins'}`;

/** The small line on a player's card: whose turn it is while playing, the tally once a game is won. */
export const playerStatus = (match: Match, player: Player): string => {
  if (match.game.winner) return winsLabel(match.scores[player]);
  return match.game.current === player ? 'Your turn' : 'Waiting';
};

/** Screen-reader name for a whole player card, e.g. "Player 1, X, your turn". */
export const playerCardLabel = (match: Match, player: Player): string =>
  `${PLAYER_NAMES[player]}, ${player}, ${playerStatus(match, player).toLowerCase()}`;
