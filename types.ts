
export enum GameStatus {
  IDLE = 'IDLE',
  FLYING = 'FLYING',
  CRASHED = 'CRASHED',
  WAITING = 'WAITING'
}

export interface User {
  username: string;
  balance: number;
  history: HistoryItem[];
  role: 'pilot' | 'owner';
}

export interface UserRecord extends User {
  password?: string;
}

export interface Bet {
  amount: number;
  autoCashOut?: number;
  cashedOut: boolean;
  wonAmount?: number;
}

export interface HistoryItem {
  id: string;
  multiplier: number;
  timestamp: number;
}

export interface AIAdvice {
  riskLevel: 'Low' | 'Medium' | 'High';
  strategy: string;
  prediction: string;
}

export interface AutoBetConfig {
  enabled: boolean;
  baseAmount: number;
  autoCashOut?: number;
  rounds: number; // 0 for infinite
  stopOnProfit?: number;
  stopOnLoss?: number;
}

export interface GameSettings {
  soundEnabled: boolean;
  masterVolume: number;
  animationsEnabled: boolean;
  showLiveFeed: boolean;
}

export interface GameConfig {
  houseEdge: number;
  minBet: number;
  maxBet: number;
}
