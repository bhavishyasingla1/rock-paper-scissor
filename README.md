# 🤖 AI Rock Paper Scissors (Gesture-Controlled Game)

Welcome to the **AI Rock Paper Scissors** game! This is an interactive, web-based implementation of the classic Rock-Paper-Scissors game, controlled entirely through hand gestures using your device's webcam. 

Powered by **Google MediaPipe Hand Landmarker**, the app recognizes your hand shapes in real-time to play against an AI opponent. No physical input, controllers, or buttons are needed — just show your hand!

---

## ✨ Features

- **🎥 Real-Time Webcam Gesture Detection**: High-accuracy hand tracking using machine learning directly in your browser.
- **🤖 Intelligent AI Opponent**: Play against a computerized opponent with interactive animations and round-by-round states.
- **🔊 Generative Sound Effects & Text-to-Speech**: Programmatic audio generated using the Web Audio API alongside Speech Synthesis voice acting to announce matches and rounds.
- **🏆 Achievements System**: Track your progress and unlock badges for special accomplishments (e.g. clean sweeps, draws, playing unique combinations).
- **🎨 Ultra-Modern UI**: A premium dark-themed glassmorphism interface with neon glow borders, smooth Framer Motion transitions, and fully responsive layouts.
- **🚀 Continuous Deployment**: Automated build-and-deploy pipeline using GitHub Actions to host the site directly on GitHub Pages.

---

## 🛠️ Tech Stack

- **Framework**: [React 19](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- **Build Tool**: [Vite](https://vite.dev/)
- **Styles & Animations**: [Tailwind CSS v4](https://tailwindcss.com/) & [Framer Motion](https://www.framer.com/motion/)
- **Computer Vision Model**: [Google MediaPipe Hand Landmarker](https://ai.google.dev/edge/mediapipe/solutions/vision/hand_landmarker)
- **Audio & Speech**: HTML5 Web Audio API (programmatic synthesis) & `SpeechSynthesisUtterance`
- **Effects**: [canvas-confetti](https://www.npmjs.com/package/canvas-confetti) for celebratory events

---

## 🚀 Getting Started

### Prerequisites

Make sure you have [Node.js](https://nodejs.org/) installed (v18+ recommended).

### Installation

1. Install dependencies:
   ```bash
   npm install
   ```

2. Run the development server locally:
   ```bash
   npm run dev
   ```

3. Open the local address (typically `http://localhost:5173`) in your browser. Grant webcam permissions when prompted, and raise your hand to start playing!

### Building for Production

To build the static assets locally, run:
```bash
npm run build
```
The optimized files will be output to the `dist/` directory.

---

## 🌐 Deploying to GitHub Pages

This repository is pre-configured for automated deployments to **GitHub Pages** using GitHub Actions.

### Setup Instructions

1. **Push your code** to your repository on GitHub.
2. In your GitHub repository settings, navigate to **Settings** > **Pages**.
3. Under **Build and deployment**, change the **Source** dropdown to **GitHub Actions**.
4. That's it! Every time you push to the `main` branch, the deployment workflow inside `.github/workflows/deploy.yml` will automatically build the site and deploy it.

*Note: The project is configured with a relative base path (`base: './'` in `vite.config.ts`), ensuring assets resolve correctly regardless of whether the site is hosted at `https://<username>.github.io/<repo-name>/` or a custom domain.*
