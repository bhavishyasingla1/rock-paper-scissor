# AI Rock Paper Scissors

**Play rock paper scissors against the computer using your real hand.** Show your move to the webcam and the game reads it.

**[Play it live](https://bhavishyasingla1.github.io/rock-paper-scissor/)** (needs a webcam)

![A round in progress: webcam on the left, robot on the right](docs/screenshots/round.jpg)

## Features

- Reads rock, paper and scissors from your webcam in real time
- Three levels: easy, medium and impossible
- Best of 3 and best of 5 matches
- Achievements such as Hat Trick and On Fire
- Sounds and a voice that calls each round

![Start screen](docs/screenshots/start.jpg)

## Run it on your computer

You need [Node.js](https://nodejs.org/) 20 or newer.

```bash
git clone https://github.com/bhavishyasingla1/rock-paper-scissor.git
cd rock-paper-scissor
npm install
npm run dev
```

Open the address shown in the terminal and allow the camera.

## How it works

| File | Job |
|---|---|
| `src/lib/handDetection.ts` | Runs MediaPipe Hand Landmarker on the webcam |
| `src/lib/gestureClassifier.ts` | Turns finger positions into rock, paper or scissors |
| `src/lib/gameLogic.ts` | Picks the computer's move and the winner |
| `src/lib/achievements.ts` | Tracks badges |
| `src/lib/soundManager.ts` | Makes the sounds in code, with no audio files |

Built with React 19, TypeScript, Vite, Tailwind CSS and Framer Motion. Every push to `main` goes live through GitHub Actions.

## Privacy

The camera is only used inside your browser. No video is uploaded or saved.

---

Made by [Bhavishya Singla](https://bhavishyasingla.com). I build things with AI and show you how. [GitHub](https://github.com/bhavishyasingla1) · [LinkedIn](https://www.linkedin.com/in/bhavishyasingla1/)
