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

  // Individual reel states to prevent React batching issues
  const [reel1Rolling, setReel1Rolling] = useState(false);
  const [reel2Rolling, setReel2Rolling] = useState(false);
  const [reel3Rolling, setReel3Rolling] = useState(false);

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
    // Set all reels to rolling individually to prevent batching
    setReel1Rolling(true);
    setReel2Rolling(true);
    setReel3Rolling(true);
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
        setReel1Rolling(false);
        setReel2Rolling(false);
        setReel3Rolling(false);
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
        setReel1Rolling(false);
        setReel2Rolling(false);
        setReel3Rolling(false);
        return;
      }

      // Strict timing as per assignment: 1s, 2s, 3s
      console.log("Setting up timers for staggered reel stopping...");

      // First reel stops at 1 second
      const timer1 = setTimeout(() => {
        console.log("1s: First reel stops scrolling");
        setReel1Rolling(false); // Only stop first reel
        // Small delay before showing result to prevent glitch
        setTimeout(() => {
          console.log(
            "1s + 100ms: First reel shows result:",
            result.symbols[0]
          );
          setDisplaySymbols([result.symbols[0], "X", "X"]);
        }, 100);
      }, 1000);

      // Second reel stops at 2 seconds
      const timer2 = setTimeout(() => {
        console.log("2s: Second reel stops scrolling");
        setReel2Rolling(false); // Only stop second reel
        // Small delay before showing result to prevent glitch
        setTimeout(() => {
          console.log(
            "2s + 100ms: Second reel shows result:",
            result.symbols[1]
          );
          setDisplaySymbols([result.symbols[0], result.symbols[1], "X"]);
        }, 100);
      }, 2000);

      // Third reel stops at 3 seconds
      const timer3 = setTimeout(() => {
        console.log("3s: Third reel stops scrolling");
        setReel3Rolling(false); // Only stop third reel
        // Small delay before showing result to prevent glitch
        setTimeout(() => {
          console.log(
            "3s + 100ms: Third reel shows result:",
            result.symbols[2]
          );
          setDisplaySymbols([
            result.symbols[0],
            result.symbols[1],
            result.symbols[2],
          ]);
          finishRoll(result);
        }, 100);
      }, 3000);

      console.log("Timers set up successfully. Timer IDs:", {
        timer1,
        timer2,
        timer3,
      });
    } catch (error) {
      console.error("Failed to roll:", error);
      alert("Failed to roll. Please try again.");
      setReel1Rolling(false);
      setReel2Rolling(false);
      setReel3Rolling(false);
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

      // Enhanced cashout message with user account info
      const message = `🎉 Game over! You cashed out with ${
        result.finalCredits
      } credits!
      
💰 User Account Summary:
• Total Credits: ${result.userTotalCredits}
• Total Sessions: ${result.sessionStats.totalRolls > 0 ? "Multiple" : "1"}

📊 Session Statistics:
• Total Rolls: ${result.sessionStats.totalRolls}
• Total Wins: ${result.sessionStats.totalWins}
• Total Losses: ${result.sessionStats.totalLosses}
• Session Duration: ${result.sessionStats.sessionDuration}s`;

      alert(message);
    } catch (error) {
      console.error("Failed to cashout:", error);
    }
  };

  const handleNewGame = () => {
    resetGame();
    setDisplaySymbols(["X", "X", "X"]);
    setReel1Rolling(false);
    setReel2Rolling(false);
    setReel3Rolling(false);
  };

  if (!session) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 text-white">
        <div className="text-center space-y-6">
          <h1
            className="text-6xl font-black text-yellow-400 mb-8"
            style={{ fontFamily: "Orbitron, sans-serif" }}
          >
            🎰 CASINO SLOT MACHINE 🎰
          </h1>
          <p
            className="text-xl text-gray-300 mb-8"
            style={{ fontFamily: "Chakra Petch, sans-serif" }}
          >
            Welcome to the house that always wins!
          </p>
          <button
            onClick={handleStartGame}
            className="bg-yellow-500 hover:bg-yellow-600 text-black font-bold py-4 px-8 rounded-full text-xl transition-all duration-300 transform hover:scale-105 shadow-2xl"
            style={{ fontFamily: "Press Start 2P, cursive" }}
          >
            START GAME (10 Credits)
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
          <h1
            className="text-5xl font-black text-yellow-400 mb-4"
            style={{ fontFamily: "Orbitron, sans-serif" }}
          >
            🎰 CASINO SLOT MACHINE 🎰
          </h1>
          <div
            className="text-2xl font-semibold text-white"
            style={{ fontFamily: "Chakra Petch, sans-serif" }}
          >
            Credits:{" "}
            <span className="text-yellow-400 font-bold">{session.credits}</span>
          </div>
          {/* Debug info - remove in production */}
          <div
            className="text-sm text-gray-400 mt-2"
            style={{ fontFamily: "Chakra Petch, sans-serif" }}
          >
            Session ID: {session.id}
          </div>
          {/* Test mode indicator */}
          <div
            className="text-sm text-green-400 mt-1 font-bold"
            style={{ fontFamily: "Press Start 2P, cursive" }}
          >
            🧪 TEST MODE: Forced win every 5th roll
          </div>
          {/* Debug reel states - remove in production */}
          <div className="text-sm text-blue-400 mt-1 font-mono">
            Reel States: [
            {`Reel1: ${reel1Rolling ? "ROLLING" : "STOPPED"} | Reel2: ${
              reel2Rolling ? "ROLLING" : "STOPPED"
            } | Reel3: ${reel3Rolling ? "ROLLING" : "STOPPED"}`}
            ]
          </div>
          <div className="text-sm text-purple-400 mt-1 font-mono">
            Display: [
            {displaySymbols
              .map((symbol, i) => (symbol === "X" ? "X" : symbol))
              .join(" | ")}
            ]
          </div>
        </div>

        {/* Slot Machine */}
        <div className="bg-gradient-to-b from-gray-900 to-black rounded-3xl p-8 mb-8 shadow-2xl border-4 border-yellow-500 relative overflow-hidden">
          {/* Casino machine frame */}
          <div className="absolute inset-0 bg-gradient-to-b from-yellow-400 via-yellow-500 to-yellow-600 opacity-20 rounded-3xl"></div>

          {/* Machine header */}
          <div className="text-center mb-6 relative z-10">
            <div className="bg-gradient-to-r from-red-600 to-red-800 text-white py-3 px-6 rounded-full inline-block shadow-lg">
              <h2 className="text-2xl font-bold">🎰 SLOT MACHINE 🎰</h2>
            </div>
          </div>

          {/* Slot reels container - looks like real hardware */}
          <div className="bg-gradient-to-b from-gray-800 to-gray-900 rounded-2xl p-6 mb-6 border-2 border-gray-600 shadow-inner relative">
            {/* Reel frame overlay */}
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-gray-700/20 to-transparent rounded-2xl pointer-events-none"></div>

            {/* Three slot reels */}
            <div className="flex justify-center space-x-6 relative z-10">
              {[0, 1, 2].map((index) => {
                // Get the rolling state for this specific reel
                const isReelRolling =
                  index === 0
                    ? reel1Rolling
                    : index === 1
                    ? reel2Rolling
                    : reel3Rolling;

                console.log(
                  `Rendering reel ${index}: isReelRolling = ${isReelRolling}, displaySymbols[${index}] = ${displaySymbols[index]}`
                );
                return (
                  <div key={index} className="relative">
                    {/* Individual reel frame */}
                    <div className="w-28 h-28 bg-gradient-to-b from-gray-700 to-gray-800 rounded-xl border-4 border-gray-600 shadow-lg overflow-hidden relative">
                      {/* Reel window highlight */}
                      <div className="absolute inset-0 border-2 border-yellow-400 rounded-lg pointer-events-none opacity-60 z-10"></div>

                      {/* Rolling symbols container */}
                      <div
                        className="flex flex-col items-center justify-center overflow-hidden relative"
                        style={{ height: "7rem" }}
                      >
                        {/* Show rolling GIF or final result */}
                        {isReelRolling ? (
                          /* Show rolling GIF during roll */
                          <div className="w-28 h-28 flex items-center justify-center">
                            <img
                              src="/images/slot-reel-rolling.gif"
                              alt="Rolling"
                              className="w-28 h-28 object-cover"
                            />
                          </div>
                        ) : (
                          /* Show final result with BOOM effect */
                          <motion.div
                            className="w-28 h-28 flex items-center justify-center"
                            initial={{
                              scale: 0,
                              opacity: 0,
                              rotate: -180,
                              filter: "blur(8px)",
                            }}
                            animate={{
                              scale: [0, 1.3, 0.9, 1.1, 1],
                              opacity: [0, 1, 1, 1, 1],
                              rotate: [-180, 0, 10, -5, 0],
                              filter: [
                                "blur(8px)",
                                "blur(4px)",
                                "blur(2px)",
                                "blur(0px)",
                                "blur(0px)",
                              ],
                            }}
                            transition={{
                              duration: 0.8,
                              times: [0, 0.3, 0.6, 0.8, 1],
                              ease: "easeOut",
                            }}
                          >
                            {displaySymbols[index] === "X" ? (
                              /* Show empty state initially */
                              <div className="w-20 h-20 bg-gray-700 rounded-lg border-2 border-gray-600 flex items-center justify-center">
                                <span className="text-gray-500 text-2xl">
                                  ?
                                </span>
                              </div>
                            ) : (
                              /* Show final result with BOOM effect */
                              <motion.div
                                className="relative"
                                initial={{
                                  scale: 0,
                                  rotate: -180,
                                  filter: "blur(8px)",
                                }}
                                animate={{
                                  scale: [0, 1.3, 0.9, 1.1, 1],
                                  rotate: [-180, 0, 10, -5, 0],
                                  filter: [
                                    "blur(8px)",
                                    "blur(4px)",
                                    "blur(2px)",
                                    "blur(0px)",
                                    "blur(0px)",
                                  ],
                                }}
                                transition={{
                                  duration: 0.8,
                                  times: [0, 0.3, 0.6, 0.8, 1],
                                  ease: "easeOut",
                                }}
                              >
                                {/* Glow effect */}
                                <motion.div
                                  className="absolute inset-0 bg-yellow-400 rounded-full opacity-0 blur-xl"
                                  animate={{
                                    opacity: [0, 0.8, 0],
                                    scale: [0.5, 2, 0],
                                  }}
                                  transition={{
                                    duration: 0.6,
                                    ease: "easeOut",
                                  }}
                                />

                                {/* Main image */}
                                <img
                                  src={
                                    SYMBOLS[displaySymbols[index] as Symbol]
                                      ?.image
                                  }
                                  alt={
                                    SYMBOLS[displaySymbols[index] as Symbol]
                                      ?.name
                                  }
                                  className="w-20 h-20 object-contain relative z-10"
                                />

                                {/* Particle effects */}
                                <motion.div
                                  className="absolute inset-0 pointer-events-none"
                                  initial={{ opacity: 0 }}
                                  animate={{ opacity: [0, 1, 0] }}
                                  transition={{ duration: 0.8 }}
                                >
                                  {/* Top particle */}
                                  <motion.div
                                    className="absolute top-0 left-1/2 w-2 h-2 bg-yellow-400 rounded-full"
                                    animate={{
                                      y: [0, -20, -40],
                                      x: [0, -10, -20],
                                      opacity: [1, 0.8, 0],
                                    }}
                                    transition={{ duration: 0.6, delay: 0.1 }}
                                  />
                                  {/* Bottom particle */}
                                  <motion.div
                                    className="absolute bottom-0 left-1/2 w-2 h-2 bg-yellow-400 rounded-full"
                                    animate={{
                                      y: [0, 20, 40],
                                      x: [0, 10, 20],
                                      opacity: [1, 0.8, 0],
                                    }}
                                    transition={{ duration: 0.6, delay: 0.2 }}
                                  />
                                  {/* Left particle */}
                                  <motion.div
                                    className="absolute left-0 top-1/2 w-2 h-2 bg-yellow-400 rounded-full"
                                    animate={{
                                      x: [0, -20, -40],
                                      y: [0, -10, -20],
                                      opacity: [1, 0.8, 0],
                                    }}
                                    transition={{ duration: 0.6, delay: 0.3 }}
                                  />
                                  {/* Right particle */}
                                  <motion.div
                                    className="absolute right-0 top-1/2 w-2 h-2 bg-yellow-400 rounded-full"
                                    animate={{
                                      x: [0, 20, 40],
                                      y: [0, 10, 20],
                                      opacity: [1, 0.8, 0],
                                    }}
                                    transition={{ duration: 0.6, delay: 0.4 }}
                                  />
                                </motion.div>
                              </motion.div>
                            )}
                          </motion.div>
                        )}
                      </div>
                    </div>

                    {/* Reel number indicator */}
                    <div className="text-center mt-2">
                      <span
                        className="text-yellow-400 font-bold text-sm"
                        style={{ fontFamily: "Press Start 2P, cursive" }}
                      >
                        REEL {index + 1}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Game Controls */}
          <div className="flex justify-center space-x-4 relative z-10">
            <button
              onClick={handleRoll}
              disabled={isRolling || session.credits < 1}
              className={`
                px-6 py-3 rounded-xl font-bold text-lg transition-all duration-300 transform hover:scale-105
                ${
                  isRolling || session.credits < 1
                    ? "bg-gray-600 text-gray-400 cursor-not-allowed"
                    : "bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white shadow-xl"
                }
                border-2 ${
                  isRolling || session.credits < 1
                    ? "border-gray-500"
                    : "border-green-400"
                }
              `}
              style={{ fontFamily: "Press Start 2P, cursive" }}
            >
              {isRolling ? "SPINNING..." : "PULL (1 Credit)"}
            </button>

            <button
              onClick={handleCashout}
              disabled={isRolling}
              className="px-6 py-3 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white rounded-xl font-bold text-lg transition-all duration-300 transform hover:scale-105 shadow-xl border-2 border-red-400"
              style={{ fontFamily: "Press Start 2P, cursive" }}
            >
              CASH OUT
            </button>

            <button
              onClick={handleNewGame}
              disabled={isRolling}
              className="px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white rounded-xl font-bold text-lg transition-all duration-300 transform hover:scale-105 shadow-xl border-2 border-blue-400"
              style={{ fontFamily: "Press Start 2P, cursive" }}
            >
              NEW GAME
            </button>
          </div>

          {/* Spinning Status - Fixed position to prevent layout shift */}
          <div className="mt-6 text-center">
            <div className="h-8 flex items-center justify-center">
              {isRolling && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className="text-xl font-bold text-yellow-400 bg-gray-800 px-4 py-2 rounded-full shadow-lg"
                  style={{ fontFamily: "Press Start 2P, cursive" }}
                >
                  SPINNING...
                </motion.div>
              )}
            </div>
          </div>
        </div>

        {/* Game Info */}
        <div className="bg-gray-800 rounded-2xl p-6 shadow-2xl">
          <h2
            className="text-2xl font-bold text-yellow-400 mb-4"
            style={{ fontFamily: "Orbitron, sans-serif" }}
          >
            🎯 How to Win
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            {Object.values(SYMBOLS).map((symbol) => (
              <div key={symbol.symbol} className="bg-gray-700 rounded-lg p-4">
                <div className="flex justify-center mb-2">
                  <img
                    src={symbol.image}
                    alt={symbol.name}
                    className="w-16 h-16 object-contain"
                  />
                </div>
                <div
                  className="text-sm text-gray-300"
                  style={{ fontFamily: "Chakra Petch, sans-serif" }}
                >
                  {symbol.name}
                </div>
                <div
                  className="text-lg font-semibold text-yellow-400"
                  style={{ fontFamily: "Press Start 2P, cursive" }}
                >
                  {symbol.reward} Credits
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Last Result */}
        {currentResult && (
          <div className="mt-8 bg-gray-800 rounded-2xl p-6 shadow-2xl">
            <h3
              className="text-xl font-bold text-center mb-4"
              style={{ fontFamily: "Orbitron, sans-serif" }}
            >
              {currentResult.isWin
                ? "🎉 WINNER! 🎉"
                : "😔 Better luck next time!"}
            </h3>
            <div className="text-center">
              <div
                className="text-lg"
                style={{ fontFamily: "Chakra Petch, sans-serif" }}
              >
                Result: {currentResult.symbols.join(" - ")}
              </div>
              {currentResult.isWin && (
                <div
                  className="text-2xl font-bold text-yellow-400 mt-2"
                  style={{ fontFamily: "Press Start 2P, cursive" }}
                >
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
