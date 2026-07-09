import { motion, AnimatePresence } from "framer-motion";
import type { Achievement } from "../lib/achievements";

interface AchievementBadgesProps {
  achievements: Achievement[];
}

export function AchievementBadges({ achievements }: AchievementBadgesProps) {
  const unlocked = achievements.filter((a) => a.unlocked);
  const locked = achievements.filter((a) => !a.unlocked);

  return (
    <div
      id="achievements-section"
      className="bg-gray-900/60 backdrop-blur-lg rounded-2xl border border-gray-700/50 p-5"
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-gray-400 text-xs uppercase tracking-wider font-semibold">
          🏅 Achievements
        </h3>
        <span className="text-xs text-gray-500">
          {unlocked.length}/{achievements.length}
        </span>
      </div>

      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
        {unlocked.map((a) => (
          <motion.div
            key={a.id}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="group relative flex flex-col items-center p-3 rounded-xl bg-gradient-to-b from-yellow-500/10 to-amber-500/5 border border-yellow-500/20 hover:border-yellow-500/40 transition-all cursor-default"
          >
            <span className="text-2xl mb-1">{a.icon}</span>
            <span className="text-[10px] text-center text-yellow-300/80 font-medium leading-tight">
              {a.name}
            </span>

            {/* Tooltip */}
            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-1.5 bg-gray-800 rounded-lg text-xs text-gray-300 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap border border-gray-700 shadow-xl z-10">
              {a.description}
            </div>
          </motion.div>
        ))}

        {locked.map((a) => (
          <div
            key={a.id}
            className="group relative flex flex-col items-center p-3 rounded-xl bg-gray-800/30 border border-gray-800 cursor-default"
          >
            <span className="text-2xl mb-1 opacity-20 grayscale">{a.icon}</span>
            <span className="text-[10px] text-center text-gray-600 font-medium leading-tight">
              ???
            </span>

            {/* Tooltip */}
            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-1.5 bg-gray-800 rounded-lg text-xs text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap border border-gray-700 shadow-xl z-10">
              {a.description}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// Toast notification for new achievements
export function AchievementToast({
  achievement,
  onDismiss,
}: {
  achievement: Achievement | null;
  onDismiss: () => void;
}) {
  return (
    <AnimatePresence>
      {achievement && (
        <motion.div
          initial={{ opacity: 0, y: -50, x: "-50%" }}
          animate={{ opacity: 1, y: 0, x: "-50%" }}
          exit={{ opacity: 0, y: -50, x: "-50%" }}
          transition={{ type: "spring", stiffness: 300, damping: 20 }}
          onClick={onDismiss}
          className="fixed top-6 left-1/2 z-50 bg-gray-900/95 backdrop-blur-xl border border-yellow-500/30 rounded-2xl px-5 py-4 shadow-[0_0_30px_rgba(255,200,0,0.15)] cursor-pointer flex items-center gap-4"
        >
          <motion.span
            animate={{ rotate: [0, -10, 10, -10, 0] }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="text-4xl"
          >
            {achievement.icon}
          </motion.span>
          <div>
            <p className="text-yellow-400 text-xs uppercase tracking-wider font-semibold">
              Achievement Unlocked!
            </p>
            <p className="text-white font-bold">{achievement.name}</p>
            <p className="text-gray-400 text-xs">{achievement.description}</p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
