export enum GamePhase {
  INTRO = 'INTRO',
  TUTORIAL = 'TUTORIAL',
  PLAYING = 'PLAYING',
  GAME_OVER = 'GAME_OVER'
}

export enum PlayerType {
  USER = 'USER',
  AI = 'AI'
}

export interface ScoreLog {
  value: number;
  multiplier: number; // 1, 2, 3
  label: string; // e.g., "T20", "D5", "Bull"
  player: PlayerType;
}

export interface Coordinates {
  x: number;
  y: number;
}

export interface GameState {
  phase: GamePhase;
  userScore: number;
  aiScore: number;
  currentTurn: PlayerType;
  dartsRemaining: number;
  winner: PlayerType | null;
  history: ScoreLog[];
  aiMessage: string | null;
}