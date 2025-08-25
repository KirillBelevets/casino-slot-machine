import { GameSession } from "@/types/game";

interface GameControlsProps {
  session: GameSession;
  isRolling: boolean;
  onRoll: () => void;
  onCashout: () => void;
  onNewGame: () => void;
}

export const GameControls: React.FC<GameControlsProps> = ({
  session,
  isRolling,
  onRoll,
  onCashout,
  onNewGame,
}) => {
  return (
    <div className="flex justify-center space-x-4 relative z-10">
      <button
        onClick={onRoll}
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
        style={{ fontFamily: "Orbitron, sans-serif" }}
      >
        {isRolling ? "SPINNING..." : "PULL (1 Credit)"}
      </button>

      <button
        onClick={onCashout}
        disabled={isRolling}
        className="px-6 py-3 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white rounded-xl font-bold text-lg transition-all duration-300 transform hover:scale-105 shadow-xl border-2 border-red-400"
        style={{ fontFamily: "Chakra Petch, sans-serif" }}
      >
        CASH OUT
      </button>

      <button
        onClick={onNewGame}
        disabled={isRolling}
        className={`
          px-6 py-3 rounded-xl font-bold text-lg transition-all duration-300 transform hover:scale-105
          ${
            isRolling
              ? "bg-gray-600 text-gray-400 cursor-not-allowed"
              : "bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white shadow-xl"
          }
          border-2 ${isRolling ? "border-gray-500" : "border-blue-400"}
        `}
        style={{ fontFamily: "Orbitron, sans-serif" }}
      >
        NEW GAME
      </button>
    </div>
  );
};
