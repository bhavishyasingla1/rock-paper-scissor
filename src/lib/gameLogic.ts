import type { Gesture } from "./gestureClassifier";

export type Difficulty = "easy" | "medium" | "impossible";
export type GameResult = "player" | "ai" | "draw";
export type GameMode = "endless" | "best-of-3" | "best-of-5";

export function determineWinner(
  player: Gesture,
  ai: Gesture
): GameResult {
  if (player === ai) return "draw";
  if (
    (player === "rock" && ai === "scissors") ||
    (player === "scissors" && ai === "paper") ||
    (player === "paper" && ai === "rock")
  ) {
    return "player";
  }
  return "ai";
}

const GESTURES: Gesture[] = ["rock", "paper", "scissors"];

const WINNING_MOVE: Record<string, Gesture> = {
  rock: "paper",
  paper: "scissors",
  scissors: "rock",
};

export function getAIMove(
  difficulty: Difficulty,
  playerGesture?: Gesture
): Gesture {
  const random = GESTURES[Math.floor(Math.random() * 3)];

  switch (difficulty) {
    case "easy":
      return random;

    case "medium": {
      // 30% chance to pick winning move
      if (playerGesture && playerGesture !== "unknown" && Math.random() < 0.3) {
        return WINNING_MOVE[playerGesture];
      }
      return random;
    }

    case "impossible": {
      // 80% chance to pick winning move (cheater AI!)
      if (playerGesture && playerGesture !== "unknown" && Math.random() < 0.8) {
        return WINNING_MOVE[playerGesture];
      }
      return random;
    }

    default:
      return random;
  }
}

export const GESTURE_EMOJI: Record<Gesture | "unknown", string> = {
  rock: "✊",
  paper: "✋",
  scissors: "✌️",
  unknown: "❓",
};

export const GESTURE_LABELS: Record<Gesture | "unknown", string> = {
  rock: "Rock",
  paper: "Paper",
  scissors: "Scissors",
  unknown: "Unknown",
};
