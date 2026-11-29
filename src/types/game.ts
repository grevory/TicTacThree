export type Player = 'X' | 'O';
export type Board = (Player | null)[];
export type Move = {
  position: number;
};
export type GameHistory = Record<Player, Move[]>;
// No 'draw': each player has at most 3 pieces, so the board never fills (proved in core/rules.test.ts).
export type GameState = 'playing' | 'won';