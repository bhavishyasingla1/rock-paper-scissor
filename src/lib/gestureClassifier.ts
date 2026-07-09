import type { HandLandmarks } from "./handDetection";

export type Gesture = "rock" | "paper" | "scissors" | "unknown";

interface FingerState {
  extended: boolean;
  confidence: number; // 0-1 how clearly extended/curled
}

// MediaPipe landmark indices
const LANDMARK = {
  WRIST: 0,
  THUMB_CMC: 1,
  THUMB_MCP: 2,
  THUMB_IP: 3,
  THUMB_TIP: 4,
  INDEX_MCP: 5,
  INDEX_PIP: 6,
  INDEX_DIP: 7,
  INDEX_TIP: 8,
  MIDDLE_MCP: 9,
  MIDDLE_PIP: 10,
  MIDDLE_DIP: 11,
  MIDDLE_TIP: 12,
  RING_MCP: 13,
  RING_PIP: 14,
  RING_DIP: 15,
  RING_TIP: 16,
  PINKY_MCP: 17,
  PINKY_PIP: 18,
  PINKY_DIP: 19,
  PINKY_TIP: 20,
};

function getFingerState(
  landmarks: HandLandmarks,
  tipIdx: number,
  pipIdx: number,
  mcpIdx: number
): FingerState {
  const tip = landmarks[tipIdx];
  const pip = landmarks[pipIdx];
  const mcp = landmarks[mcpIdx];

  // Calculate distance from tip to mcp vs pip to mcp
  // If tip is further from wrist than pip, finger is extended
  const tipToPip = tip.y - pip.y; // positive = tip below pip = curled
  const mcpToPip = mcp.y - pip.y;

  // Use relative measure for robustness
  const threshold = Math.abs(mcpToPip) * 0.3;
  const extended = tipToPip < threshold;
  const margin = Math.abs(tipToPip - threshold);
  const maxMargin = Math.abs(mcpToPip);
  const confidence = Math.min(1, margin / (maxMargin || 1));

  return { extended, confidence };
}

function getThumbState(
  landmarks: HandLandmarks,
  isRightHand: boolean
): FingerState {
  const tip = landmarks[LANDMARK.THUMB_TIP];
  const ip = landmarks[LANDMARK.THUMB_IP];
  const mcp = landmarks[LANDMARK.THUMB_MCP];

  // For thumb, use x-axis primarily (thumb extends sideways)
  // Account for mirrored webcam: what appears as right hand is actually left
  const tipToIp = isRightHand ? tip.x - ip.x : ip.x - tip.x;
  const mcpToIp = isRightHand ? mcp.x - ip.x : ip.x - mcp.x;

  // Also check y-axis as secondary signal
  const tipToIpY = tip.y - ip.y;

  const threshold = Math.abs(mcpToIp) * 0.2;
  const extended = tipToIp > threshold || tipToIpY < -0.02;
  const margin = Math.abs(tipToIp - threshold);
  const maxMargin = Math.abs(mcpToIp) || 0.05;
  const confidence = Math.min(1, margin / maxMargin);

  return { extended, confidence };
}

export interface GestureResult {
  gesture: Gesture;
  confidence: number;
  fingerStates: {
    thumb: boolean;
    index: boolean;
    middle: boolean;
    ring: boolean;
    pinky: boolean;
  };
}

export function classifyGesture(
  landmarks: HandLandmarks,
  handedness: string = "Right"
): GestureResult {
  const isRightHand = handedness === "Right";

  const thumb = getThumbState(landmarks, isRightHand);
  const index = getFingerState(
    landmarks,
    LANDMARK.INDEX_TIP,
    LANDMARK.INDEX_PIP,
    LANDMARK.INDEX_MCP
  );
  const middle = getFingerState(
    landmarks,
    LANDMARK.MIDDLE_TIP,
    LANDMARK.MIDDLE_PIP,
    LANDMARK.MIDDLE_MCP
  );
  const ring = getFingerState(
    landmarks,
    LANDMARK.RING_TIP,
    LANDMARK.RING_PIP,
    LANDMARK.RING_MCP
  );
  const pinky = getFingerState(
    landmarks,
    LANDMARK.PINKY_TIP,
    LANDMARK.PINKY_PIP,
    LANDMARK.PINKY_MCP
  );

  const fingerStates = {
    thumb: thumb.extended,
    index: index.extended,
    middle: middle.extended,
    ring: ring.extended,
    pinky: pinky.extended,
  };

  const allConfidences = [
    thumb.confidence,
    index.confidence,
    middle.confidence,
    ring.confidence,
    pinky.confidence,
  ];

  // Rock: all fingers curled
  const isRock =
    !index.extended && !middle.extended && !ring.extended && !pinky.extended;

  // Paper: all fingers extended
  const isPaper =
    index.extended && middle.extended && ring.extended && pinky.extended;

  // Scissors: index + middle extended, ring + pinky curled
  const isScissors =
    index.extended && middle.extended && !ring.extended && !pinky.extended;

  let gesture: Gesture = "unknown";
  let matchedConfidences: number[] = [];

  if (isRock) {
    gesture = "rock";
    matchedConfidences = [
      index.confidence,
      middle.confidence,
      ring.confidence,
      pinky.confidence,
    ];
  } else if (isPaper) {
    gesture = "paper";
    matchedConfidences = allConfidences;
  } else if (isScissors) {
    gesture = "scissors";
    matchedConfidences = [
      index.confidence,
      middle.confidence,
      ring.confidence,
      pinky.confidence,
    ];
  }

  const confidence =
    matchedConfidences.length > 0
      ? matchedConfidences.reduce((a, b) => a + b, 0) /
        matchedConfidences.length
      : 0;

  return {
    gesture,
    confidence: Math.round(confidence * 100),
    fingerStates,
  };
}
