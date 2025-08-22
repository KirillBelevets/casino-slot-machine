"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useGameStore } from "@/store/gameStore";
import { SYMBOLS, Symbol } from "@/types/game";
import { GameSession, RollResult } from "@/types/game";

interface SlotReelProps {
  symbol: Symbol | "X";
  isSpinning: boolean;
  delay: number;
  onStop: () => void;
}

const SlotReel: React.FC<SlotReelProps> = ({
  symbol,
  isSpinning,
  delay,
  onStop,
}) => {
  useEffect(() => {
    if (isSpinning) {
      const timer = setTimeout(() => {
        onStop();
      }, delay);
      return () => clearTimeout(timer);
    }
  }, [isSpinning, delay, onStop]);

  return (
    <motion.div
      className={`
        w-24 h-24 border-2 border-gray-300 rounded-lg flex items-center justify-center text-4xl font-bold
        ${
          symbol === "X"
            ? "text-gray-500"
            : SYMBOLS[symbol as Symbol]?.color || "text-gray-700"
        }
        ${isSpinning ? "bg-yellow-100" : "bg-white"}
      `}
      animate={
        isSpinning
          ? {
              scale: [1, 1.1, 1],
              rotate: [0, 5, -5, 0],
            }
          : {}
      }
      transition={{
        duration: 0.5,
        repeat: isSpinning ? Infinity : 0,
        ease: "easeInOut",
      }}
    >
      {symbol}
    </motion.div>
  );
};

export const SlotMachine: React.FC = () => {
  const {
    session,
    isRolling,
    currentResult,
    setSession,
    startRoll,
    finishRoll,
    cashout,
    resetGame,
  } = useGameStore();
  const [reelStates, setReelStates] = useState<[boolean, boolean, boolean]>([
    false,
    false,
    false,
  ]);
  const [displaySymbols, setDisplaySymbols] = useState<
    [Symbol | "X", Symbol | "X", Symbol | "X"]
  >(["X", "X", "X"]);

  const handleStartGame = async () => {
    try {
      const response = await fetch("/api/session", { method: "POST" });

      if (!response.ok) {
        const errorData = await response.json();
        console.error("Session creation failed:", errorData);
        alert(`Failed to start game: ${errorData.error || "Unknown error"}`);
        return;
      }

      const newSession: GameSession = await response.json();
      console.log("New session created:", newSession);
      setSession(newSession);
    } catch (error) {
      console.error("Failed to start game:", error);
      alert("Failed to start game. Please try again.");
    }
  };

  const handleRoll = async () => {
    if (!session || isRolling) return;

    startRoll();
    setReelStates([true, true, true]);
    setDisplaySymbols(["X", "X", "X"]);

    try {
      const response = await fetch("/api/roll", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId: session.id }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error("Roll failed:", errorData);
        alert(`Roll failed: ${errorData.error || "Unknown error"}`);
        setReelStates([false, false, false]);
        return;
      }

      const result: RollResult = await response.json();
      console.log("Roll result:", result);

      // Validate the result structure
      if (
        !result ||
        !result.symbols ||
        !Array.isArray(result.symbols) ||
        result.symbols.length !== 3
      ) {
        console.error("Invalid roll result:", result);
        alert("Invalid roll result received from server");
        setReelStates([false, false, false]);
        return;
      }

      // Stop reels with delays
      setTimeout(() => {
        setReelStates([false, true, true]);
        setDisplaySymbols([result.symbols[0], "X", "X"]);
      }, 1000);

      setTimeout(() => {
        setReelStates([false, false, true]);
        setDisplaySymbols([result.symbols[0], result.symbols[1], "X"]);
      }, 2000);

      setTimeout(() => {
        setReelStates([false, false, false]);
        setDisplaySymbols([
          result.symbols[0],
          result.symbols[1],
          result.symbols[2],
        ]);
        finishRoll(result);
      }, 3000);
    } catch (error) {
      console.error("Failed to roll:", error);
      alert("Failed to roll. Please try again.");
      setReelStates([false, false, false]);
    }
  };

  const handleCashout = async () => {
    if (!session) return;

    try {
      const response = await fetch("/api/cashout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId: session.id }),
      });

      const result = await response.json();
      cashout();
      alert(`Game over! You cashed out with ${result.finalCredits} credits!`);
    } catch (error) {
      console.error("Failed to cashout:", error);
    }
  };

  const handleNewGame = () => {
    resetGame();
    setDisplaySymbols(["X", "X", "X"]);
    setReelStates([false, false, false]);
  };

  if (!session) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 text-white">
        <div className="text-center space-y-6">
          <h1 className="text-6xl font-bold text-yellow-400 mb-8">
            🎰 CASINO SLOT MACHINE 🎰
          </h1>
          <p className="text-xl text-gray-300 mb-8">
            Welcome to the house that always wins!
          </p>
          <button
            onClick={handleStartGame}
            className="bg-yellow-500 hover:bg-yellow-600 text-black font-bold py-4 px-8 rounded-full text-xl transition-all duration-300 transform hover:scale-105 shadow-2xl"
          >
            START GAME (50 Credits)
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 text-white p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold text-yellow-400 mb-4">
            🎰 CASINO SLOT MACHINE 🎰
          </h1>
          <div className="text-2xl font-semibold text-white">
            Credits: <span className="text-yellow-400">{session.credits}</span>
          </div>
          {/* Debug info - remove in production */}
          <div className="text-sm text-gray-400 mt-2">
            Session ID: {session.id}
          </div>
          {/* Test mode indicator */}
          <div className="text-sm text-green-400 mt-1 font-bold">
            🧪 TEST MODE: Forced win every 5th roll
          </div>
        </div>

        {/* Slot Machine */}
        <div className="bg-gray-800 rounded-2xl p-8 mb-8 shadow-2xl">
          <div className="flex justify-center space-x-4 mb-8">
            {[0, 1, 2].map((index) => (
              <SlotReel
                key={index}
                symbol={displaySymbols[index]}
                isSpinning={reelStates[index]}
                delay={(index + 1) * 1000}
                onStop={() => {}}
              />
            ))}
          </div>

          {/* Game Controls */}
          <div className="flex justify-center space-x-4">
            <button
              onClick={handleRoll}
              disabled={isRolling || session.credits < 1}
              className={`
                px-8 py-4 rounded-full font-bold text-lg transition-all duration-300 transform hover:scale-105
                ${
                  isRolling || session.credits < 1
                    ? "bg-gray-500 cursor-not-allowed"
                    : "bg-green-500 hover:bg-green-600 shadow-2xl"
                }
              `}
            >
              {isRolling ? "🎰 SPINNING... 🎰" : "🎰 PULL LEVER (1 Credit) 🎰"}
            </button>

            <button
              onClick={handleCashout}
              disabled={isRolling}
              className="px-8 py-4 bg-red-500 hover:bg-red-600 rounded-full font-bold text-lg transition-all duration-300 transform hover:scale-105 shadow-2xl"
            >
              💰 CASH OUT 💰
            </button>

            <button
              onClick={handleNewGame}
              disabled={isRolling}
              className="px-8 py-4 bg-blue-500 hover:bg-blue-600 rounded-full font-bold text-lg transition-all duration-300 transform hover:scale-105 shadow-2xl"
            >
              🆕 NEW GAME 🆕
            </button>
          </div>
        </div>

        {/* Game Info */}
        <div className="bg-gray-800 rounded-2xl p-6 shadow-2xl">
          <h2 className="text-2xl font-bold text-yellow-400 mb-4">
            🎯 How to Win
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            {Object.values(SYMBOLS).map((symbol) => (
              <div key={symbol.symbol} className="bg-gray-700 rounded-lg p-4">
                <div className={`text-3xl font-bold ${symbol.color}`}>
                  {symbol.symbol}
                </div>
                <div className="text-sm text-gray-300">{symbol.name}</div>
                <div className="text-lg font-semibold text-yellow-400">
                  {symbol.reward} Credits
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Last Result */}
        {currentResult && (
          <div className="mt-8 bg-gray-800 rounded-2xl p-6 shadow-2xl">
            <h3 className="text-xl font-bold text-center mb-4">
              {currentResult.isWin
                ? "🎉 WINNER! 🎉"
                : "😔 Better luck next time!"}
            </h3>
            <div className="text-center">
              <div className="text-lg">
                Result: {currentResult.symbols.join(" - ")}
              </div>
              {currentResult.isWin && (
                <div className="text-2xl font-bold text-yellow-400 mt-2">
                  +{currentResult.reward} Credits!
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
