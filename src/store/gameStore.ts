import { create } from "zustand";
import { GameSession, RollResult, Symbol } from "@/types/game";

interface GameState {
  session: GameSession | null;
  isRolling: boolean;
  currentResult: RollResult | null;
  rollHistory: RollResult[];

  // Actions
  setSession: (session: GameSession) => void;
  startRoll: () => void;
  finishRoll: (result: RollResult) => void;
  setRollingComplete: () => void;
  cashout: () => void;
  resetGame: () => void;
}

export const useGameStore = create<GameState>((set, get) => ({
  session: null,
  isRolling: false,
  currentResult: null,
  rollHistory: [],

  setSession: (session) => set({ session }),

  startRoll: () => set({ isRolling: true }),

  finishRoll: (result) =>
    set((state) => ({
      isRolling: false,
      currentResult: result,
      rollHistory: [...state.rollHistory, result],
      session: state.session
        ? {
            ...state.session,
            credits: result.newCredits,
          }
        : null,
    })),

  setRollingComplete: () => set({ isRolling: false }),

  cashout: () =>
    set((state) => ({
      session: state.session
        ? {
            ...state.session,
            isActive: false,
          }
        : null,
      currentResult: null,
    })),

  resetGame: () =>
    set({
      session: null,
      isRolling: false,
      currentResult: null,
      rollHistory: [],
    }),
}));
