import { useState, useCallback, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

import WebcamView from "./components/WebcamView";
import AIOpponent from "./components/AIOpponent";
import Countdown from "./components/Countdown";
import ResultDisplay from "./components/ResultDisplay";

import type { Gesture } from "./lib/gestureClassifier";
import {
  determineWinner,
  getAIMove,
  GESTURE_EMOJI,
  GESTURE_LABELS,
  type GameResult,
} from "./lib/gameLogic";
import { playSound, setMuted, speak } from "./lib/soundManager";

type Screen = "start" | "playing" | "final";
type GameState = "detecting" | "countdown" | "shoot" | "result";

const TOTAL_ROUNDS = 3;

export default function App() {
  // Screen flow
  const [screen, setScreen] = useState<Screen>("start");

  // Game
  const [gameState, setGameState] = useState<GameState>("detecting");
  const [playerGesture, setPlayerGesture] = useState<Gesture | null>(null);
  const [aiMove, setAiMove] = useState<Gesture | null>(null);
  const [result, setResult] = useState<GameResult | null>(null);
  const [countdownValue, setCountdownValue] = useState<number | null>(null);
  const [handPresent, setHandPresent] = useState(false);
  const [capturedPlayerGesture, setCapturedPlayerGesture] = useState<Gesture | null>(null);

  // Scores
  const [playerScore, setPlayerScore] = useState(0);
  const [aiScore, setAiScore] = useState(0);
  const [currentRound, setCurrentRound] = useState(1);

  // Round results history
  const [roundResults, setRoundResults] = useState<(GameResult | null)[]>([null, null, null]);

  // Sound
  const [soundOn, setSoundOn] = useState(true);

  // Refs
  const countdownTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const resultTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lockedGestureRef = useRef<Gesture | null>(null);

  useEffect(() => {
    return () => {
      if (countdownTimer.current) clearTimeout(countdownTimer.current);
      if (resultTimer.current) clearTimeout(resultTimer.current);
    };
  }, []);

  // Start game
  const handleStart = useCallback(() => {
    setScreen("playing");
    setGameState("detecting");
    setPlayerScore(0);
    setAiScore(0);
    setCurrentRound(1);
    setRoundResults([null, null, null]);
    setPlayerGesture(null);
    setCapturedPlayerGesture(null);
    setAiMove(null);
    setResult(null);
    setCountdownValue(null);
    setHandPresent(false);
    playSound("click");
  }, []);

  // Stream gesture in real-time
  const handleGestureActive = useCallback((gesture: Gesture) => {
    if (gameState === "countdown" || gameState === "detecting") {
      setPlayerGesture(gesture);
      lockedGestureRef.current = gesture;
    }
  }, [gameState]);

  // Start countdown as soon as hand is visible
  useEffect(() => {
    if (gameState === "detecting" && handPresent) {
      setGameState("countdown");
      setCountdownValue(3);
      setPlayerGesture(null);
      setCapturedPlayerGesture(null);
      lockedGestureRef.current = null;
      setAiMove(null);
      setResult(null);
      playSound("countdown");
    }
  }, [gameState, handPresent]);

  // Jitter callback (no action needed, handled in presence/real-time streaming)
  const handleGestureChange = useCallback(() => {}, []);

  // Shoot!
  const doShoot = useCallback(
    (lockedGesture: Gesture) => {
      setGameState("shoot");
      setCapturedPlayerGesture(lockedGesture);

      setTimeout(() => {
        const ai = getAIMove("easy");
        setAiMove(ai);

        const roundResult = determineWinner(lockedGesture, ai);
        setResult(roundResult);
        setGameState("result");

        let newPlayerScore = playerScore;
        let newAiScore = aiScore;

        if (roundResult === "player") {
          newPlayerScore++;
          setPlayerScore(newPlayerScore);
          playSound("victory");
          setTimeout(() => speak("Yay! You win this round!", 1.0), 300);
        } else if (roundResult === "ai") {
          newAiScore++;
          setAiScore(newAiScore);
          playSound("lose");
          setTimeout(() => speak("Aww, you lost this round!", 0.9), 300);
        } else {
          playSound("draw");
          setTimeout(() => speak("It's a draw!", 1.0), 300);
        }

        // Update round results
        const newResults = [...roundResults];
        newResults[currentRound - 1] = roundResult;
        setRoundResults(newResults);
      }, 1000);
    },
    [playerScore, aiScore, currentRound, roundResults]
  );

  // Manual next step (lets user rest between rounds)
  const handleNextStep = useCallback(() => {
    playSound("click");
    const nextRound = currentRound + 1;
    if (nextRound > TOTAL_ROUNDS) {
      setScreen("final");
    } else {
      setCurrentRound(nextRound);
      setGameState("detecting");
      setCountdownValue(null);
      setResult(null);
      setAiMove(null);
      setPlayerGesture(null);
      setCapturedPlayerGesture(null);
      lockedGestureRef.current = null;
    }
  }, [currentRound]);

  // Countdown tick logic with hand presence pause
  useEffect(() => {
    if (gameState !== "countdown" || countdownValue === null || countdownValue <= 0) return;
    if (!handPresent) return; // Pause countdown if hand disappears!

    const timer = setTimeout(() => {
      const nextVal = countdownValue - 1;
      setCountdownValue(nextVal);
      
      if (nextVal > 0) {
        playSound("countdown");
      } else {
        playSound("shoot");
        doShoot(lockedGestureRef.current!);
      }
    }, 1200);

    return () => clearTimeout(timer);
  }, [gameState, countdownValue, handPresent, doShoot]);

  // Toggle sound
  const toggleSound = () => {
    setSoundOn((s) => { setMuted(s); return !s; });
  };

  // Auto-restart from final screen & announce winner
  useEffect(() => {
    if (screen === "final") {
      const winner = playerScore > aiScore ? "player" : playerScore < aiScore ? "ai" : "draw";
      if (winner === "player") {
        speak("Congratulations! You won the match!");
      } else if (winner === "ai") {
        speak("Game over! The computer won the match!");
      } else {
        speak("The match ended in a draw!");
      }
      const t = setTimeout(() => setScreen("start"), 8000);
      return () => clearTimeout(t);
    }
  }, [screen, playerScore, aiScore]);

  /* ========================== START SCREEN ========================== */
  if (screen === "start") {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center px-6">
        {/* Sound toggle */}
        <button onClick={toggleSound} className="fixed top-4 right-4 text-2xl opacity-50 hover:opacity-100 transition-opacity">
          {soundOn ? "🔊" : "🔇"}
        </button>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center max-w-md w-full">
          {/* Title */}
          <h1 className="text-4xl md:text-5xl font-black text-gray-900 mb-3 tracking-tight">
            ROCK PAPER<br />SCISSORS
          </h1>
          <p className="text-gray-400 text-sm font-semibold mb-8">Show your hand • AI detects your gesture</p>

          {/* Emojis */}
          <motion.div
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 2.5, repeat: Infinity }}
            className="text-5xl mb-10 flex justify-center gap-6"
          >
            <span>✊</span><span>✋</span><span>✌️</span>
          </motion.div>

          {/* Start button */}
          <motion.button
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            onClick={handleStart}
            className="w-full max-w-xs mx-auto block py-4 px-8 text-xl font-black text-white bg-gray-900 rounded-2xl neon-glow-cyan border-3 border-gray-900 transition-all hover:bg-gray-800"
          >
            START GAME
          </motion.button>

          <p className="text-gray-300 text-xs mt-4">Best of 3 rounds</p>
        </motion.div>
      </div>
    );
  }

  /* ========================== FINAL SCREEN ========================== */
  if (screen === "final") {
    const winner = playerScore > aiScore ? "player" : playerScore < aiScore ? "ai" : "draw";

    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center px-6">
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center max-w-md w-full">
          {/* Result */}
          <motion.div
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="text-6xl mb-4"
          >
            {winner === "player" ? "🎉" : winner === "ai" ? "🤖" : "🤝"}
          </motion.div>

          <h1 className={`text-4xl font-black mb-2 ${
            winner === "player" ? "text-cyan-500" : winner === "ai" ? "text-pink-500" : "text-gray-400"
          }`}>
            {winner === "player" ? "YOU WIN!" : winner === "ai" ? "AI WINS!" : "IT'S A DRAW!"}
          </h1>

          {/* Score */}
          <div className="flex items-center justify-center gap-8 my-6">
            <div className="text-center">
              <p className="text-xs text-gray-400 font-semibold uppercase">You</p>
              <p className="text-5xl font-black text-gray-900">{playerScore}</p>
            </div>
            <p className="text-2xl text-gray-300 font-bold">—</p>
            <div className="text-center">
              <p className="text-xs text-gray-400 font-semibold uppercase">AI</p>
              <p className="text-5xl font-black text-gray-900">{aiScore}</p>
            </div>
          </div>

          {/* Round history */}
          <div className="flex justify-center gap-3 mb-8">
            {roundResults.map((r, i) => (
              <div key={i} className={`w-10 h-10 rounded-full border-2 flex items-center justify-center text-sm font-bold ${
                r === "player" ? "border-cyan-400 text-cyan-500 bg-cyan-50" :
                r === "ai" ? "border-pink-400 text-pink-500 bg-pink-50" :
                r === "draw" ? "border-gray-300 text-gray-400 bg-gray-50" :
                "border-gray-200 text-gray-200"
              }`}>
                {r === "player" ? "W" : r === "ai" ? "L" : r === "draw" ? "D" : "—"}
              </div>
            ))}
          </div>

          {/* Play again */}
          <motion.button
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => { setScreen("start"); playSound("click"); }}
            className="py-3 px-8 text-lg font-bold text-white bg-gray-900 rounded-xl neon-glow-cyan border-2 border-gray-900"
          >
            PLAY AGAIN
          </motion.button>

          <p className="text-gray-300 text-xs mt-3">Restarting automatically...</p>
        </motion.div>
      </div>
    );
  }

  /* ========================== PLAYING SCREEN ========================== */
  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Sound toggle */}
      <button onClick={toggleSound} className="fixed top-4 right-4 text-2xl opacity-50 hover:opacity-100 transition-opacity z-30">
        {soundOn ? "🔊" : "🔇"}
      </button>

      {/* Header */}
      <header className="text-center py-4">
        <h1 className="text-2xl font-black text-gray-900 tracking-tight">ROCK PAPER SCISSORS</h1>
        <p className="text-gray-400 text-xs font-semibold">Round {currentRound} of {TOTAL_ROUNDS}</p>
      </header>

      {/* Main content - centered */}
      <div className="flex-1 flex flex-col items-center justify-center px-4 gap-5">

        {/* Game panels - symmetrical, equal height */}
        <div className="w-full max-w-4xl grid grid-cols-2 gap-6 items-stretch">
          {/* Player */}
          <div className="flex flex-col items-center">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">👤 You</p>
            <div className="w-full flex-1 flex flex-col">
              <WebcamView
                onGestureStable={() => {}}
                onGestureChange={handleGestureChange}
                onHandPresenceChange={setHandPresent}
                onGestureActive={handleGestureActive}
                isActive={gameState === "detecting"}
                cameraEnabled={true}
              />
            </div>
          </div>

          {/* AI */}
          <div className="flex flex-col items-center">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">🤖 AI</p>
            <div className="w-full flex-1 flex flex-col">
              <AIOpponent
                aiMove={aiMove}
                result={result}
                isThinking={gameState === "shoot"}
              />
            </div>
          </div>
        </div>

        {/* Center section */}
        <div className="w-full max-w-sm text-center space-y-3">
          {/* Round dots */}
          <div className="flex justify-center gap-4">
            {roundResults.map((r, i) => (
              <div key={i} className={`w-9 h-9 rounded-full border-2 flex items-center justify-center text-xs font-bold transition-all ${
                i === currentRound - 1 && !r
                  ? "border-gray-900 bg-gray-900 text-white animate-neon-pulse"
                  : r === "player" ? "border-cyan-400 text-cyan-500 bg-cyan-50"
                  : r === "ai" ? "border-pink-400 text-pink-500 bg-pink-50"
                  : r === "draw" ? "border-gray-300 text-gray-400 bg-gray-50"
                  : "border-gray-200 text-gray-200 bg-white"
              }`}>
                {i === currentRound - 1 && !r ? i + 1 :
                 r === "player" ? "W" : r === "ai" ? "L" : r === "draw" ? "D" : i + 1}
              </div>
            ))}
          </div>

          {/* Player gesture during countdown */}
          <AnimatePresence>
            {playerGesture && gameState === "countdown" && (
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-gray-500 text-sm">
                Your gesture: <span className="font-bold text-gray-900">{GESTURE_EMOJI[playerGesture]} {GESTURE_LABELS[playerGesture]}</span>
              </motion.p>
            )}
          </AnimatePresence>

          {/* Countdown / Pause Display */}
          {gameState === "countdown" && !handPresent ? (
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="py-4 text-center bg-amber-50 border-2 border-amber-400 rounded-2xl px-4"
              style={{ boxShadow: "0 0 15px rgba(245,158,11,0.2)" }}
            >
              <p className="text-3xl mb-1">✋</p>
              <p className="text-amber-600 font-black text-base">GAME PAUSED</p>
              <p className="text-amber-500 text-xs font-bold">Show your hand to resume</p>
            </motion.div>
          ) : (
            <Countdown count={countdownValue} show={gameState === "countdown" || (gameState === "shoot" && countdownValue === 0)} />
          )}

          {/* Gesture comparison: YOU vs AI */}
          <AnimatePresence>
            {(gameState === "shoot" || gameState === "result") && capturedPlayerGesture && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="flex items-center justify-center gap-5 py-3"
              >
                {/* Player's captured gesture */}
                <motion.div
                  initial={{ x: -30, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 200, damping: 15 }}
                  className="text-center"
                >
                  <p className="text-[10px] uppercase text-gray-400 font-semibold mb-1">You played</p>
                  <span className="text-5xl">{GESTURE_EMOJI[capturedPlayerGesture]}</span>
                  <p className="text-sm font-bold text-gray-700 mt-1">{GESTURE_LABELS[capturedPlayerGesture]}</p>
                </motion.div>

                {/* VS */}
                <p className="text-xl font-black text-gray-300">VS</p>

                {/* AI's gesture */}
                <motion.div
                  initial={{ x: 30, opacity: 0 }}
                  animate={{ x: 0, opacity: aiMove ? 1 : 0.3 }}
                  transition={{ type: "spring", stiffness: 200, damping: 15, delay: 0.2 }}
                  className="text-center"
                >
                  <p className="text-[10px] uppercase text-gray-400 font-semibold mb-1">AI played</p>
                  <span className="text-5xl">{aiMove ? GESTURE_EMOJI[aiMove] : "❓"}</span>
                  <p className="text-sm font-bold text-gray-700 mt-1">{aiMove ? GESTURE_LABELS[aiMove] : "..."}</p>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Result */}
          <ResultDisplay result={result} show={gameState === "result"} />

          {/* Next round button (lets user rest) */}
          {gameState === "result" && (
            <div className="flex justify-center py-2">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleNextStep}
                className="px-8 py-3.5 text-base font-black text-white bg-gray-900 rounded-xl neon-glow-cyan border-2 border-gray-900 transition-all cursor-pointer"
              >
                {currentRound < TOTAL_ROUNDS ? "NEXT ROUND" : "SEE FINAL SCORE"}
              </motion.button>
            </div>
          )}

          {/* Score */}
          <div className="flex justify-center">
            <div className="neon-border py-3 px-8 flex items-center gap-8">
              <div className="text-center min-w-[40px]">
                <p className="text-[10px] text-gray-400 uppercase font-semibold">You</p>
                <motion.p key={playerScore} initial={{ scale: 1.4 }} animate={{ scale: 1 }} className="text-3xl font-black text-gray-900">{playerScore}</motion.p>
              </div>
              <p className="text-xl text-gray-300 font-bold">—</p>
              <div className="text-center min-w-[40px]">
                <p className="text-[10px] text-gray-400 uppercase font-semibold">AI</p>
                <motion.p key={aiScore} initial={{ scale: 1.4 }} animate={{ scale: 1 }} className="text-3xl font-black text-gray-900">{aiScore}</motion.p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
