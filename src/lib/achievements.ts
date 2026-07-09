export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlocked: boolean;
  unlockedAt?: number;
}

export interface GameStats {
  totalWins: number;
  totalLosses: number;
  totalDraws: number;
  currentStreak: number;
  bestStreak: number;
  totalGames: number;
}

const ACHIEVEMENT_DEFINITIONS: Omit<Achievement, "unlocked" | "unlockedAt">[] =
  [
    {
      id: "first_win",
      name: "First Victory",
      description: "Win your first game",
      icon: "🏆",
    },
    {
      id: "ten_wins",
      name: "Veteran",
      description: "Win 10 games",
      icon: "⭐",
    },
    {
      id: "twenty_five_wins",
      name: "Champion",
      description: "Win 25 games",
      icon: "👑",
    },
    {
      id: "fifty_wins",
      name: "Legend",
      description: "Win 50 games",
      icon: "🔥",
    },
    {
      id: "streak_3",
      name: "Hat Trick",
      description: "Win 3 games in a row",
      icon: "🎩",
    },
    {
      id: "streak_5",
      name: "On Fire",
      description: "Win 5 games in a row",
      icon: "💥",
    },
    {
      id: "streak_10",
      name: "Unstoppable",
      description: "Win 10 games in a row",
      icon: "🚀",
    },
    {
      id: "played_20",
      name: "Dedicated",
      description: "Play 20 games",
      icon: "🎮",
    },
    {
      id: "rock_lover",
      name: "Rock Solid",
      description: "Win 10 games with Rock",
      icon: "🪨",
    },
    {
      id: "paper_master",
      name: "Paper Master",
      description: "Win 10 games with Paper",
      icon: "📄",
    },
    {
      id: "scissor_hands",
      name: "Scissor Hands",
      description: "Win 10 games with Scissors",
      icon: "✂️",
    },
  ];

const STORAGE_KEY = "rps_achievements";
const STATS_KEY = "rps_stats";
const GESTURE_WINS_KEY = "rps_gesture_wins";

export function getStoredStats(): GameStats {
  try {
    const stored = localStorage.getItem(STATS_KEY);
    if (stored) return JSON.parse(stored);
  } catch {
    // ignore
  }
  return {
    totalWins: 0,
    totalLosses: 0,
    totalDraws: 0,
    currentStreak: 0,
    bestStreak: 0,
    totalGames: 0,
  };
}

export function saveStats(stats: GameStats) {
  try {
    localStorage.setItem(STATS_KEY, JSON.stringify(stats));
  } catch {
    // ignore
  }
}

function getGestureWins(): Record<string, number> {
  try {
    const stored = localStorage.getItem(GESTURE_WINS_KEY);
    if (stored) return JSON.parse(stored);
  } catch {
    // ignore
  }
  return { rock: 0, paper: 0, scissors: 0 };
}

function saveGestureWins(wins: Record<string, number>) {
  try {
    localStorage.setItem(GESTURE_WINS_KEY, JSON.stringify(wins));
  } catch {
    // ignore
  }
}

export function recordGestureWin(gesture: string) {
  const wins = getGestureWins();
  wins[gesture] = (wins[gesture] || 0) + 1;
  saveGestureWins(wins);
}

export function getAchievements(): Achievement[] {
  let stored: Record<string, { unlocked: boolean; unlockedAt?: number }> = {};
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) stored = JSON.parse(raw);
  } catch {
    // ignore
  }

  return ACHIEVEMENT_DEFINITIONS.map((def) => ({
    ...def,
    unlocked: stored[def.id]?.unlocked ?? false,
    unlockedAt: stored[def.id]?.unlockedAt,
  }));
}

export function checkAchievements(stats: GameStats): Achievement[] {
  const achievements = getAchievements();
  const gestureWins = getGestureWins();
  const newlyUnlocked: Achievement[] = [];

  const checks: Record<string, boolean> = {
    first_win: stats.totalWins >= 1,
    ten_wins: stats.totalWins >= 10,
    twenty_five_wins: stats.totalWins >= 25,
    fifty_wins: stats.totalWins >= 50,
    streak_3: stats.bestStreak >= 3,
    streak_5: stats.bestStreak >= 5,
    streak_10: stats.bestStreak >= 10,
    played_20: stats.totalGames >= 20,
    rock_lover: (gestureWins.rock || 0) >= 10,
    paper_master: (gestureWins.paper || 0) >= 10,
    scissor_hands: (gestureWins.scissors || 0) >= 10,
  };

  const stored: Record<string, { unlocked: boolean; unlockedAt?: number }> = {};

  achievements.forEach((achievement) => {
    const shouldUnlock = checks[achievement.id] ?? false;
    if (shouldUnlock && !achievement.unlocked) {
      achievement.unlocked = true;
      achievement.unlockedAt = Date.now();
      newlyUnlocked.push(achievement);
    }
    stored[achievement.id] = {
      unlocked: achievement.unlocked,
      unlockedAt: achievement.unlockedAt,
    };
  });

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
  } catch {
    // ignore
  }

  return newlyUnlocked;
}

export function resetAllData() {
  try {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(STATS_KEY);
    localStorage.removeItem(GESTURE_WINS_KEY);
  } catch {
    // ignore
  }
}
