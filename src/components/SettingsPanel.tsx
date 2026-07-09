import { motion, AnimatePresence } from "framer-motion";
import {
  Settings,
  Volume2,
  VolumeX,
  Camera,
  CameraOff,
  Maximize,
  RotateCcw,
  X,
  Trophy,
} from "lucide-react";
import { useState } from "react";
import type { Difficulty, GameMode } from "../lib/gameLogic";

interface SettingsPanelProps {
  cameraEnabled: boolean;
  muted: boolean;
  difficulty: Difficulty;
  gameMode: GameMode;
  onToggleCamera: () => void;
  onToggleMute: () => void;
  onSetDifficulty: (d: Difficulty) => void;
  onSetGameMode: (m: GameMode) => void;
  onResetScore: () => void;
  onToggleFullscreen: () => void;
}

export default function SettingsPanel({
  cameraEnabled,
  muted,
  difficulty,
  gameMode,
  onToggleCamera,
  onToggleMute,
  onSetDifficulty,
  onSetGameMode,
  onResetScore,
  onToggleFullscreen,
}: SettingsPanelProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {/* Settings toggle button */}
      <motion.button
        whileHover={{ scale: 1.1, rotate: 90 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(true)}
        className="fixed top-4 right-4 z-30 w-12 h-12 rounded-xl bg-gray-800/80 backdrop-blur border border-gray-700/50 flex items-center justify-center text-gray-400 hover:text-white transition-colors shadow-lg"
        id="settings-toggle"
      >
        <Settings size={20} />
      </motion.button>

      {/* Settings drawer */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
            />

            {/* Panel */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="fixed right-0 top-0 bottom-0 w-80 bg-gray-900/95 backdrop-blur-xl border-l border-gray-700/50 z-50 p-6 overflow-y-auto"
            >
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-xl font-bold text-white">Settings</h2>
                <button
                  onClick={() => setIsOpen(false)}
                  className="w-8 h-8 rounded-lg bg-gray-800 flex items-center justify-center text-gray-400 hover:text-white transition-colors"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="space-y-6">
                {/* Quick toggles */}
                <div className="space-y-3">
                  <h3 className="text-xs uppercase tracking-wider text-gray-500 font-semibold">
                    Controls
                  </h3>

                  <ToggleButton
                    icon={cameraEnabled ? <Camera size={18} /> : <CameraOff size={18} />}
                    label="Camera"
                    active={cameraEnabled}
                    onClick={onToggleCamera}
                  />

                  <ToggleButton
                    icon={muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
                    label="Sound"
                    active={!muted}
                    onClick={onToggleMute}
                  />

                  <button
                    onClick={onToggleFullscreen}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-gray-800/50 border border-gray-700/50 text-gray-300 hover:text-white hover:bg-gray-800 transition-all"
                  >
                    <Maximize size={18} />
                    <span className="text-sm font-medium">Fullscreen</span>
                  </button>
                </div>

                {/* Difficulty */}
                <div className="space-y-3">
                  <h3 className="text-xs uppercase tracking-wider text-gray-500 font-semibold">
                    Difficulty
                  </h3>
                  <div className="grid grid-cols-3 gap-2">
                    {(["easy", "medium", "impossible"] as Difficulty[]).map(
                      (d) => (
                        <button
                          key={d}
                          onClick={() => onSetDifficulty(d)}
                          className={`px-3 py-2.5 rounded-xl text-xs font-bold uppercase transition-all ${
                            difficulty === d
                              ? d === "impossible"
                                ? "bg-red-500/20 text-red-400 border border-red-500/50 shadow-[0_0_10px_rgba(255,50,50,0.2)]"
                                : "bg-cyan-500/20 text-cyan-400 border border-cyan-500/50 shadow-[0_0_10px_rgba(0,255,200,0.2)]"
                              : "bg-gray-800/50 text-gray-500 border border-gray-700/50 hover:text-gray-300"
                          }`}
                        >
                          {d === "impossible" ? "🤖 Imp." : d}
                        </button>
                      )
                    )}
                  </div>
                  {difficulty === "impossible" && (
                    <motion.p
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      className="text-red-400/80 text-xs bg-red-500/10 px-3 py-2 rounded-lg border border-red-500/20"
                    >
                      ⚠️ Cheater AI Enabled — AI reads your gesture!
                    </motion.p>
                  )}
                </div>

                {/* Game Mode */}
                <div className="space-y-3">
                  <h3 className="text-xs uppercase tracking-wider text-gray-500 font-semibold">
                    Game Mode
                  </h3>
                  <div className="grid grid-cols-3 gap-2">
                    {(["endless", "best-of-3", "best-of-5"] as GameMode[]).map(
                      (m) => (
                        <button
                          key={m}
                          onClick={() => onSetGameMode(m)}
                          className={`px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
                            gameMode === m
                              ? "bg-purple-500/20 text-purple-400 border border-purple-500/50"
                              : "bg-gray-800/50 text-gray-500 border border-gray-700/50 hover:text-gray-300"
                          }`}
                        >
                          {m === "endless"
                            ? "∞"
                            : m === "best-of-3"
                            ? "Bo3"
                            : "Bo5"}
                        </button>
                      )
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="space-y-3 pt-4 border-t border-gray-800">
                  <button
                    onClick={onResetScore}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-gray-800/50 border border-gray-700/50 text-gray-400 hover:text-red-400 hover:border-red-500/30 transition-all"
                  >
                    <RotateCcw size={18} />
                    <span className="text-sm font-medium">Reset Score</span>
                  </button>

                  <button
                    onClick={() => {
                      // Scroll to achievements section
                      document.getElementById("achievements-section")?.scrollIntoView({ behavior: "smooth" });
                      setIsOpen(false);
                    }}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-gray-800/50 border border-gray-700/50 text-gray-400 hover:text-yellow-400 hover:border-yellow-500/30 transition-all"
                  >
                    <Trophy size={18} />
                    <span className="text-sm font-medium">Achievements</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

function ToggleButton({
  icon,
  label,
  active,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border transition-all ${
        active
          ? "bg-cyan-500/10 border-cyan-500/30 text-cyan-300"
          : "bg-gray-800/50 border-gray-700/50 text-gray-500"
      }`}
    >
      <div className="flex items-center gap-3">
        {icon}
        <span className="text-sm font-medium">{label}</span>
      </div>
      <div
        className={`w-10 h-6 rounded-full transition-all relative ${
          active ? "bg-cyan-500/40" : "bg-gray-700"
        }`}
      >
        <motion.div
          animate={{ x: active ? 16 : 2 }}
          transition={{ type: "spring", stiffness: 500, damping: 30 }}
          className={`absolute top-1 w-4 h-4 rounded-full transition-colors ${
            active ? "bg-cyan-400" : "bg-gray-500"
          }`}
        />
      </div>
    </button>
  );
}
