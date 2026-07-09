import { motion } from "framer-motion";
import type { GameMode } from "../lib/gameLogic";

interface ScoreboardProps {
  playerScore: number;
  aiScore: number;
  gameMode: GameMode;
  roundNumber: number;
}

export default function Scoreboard({
  playerScore,
  aiScore,
  gameMode,
  roundNumber,
}: ScoreboardProps) {
  const modeLabel =
    gameMode === "best-of-3"
      ? "Best of 3"
      : gameMode === "best-of-5"
      ? "Best of 5"
      : "Endless";

  const targetScore =
    gameMode === "best-of-3" ? 2 : gameMode === "best-of-5" ? 3 : null;

  return (
    <div className="bg-gray-900/60 backdrop-blur-lg rounded-2xl border border-gray-700/50 p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-gray-400 text-xs uppercase tracking-wider font-semibold">
          Scoreboard
        </h3>
        <div className="flex gap-2">
          <span className="text-xs bg-purple-500/20 text-purple-300 px-2 py-0.5 rounded-full">
            {modeLabel}
          </span>
          <span className="text-xs bg-gray-700/50 text-gray-400 px-2 py-0.5 rounded-full">
            Round {roundNumber}
          </span>
        </div>
      </div>

      <div className="flex items-center justify-around">
        {/* Player Score */}
        <div className="text-center">
          <p className="text-cyan-400 text-xs uppercase tracking-wider mb-1 font-semibold">
            You
          </p>
          <motion.div
            key={`player-${playerScore}`}
            initial={{ scale: 1.5, color: "#00ffc8" }}
            animate={{ scale: 1, color: "#ffffff" }}
            transition={{ type: "spring", stiffness: 300, damping: 15 }}
            className="text-4xl md:text-5xl font-black tabular-nums"
          >
            {playerScore}
          </motion.div>
          {targetScore && (
            <div className="mt-2 flex gap-1 justify-center">
              {Array.from({ length: targetScore }).map((_, i) => (
                <div
                  key={i}
                  className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${
                    i < playerScore
                      ? "bg-cyan-400 shadow-[0_0_8px_rgba(0,255,200,0.5)]"
                      : "bg-gray-700"
                  }`}
                />
              ))}
            </div>
          )}
        </div>

        {/* VS */}
        <div className="text-gray-600 text-2xl font-bold px-4">VS</div>

        {/* AI Score */}
        <div className="text-center">
          <p className="text-purple-400 text-xs uppercase tracking-wider mb-1 font-semibold">
            AI
          </p>
          <motion.div
            key={`ai-${aiScore}`}
            initial={{ scale: 1.5, color: "#a855f7" }}
            animate={{ scale: 1, color: "#ffffff" }}
            transition={{ type: "spring", stiffness: 300, damping: 15 }}
            className="text-4xl md:text-5xl font-black tabular-nums"
          >
            {aiScore}
          </motion.div>
          {targetScore && (
            <div className="mt-2 flex gap-1 justify-center">
              {Array.from({ length: targetScore }).map((_, i) => (
                <div
                  key={i}
                  className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${
                    i < aiScore
                      ? "bg-purple-400 shadow-[0_0_8px_rgba(168,85,247,0.5)]"
                      : "bg-gray-700"
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
