import { motion, AnimatePresence } from "framer-motion";
import type { Gesture } from "../lib/gestureClassifier";
import { GESTURE_EMOJI, GESTURE_LABELS } from "../lib/gameLogic";
import type { GameResult } from "../lib/gameLogic";

interface AIOpponentProps {
  aiMove: Gesture | null;
  result: GameResult | null;
  isThinking: boolean;
}

const EXPRESSIONS: Record<string, string> = {
  idle: "🤖",
  thinking: "🤔",
  win: "😎",
  lose: "😢",
  draw: "😐",
};

export default function AIOpponent({ aiMove, result, isThinking }: AIOpponentProps) {
  let face = "idle";
  if (isThinking) face = "thinking";
  else if (result === "ai") face = "win";
  else if (result === "player") face = "lose";
  else if (result === "draw") face = "draw";

  return (
    <div className="neon-border-pink overflow-hidden bg-white flex-1 flex flex-col">
      <div className="aspect-[4/3] flex flex-col items-center justify-center p-4">
        {/* Robot */}
        <motion.div key={face} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 300, damping: 20 }} className="text-7xl mb-3">
          {EXPRESSIONS[face]}
        </motion.div>

        {/* Gesture */}
        <AnimatePresence mode="wait">
          {isThinking ? (
            <motion.div key="think" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-center">
              <div className="flex gap-2 justify-center mb-1">
                {["✊", "✋", "✌️"].map((e, i) => (
                  <motion.span key={e} animate={{ scale: [1, 1.3, 1], opacity: [0.3, 1, 0.3] }} transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.2 }} className="text-2xl">{e}</motion.span>
                ))}
              </div>
              <p className="text-gray-400 text-xs font-semibold">Thinking...</p>
            </motion.div>
          ) : aiMove ? (
            <motion.div key={aiMove} initial={{ scale: 0, rotate: -180 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 200, damping: 15 }} className="text-center">
              <p className="text-5xl mb-1">{GESTURE_EMOJI[aiMove]}</p>
              <p className="text-gray-900 text-lg font-bold">{GESTURE_LABELS[aiMove]}</p>
            </motion.div>
          ) : (
            <motion.div key="wait" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <p className="text-gray-300 text-sm font-semibold">Waiting...</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Label */}
      <div className="px-4 py-3 border-t-2 border-gray-900 bg-white">
        <p className="text-[10px] uppercase tracking-wider text-gray-400 font-semibold">AI Opponent</p>
        <p className="text-pink-500 text-base font-bold">
          {isThinking ? "Choosing..." : aiMove ? GESTURE_LABELS[aiMove] : "Ready"}
        </p>
      </div>
    </div>
  );
}
