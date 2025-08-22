export type Symbol = "C" | "L" | "O" | "W";

export interface SymbolInfo {
  symbol: Symbol;
  name: string;
  reward: number;
  color: string;
}

export const SYMBOLS: Record<Symbol, SymbolInfo> = {
  C: { symbol: "C", name: "Cherry", reward: 10, color: "text-red-500" },
  L: { symbol: "L", name: "Lemon", reward: 20, color: "text-yellow-500" },
  O: { symbol: "O", name: "Orange", reward: 30, color: "text-orange-500" },
  W: { symbol: "W", name: "Watermelon", reward: 40, color: "text-green-500" },
};

export interface GameSession {
  id: string;
  credits: number;
  isActive: boolean;
  createdAt: Date;
}

export interface RollResult {
  symbols: [Symbol, Symbol, Symbol];
  isWin: boolean;
  reward: number;
  newCredits: number;
}

export interface RollRequest {
  sessionId: string;
}

export interface CashoutRequest {
  sessionId: string;
}

export interface CashoutResponse {
  finalCredits: number;
  sessionClosed: boolean;
}
