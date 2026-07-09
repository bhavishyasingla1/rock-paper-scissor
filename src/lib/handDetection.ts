import {
  FilesetResolver,
  HandLandmarker,
  type NormalizedLandmark,
} from "@mediapipe/tasks-vision";

let handLandmarker: HandLandmarker | null = null;
let lastVideoTime = -1;

export type HandLandmarks = NormalizedLandmark[];

export interface HandDetectionResult {
  landmarks: HandLandmarks[];
  handedness: string[];
}

export async function initHandLandmarker(): Promise<HandLandmarker> {
  if (handLandmarker) return handLandmarker;

  const vision = await FilesetResolver.forVisionTasks(
    "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
  );

  handLandmarker = await HandLandmarker.createFromOptions(vision, {
    baseOptions: {
      modelAssetPath:
        "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task",
      delegate: "GPU",
    },
    runningMode: "VIDEO",
    numHands: 1,
    minHandDetectionConfidence: 0.5,
    minHandPresenceConfidence: 0.5,
    minTrackingConfidence: 0.5,
  });

  return handLandmarker;
}

export function detectHands(
  videoElement: HTMLVideoElement
): HandDetectionResult | null {
  if (!handLandmarker) return null;
  if (videoElement.readyState < 2) return null;

  const now = performance.now();
  if (now === lastVideoTime) return null;
  lastVideoTime = now;

  try {
    const result = handLandmarker.detectForVideo(videoElement, now);

    if (!result.landmarks || result.landmarks.length === 0) {
      return null;
    }

    const handedness = result.handednesses.map(
      (h) => h[0]?.categoryName ?? "Unknown"
    );

    return {
      landmarks: result.landmarks as HandLandmarks[],
      handedness,
    };
  } catch {
    return null;
  }
}

// Hand landmark connections for drawing
export const HAND_CONNECTIONS: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [3, 4],       // Thumb
  [0, 5], [5, 6], [6, 7], [7, 8],       // Index
  [0, 9], [9, 10], [10, 11], [11, 12],  // Middle
  [0, 13], [13, 14], [14, 15], [15, 16],// Ring
  [0, 17], [17, 18], [18, 19], [19, 20],// Pinky
  [5, 9], [9, 13], [13, 17],             // Palm
];

export function destroyHandLandmarker() {
  if (handLandmarker) {
    handLandmarker.close();
    handLandmarker = null;
  }
}
