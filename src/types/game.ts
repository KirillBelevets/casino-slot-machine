export type Symbol = "C" | "L" | "O" | "W";

export interface SymbolInfo {
  symbol: Symbol;
  name: string;
  reward: number;
  color: string;
  image: string; // Path to the fruit image
}

export const SYMBOLS: Record<Symbol, SymbolInfo> = {
  C: {
    symbol: "C",
    name: "Cherry",
    reward: 10,
    color: "text-red-500",
    image: "/images/cherry.png",
  },
  L: {
    symbol: "L",
    name: "Lemon",
    reward: 20,
    color: "text-yellow-500",
    image: "/images/lemon.png",
  },
  O: {
    symbol: "O",
    name: "Orange",
    reward: 30,
    color: "text-orange-500",
    image: "/images/orange.png",
  },
  W: {
    symbol: "W",
    name: "Watermelon",
    reward: 40,
    color: "text-green-500",
    image: "/images/watermelon.png",
  },
};

export interface UserAccount {
  id: string;
  totalCredits: number;
  totalSessions: number;
  totalWinnings: number;
  createdAt: Date;
  lastActiveAt: Date;
}

export interface GameSession {
  id: string;
  userId: string;
  credits: number;
  isActive: boolean;
  createdAt: Date;
  endedAt?: Date;
  finalCredits?: number;
  totalRolls: number;
  totalWins: number;
  totalLosses: number;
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
  userTotalCredits: number;
  sessionStats: {
    totalRolls: number;
    totalWins: number;
    totalLosses: number;
    sessionDuration: number;
  };
}
