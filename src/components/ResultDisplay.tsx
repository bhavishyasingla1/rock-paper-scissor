import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import type { GameResult } from "../lib/gameLogic";

interface ResultDisplayProps {
  result: GameResult | null;
  show: boolean;
}

export default function ResultDisplay({ result, show }: ResultDisplayProps) {
  useEffect(() => {
    if (show && result === "player") {
      const end = Date.now() + 1200;
      const frame = () => {
        confetti({ particleCount: 3, angle: 60, spread: 55, origin: { x: 0, y: 0.7 }, colors: ["#00e6ff", "#ff00c8", "#fbbf24"] });
        confetti({ particleCount: 3, angle: 120, spread: 55, origin: { x: 1, y: 0.7 }, colors: ["#00e6ff", "#ff00c8", "#fbbf24"] });
        if (Date.now() < end) requestAnimationFrame(frame);
      };
      frame();
    }
  }, [show, result]);

  if (!result) return null;

  const config = {
    player: { text: "YOU WIN! 🎉", color: "text-cyan-500" },
    ai: { text: "AI WINS! 🤖", color: "text-pink-500" },
    draw: { text: "DRAW! 🤝", color: "text-gray-400" },
  }[result];

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0, opacity: 0 }}
          transition={{ type: "spring", stiffness: 200, damping: 12 }}
          className="py-4 text-center"
        >
          <motion.h2
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ duration: 0.8, repeat: Infinity }}
            className={`text-4xl font-black ${config.color}`}
          >
            {config.text}
          </motion.h2>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
