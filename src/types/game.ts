export type GameState = 'TITLE_MENU' | 'PLAYING' | 'PAUSED' | 'GAME_OVER';

export type Difficulty = 'easy' | 'medium' | 'hard';

export type Language = 'en' | 'uz';

export interface ActiveWord {
  id: number;
  text: string;
  typed: string;
  lane: 0 | 1 | 2;
  /** Normalized progress along road: 0 = horizon, 1 = car bumper */
  progress: number;
  /** Speed multiplier specific to this word */
  speedFactor: number;
  /** Visual state when cleared or collided */
  status: 'active' | 'cleared' | 'hit';
  /** Timestamp when status became cleared/hit for exit animation */
  resolvedAt?: number;
  /** Slight visual wrong-key shake timestamp */
  errorAt?: number;
}

export interface FloatingPopup {
  id: number;
  text: string;
  subtext?: string;
  xPercent: number;
  yPercent: number;
  variant: 'score' | 'combo' | 'damage' | 'speed';
  createdAt: number;
}

export interface LaserPulse {
  id: number;
  targetX: number;
  targetY: number;
  sourceX: number;
  sourceY: number;
  createdAt: number;
}

export interface BurstEvent {
  id: number;
  xNorm: number;
  yNorm: number;
  kind: 'clear' | 'collision' | 'spark';
  color?: string;
}

export interface DifficultyConfig {
  id: Difficulty;
  label: string;
  summary: string;
  baseSpeedKmh: number;
  maxSpeedKmh: number;
  /** Base progress units per second at start */
  baseApproachRate: number;
  /** Maximum approach rate */
  maxApproachRate: number;
  /** Starting spawn interval in ms */
  baseSpawnMs: number;
  /** Minimum spawn interval in ms */
  minSpawnMs: number;
  /** Maximum simultaneous active words */
  maxActiveWords: number;
  /** Score multiplier */
  scoreMultiplier: number;
  /** Rate at which speed increases per word cleared */
  rampPerWord: number;
}

export interface HighScoreMap {
  [key: string]: number;
}

export interface GameStats {
  wordsCleared: number;
  keystrokes: number;
  correctKeystrokes: number;
  maxCombo: number;
  maxSpeedKmh: number;
  isNewRecord: boolean;
}
