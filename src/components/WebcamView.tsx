import { useEffect, useRef, useCallback, useState } from "react";
import {
  initHandLandmarker,
  detectHands,
  HAND_CONNECTIONS,
  destroyHandLandmarker,
} from "../lib/handDetection";
import {
  classifyGesture,
  type Gesture,
  type GestureResult,
} from "../lib/gestureClassifier";
import { GESTURE_EMOJI, GESTURE_LABELS } from "../lib/gameLogic";
import { motion, AnimatePresence } from "framer-motion";

interface WebcamViewProps {
  onGestureStable: (gesture: Gesture) => void;
  onGestureChange: () => void;
  onHandPresenceChange?: (present: boolean) => void;
  onGestureActive?: (gesture: Gesture) => void;
  isActive: boolean;
  cameraEnabled: boolean;
}

const STABILITY_THRESHOLD = 15;

export default function WebcamView({
  onGestureStable,
  onGestureChange,
  onHandPresenceChange,
  onGestureActive,
  isActive,
  cameraEnabled,
}: WebcamViewProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animFrameRef = useRef<number>(0);
  const stableCountRef = useRef(0);
  const lastGestureRef = useRef<Gesture>("unknown");
  const reportedStableRef = useRef(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentGesture, setCurrentGesture] = useState<GestureResult | null>(null);
  const [handDetected, setHandDetected] = useState(false);

  const drawLandmarks = useCallback(
    (
      ctx: CanvasRenderingContext2D,
      landmarks: { x: number; y: number; z: number }[],
      width: number,
      height: number
    ) => {
      HAND_CONNECTIONS.forEach(([start, end]) => {
        const s = landmarks[start];
        const e = landmarks[end];
        ctx.beginPath();
        ctx.moveTo(s.x * width, s.y * height);
        ctx.lineTo(e.x * width, e.y * height);
        ctx.strokeStyle = "rgba(0, 230, 255, 0.7)";
        ctx.lineWidth = 2.5;
        ctx.stroke();
      });

      landmarks.forEach((lm, i) => {
        const x = lm.x * width;
        const y = lm.y * height;
        const isTip = [4, 8, 12, 16, 20].includes(i);
        const r = isTip ? 5 : 3;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fillStyle = isTip ? "#ff00c8" : "#00e6ff";
        ctx.fill();
      });
    },
    []
  );

  useEffect(() => {
    if (!cameraEnabled) {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
      cancelAnimationFrame(animFrameRef.current);
      return;
    }

    let mounted = true;

    async function setup() {
      try {
        setLoading(true);
        setError(null);

        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } },
        });
        if (!mounted) { stream.getTracks().forEach((t) => t.stop()); return; }

        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }

        await initHandLandmarker();
        if (!mounted) return;
        setLoading(false);

        function detect() {
          if (!mounted || !videoRef.current || !canvasRef.current) return;
          const video = videoRef.current;
          const canvas = canvasRef.current;
          const ctx = canvas.getContext("2d");

          if (ctx && video.readyState >= 2) {
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            const result = detectHands(video);

             if (result && result.landmarks.length > 0) {
              setHandDetected(true);
              onHandPresenceChange?.(true);
              drawLandmarks(ctx, result.landmarks[0], canvas.width, canvas.height);
              const gestureResult = classifyGesture(result.landmarks[0], result.handedness[0]);
              setCurrentGesture(gestureResult);
              onGestureActive?.(gestureResult.gesture);

              if (isActive) {
                if (gestureResult.gesture !== "unknown" && gestureResult.gesture === lastGestureRef.current) {
                  stableCountRef.current++;
                  if (stableCountRef.current >= STABILITY_THRESHOLD && !reportedStableRef.current) {
                    reportedStableRef.current = true;
                    onGestureStable(gestureResult.gesture);
                  }
                } else if (gestureResult.gesture !== lastGestureRef.current) {
                  if (reportedStableRef.current) onGestureChange();
                  stableCountRef.current = 0;
                  reportedStableRef.current = false;
                  lastGestureRef.current = gestureResult.gesture;
                }
              }
            } else {
              setHandDetected(false);
              onHandPresenceChange?.(false);
              setCurrentGesture(null);
              onGestureActive?.("unknown");
              if (reportedStableRef.current) onGestureChange();
              stableCountRef.current = 0;
              reportedStableRef.current = false;
              lastGestureRef.current = "unknown";
            }
          }
          animFrameRef.current = requestAnimationFrame(detect);
        }
        detect();
      } catch (err) {
        if (!mounted) return;
        setLoading(false);
        if (err instanceof DOMException && err.name === "NotAllowedError") {
          setError("Please allow camera access");
        } else if (err instanceof DOMException && err.name === "NotFoundError") {
          setError("No webcam found");
        } else {
          setError("Camera error");
        }
      }
    }

    setup();
    return () => {
      mounted = false;
      cancelAnimationFrame(animFrameRef.current);
      if (streamRef.current) { streamRef.current.getTracks().forEach((t) => t.stop()); streamRef.current = null; }
      destroyHandLandmarker();
      onHandPresenceChange?.(false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cameraEnabled]);

  return (
    <div className="neon-border overflow-hidden bg-white flex-1 flex flex-col">
      {/* Video */}
      <div className="relative aspect-[4/3] bg-gray-50">
        <video ref={videoRef} className="absolute inset-0 w-full h-full object-cover" style={{ transform: "scaleX(-1)" }} playsInline muted />
        <canvas ref={canvasRef} className="absolute inset-0 w-full h-full object-cover" style={{ transform: "scaleX(-1)" }} />

        {/* Loading */}
        <AnimatePresence>
          {loading && (
            <motion.div initial={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-white flex flex-col items-center justify-center z-10">
              <div className="w-10 h-10 border-3 border-cyan-400 border-t-transparent rounded-full animate-spin mb-3" />
              <p className="text-gray-500 text-sm font-semibold">Loading AI...</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Error */}
        {error && (
          <div className="absolute inset-0 bg-white flex flex-col items-center justify-center z-10 px-4 text-center">
            <p className="text-4xl mb-2">📷</p>
            <p className="text-red-500 font-semibold text-sm">{error}</p>
          </div>
        )}

        {/* No hand */}
        <AnimatePresence>
          {!loading && !error && !handDetected && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 flex items-center justify-center z-10">
              <motion.div animate={{ scale: [1, 1.08, 1] }} transition={{ duration: 2, repeat: Infinity }} className="text-center">
                <p className="text-5xl mb-2">✋</p>
                <p className="text-gray-400 font-semibold text-sm bg-white/80 px-3 py-1 rounded-lg">Show your hand</p>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Gesture bar */}
      <div className="px-4 py-3 border-t-2 border-gray-900 bg-white flex items-center justify-between">
        <div>
          <p className="text-[10px] uppercase tracking-wider text-gray-400 font-semibold">Gesture</p>
          <AnimatePresence mode="wait">
            <motion.p key={currentGesture?.gesture ?? "none"} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} className="text-gray-900 text-base font-bold">
              {currentGesture && currentGesture.gesture !== "unknown"
                ? `${GESTURE_EMOJI[currentGesture.gesture]} ${GESTURE_LABELS[currentGesture.gesture]}`
                : handDetected
                ? <span className="text-amber-500">🤔 Unknown</span>
                : <span className="text-gray-300">—</span>}
            </motion.p>
          </AnimatePresence>
        </div>
        <div className="text-right">
          <p className="text-[10px] uppercase tracking-wider text-gray-400 font-semibold">Confidence</p>
          <p className="text-cyan-500 text-base font-bold font-mono">
            {currentGesture && currentGesture.gesture !== "unknown" ? `${currentGesture.confidence}%` : "—"}
          </p>
        </div>
      </div>
    </div>
  );
}
