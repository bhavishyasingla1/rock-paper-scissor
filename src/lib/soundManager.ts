type SoundName =
  | "countdown"
  | "shoot"
  | "victory"
  | "lose"
  | "draw"
  | "click"
  | "achievement";

let audioContext: AudioContext | null = null;
let isMuted = false;

function getAudioContext(): AudioContext {
  if (!audioContext) {
    audioContext = new AudioContext();
  }
  return audioContext;
}

function playTone(
  frequency: number,
  duration: number,
  type: OscillatorType = "sine",
  volume: number = 0.3,
  delay: number = 0
) {
  if (isMuted) return;

  const ctx = getAudioContext();
  const oscillator = ctx.createOscillator();
  const gainNode = ctx.createGain();

  oscillator.connect(gainNode);
  gainNode.connect(ctx.destination);

  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, ctx.currentTime + delay);

  gainNode.gain.setValueAtTime(volume, ctx.currentTime + delay);
  gainNode.gain.exponentialRampToValueAtTime(
    0.001,
    ctx.currentTime + delay + duration
  );

  oscillator.start(ctx.currentTime + delay);
  oscillator.stop(ctx.currentTime + delay + duration);
}

function playChord(
  frequencies: number[],
  duration: number,
  type: OscillatorType = "sine",
  volume: number = 0.15
) {
  frequencies.forEach((f) => playTone(f, duration, type, volume));
}

const SOUNDS: Record<SoundName, () => void> = {
  countdown: () => {
    playTone(880, 0.15, "square", 0.2);
  },
  shoot: () => {
    playTone(1200, 0.1, "square", 0.25);
    playTone(1600, 0.15, "square", 0.2, 0.05);
    playTone(2000, 0.2, "square", 0.15, 0.1);
  },
  victory: () => {
    playTone(523, 0.15, "square", 0.2);
    playTone(659, 0.15, "square", 0.2, 0.15);
    playTone(784, 0.15, "square", 0.2, 0.3);
    playChord([1047, 1319, 1568], 0.4, "sine", 0.1);
  },
  lose: () => {
    playTone(400, 0.2, "sawtooth", 0.15);
    playTone(300, 0.3, "sawtooth", 0.15, 0.2);
    playTone(200, 0.5, "sawtooth", 0.1, 0.4);
  },
  draw: () => {
    playTone(440, 0.2, "triangle", 0.2);
    playTone(440, 0.2, "triangle", 0.2, 0.25);
  },
  click: () => {
    playTone(1000, 0.05, "square", 0.1);
  },
  achievement: () => {
    playTone(784, 0.1, "sine", 0.2);
    playTone(988, 0.1, "sine", 0.2, 0.1);
    playTone(1175, 0.1, "sine", 0.2, 0.2);
    playChord([1568, 1976, 2349], 0.5, "sine", 0.1);
  },
};

export function playSound(name: SoundName) {
  try {
    SOUNDS[name]();
  } catch {
    // Audio context may not be available
  }
}

export function setMuted(muted: boolean) {
  isMuted = muted;
}

export function getMuted(): boolean {
  return isMuted;
}

// Speak text using SpeechSynthesis
export function speak(text: string, rate: number = 1.0) {
  if (isMuted) return;
  if (!("speechSynthesis" in window)) return;

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = rate;
  utterance.pitch = 0.8;
  utterance.volume = 0.8;
  window.speechSynthesis.speak(utterance);
}
