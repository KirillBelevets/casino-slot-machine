import { motion } from "framer-motion";
import Image from "next/image";
import { Symbol, SYMBOLS } from "@/types/game";

interface SlotReelProps {
  isRolling: boolean;
  displaySymbol: Symbol | "X";
}

export const SlotReel: React.FC<SlotReelProps> = ({
  isRolling,
  displaySymbol,
}) => {
  const renderRollingState = () => (
    <div className="w-28 h-28 flex items-center justify-center">
      <Image
        src="/images/slot-reel-rolling.gif"
        alt="Rolling"
        width={112}
        height={112}
        className="object-cover"
      />
    </div>
  );

  const renderFinalResult = () => {
    if (displaySymbol === "X") {
      return <span className="text-gray-500 text-2xl">?</span>;
    }

    return (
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
        <Image
          src={SYMBOLS[displaySymbol as Symbol]?.image}
          alt={SYMBOLS[displaySymbol as Symbol]?.name}
          width={80}
          height={80}
          className="object-contain relative z-10"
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
    );
  };

  return (
    <div className="relative">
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
          {isRolling ? renderRollingState() : renderFinalResult()}
        </div>
      </div>
    </div>
  );
};
