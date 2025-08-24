import { SYMBOLS } from "@/types/game";
import Image from "next/image";

export const GameInfo: React.FC = () => {
  return (
    <div className="bg-gray-800 rounded-2xl p-6 shadow-2xl">
      <h2
        className="text-2xl font-bold text-yellow-400 mb-4"
        style={{ fontFamily: "Orbitron, sans-serif" }}
      >
        How to Win
      </h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
        {Object.values(SYMBOLS).map((symbol) => (
          <div key={symbol.symbol} className="bg-gray-700 rounded-lg p-4">
            <div className="flex justify-center mb-2">
              <Image
                src={symbol.image}
                alt={symbol.name}
                width={64}
                height={64}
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
  );
};
