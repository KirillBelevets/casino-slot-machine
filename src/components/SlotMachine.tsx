"use client";

import { useState } from "react";
import { useGameStore } from "@/store/gameStore";
import { Symbol } from "@/types/game";
import { GameSession, RollResult } from "@/types/game";
import { SlotReel } from "./SlotReel";
import { GameControls } from "./GameControls";
import { GameInfo } from "./GameInfo";
import { logger } from "@/lib/logger";

export const SlotMachine: React.FC = () => {
  const {
    session,
    isRolling,
    currentResult,
    setSession,
    startRoll,
    finishRoll,
    setRollingComplete,
    cashout,
    resetGame,
  } = useGameStore();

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
        logger.error(
          "Session creation failed",
          new Error(errorData.error || "Unknown error")
        );
        alert(`Failed to start game: ${errorData.error || "Unknown error"}`);
        return;
      }

      const newSession: GameSession = await response.json();
      logger.info("New session created", {
        sessionId: newSession.id,
        credits: newSession.credits,
        userId: newSession.userId,
        isActive: newSession.isActive,
      });
      setSession(newSession);
    } catch (error) {
      logger.error(
        "Failed to start game",
        error instanceof Error ? error : new Error(String(error))
      );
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
        logger.error(
          "Roll failed",
          new Error(errorData.error || "Unknown error")
        );
        alert(`Roll failed: ${errorData.error || "Unknown error"}`);
        setReel1Rolling(false);
        setReel2Rolling(false);
        setReel3Rolling(false);
        setRollingComplete();
        return;
      }

      const result: RollResult = await response.json();

      // Validate the result structure
      if (
        !result ||
        !result.symbols ||
        !Array.isArray(result.symbols) ||
        result.symbols.length !== 3
      ) {
        logger.error(
          "Invalid roll result",
          new Error(`Invalid result structure: ${JSON.stringify(result)}`)
        );
        alert("Invalid roll result received from server");
        setReel1Rolling(false);
        setReel2Rolling(false);
        setReel3Rolling(false);
        setRollingComplete();
        return;
      }

      // Strict timing as per assignment: 1s, 2s, 3s
      logger.debug("Setting up timers for staggered reel stopping", {
        sessionId: session.id,
        symbols: result.symbols,
        isWin: result.isWin,
        reward: result.reward,
      });

      // First reel stops at 1 second
      const timer1 = setTimeout(() => {
        logger.debug("First reel stops scrolling", {
          symbol: result.symbols[0],
        });
        setReel1Rolling(false); // Only stop first reel
        // Small delay before showing result to prevent glitch
        setTimeout(() => {
          logger.debug("First reel shows result", {
            symbol: result.symbols[0],
          });
          setDisplaySymbols([result.symbols[0], "X", "X"]);
        }, 100);
      }, 1000);

      // Second reel stops at 2 seconds
      const timer2 = setTimeout(() => {
        logger.debug("Second reel stops scrolling", {
          symbol: result.symbols[1],
        });
        setReel2Rolling(false); // Only stop second reel
        // Small delay before showing result to prevent glitch
        setTimeout(() => {
          logger.debug("Second reel shows result", {
            symbol: result.symbols[1],
          });
          setDisplaySymbols([result.symbols[0], result.symbols[1], "X"]);
        }, 100);
      }, 2000);

      // Third reel stops at 3 seconds
      const timer3 = setTimeout(() => {
        logger.debug("Third reel stops scrolling", {
          symbol: result.symbols[2],
        });
        setReel3Rolling(false); // Only stop third reel
        // Small delay before showing result to prevent glitch
        setTimeout(() => {
          logger.debug("Third reel shows result", {
            symbol: result.symbols[2],
          });
          setDisplaySymbols([
            result.symbols[0],
            result.symbols[1],
            result.symbols[2],
          ]);
          finishRoll(result);

          setRollingComplete();
        }, 100);
      }, 3000);

      logger.debug("Timers set up successfully", { timer1, timer2, timer3 });
    } catch (error) {
      logger.error(
        "Failed to roll",
        error instanceof Error ? error : new Error(String(error))
      );
      alert("Failed to roll. Please try again.");
      setReel1Rolling(false);
      setReel2Rolling(false);
      setReel3Rolling(false);
      setRollingComplete();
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
      logger.error(
        "Failed to cashout",
        error instanceof Error ? error : new Error(String(error))
      );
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
            START GAME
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
        </div>

        {/* Slot Machine */}
        <div className="bg-gradient-to-b from-gray-900 to-black rounded-3xl p-8 mb-8 shadow-2xl border-4 border-yellow-500 relative overflow-hidden">
          {/* Casino machine frame */}
          <div className="absolute inset-0 bg-gradient-to-b from-yellow-400 via-yellow-500 to-yellow-600 opacity-20 rounded-3xl"></div>

          {/* Machine header */}
          <div className="text-center mb-6 relative z-10">
            <div className="bg-gradient-to-r from-red-600 to-red-800 text-white py-3 px-6 rounded-full inline-block shadow-lg">
              <h2
                className="text-2xl font-bold"
                style={{ fontFamily: "Orbitron, sans-serif" }}
              >
                SLOT MACHINE
              </h2>
            </div>
          </div>

          {/* Slot reels container - looks like real hardware */}
          <div className="bg-gradient-to-b from-gray-800 to-gray-900 rounded-2xl p-6 mb-6 border-2 border-gray-600 shadow-inner relative">
            {/* Reel frame overlay */}
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-gray-700/20 to-transparent rounded-2xl pointer-events-none"></div>

            {/* Three slot reels */}
            <div className="flex justify-center space-x-6 relative z-10">
              {[0, 1, 2].map((index) => {
                const isReelRolling =
                  index === 0
                    ? reel1Rolling
                    : index === 1
                    ? reel2Rolling
                    : reel3Rolling;

                return (
                  <SlotReel
                    key={index}
                    isRolling={isReelRolling}
                    displaySymbol={displaySymbols[index]}
                  />
                );
              })}
            </div>
          </div>

          {/* Game Controls */}
          <GameControls
            session={session}
            isRolling={isRolling}
            onRoll={handleRoll}
            onCashout={handleCashout}
            onNewGame={handleNewGame}
          />
        </div>

        {/* Game Info */}
        <GameInfo />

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
