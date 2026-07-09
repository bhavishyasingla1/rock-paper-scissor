import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, ChevronUp, Shield } from "lucide-react";

export default function EducationalPanel() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="bg-gray-900/60 backdrop-blur-lg rounded-2xl border border-gray-700/50 overflow-hidden">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-gray-800/30 transition-colors"
        id="educational-toggle"
      >
        <div className="flex items-center gap-3">
          <span className="text-2xl">🧠</span>
          <div>
            <p className="text-white font-semibold text-sm">
              How does this work?
            </p>
            <p className="text-gray-500 text-xs">
              Learn about the AI behind the game
            </p>
          </div>
        </div>
        {isOpen ? (
          <ChevronUp size={18} className="text-gray-400" />
        ) : (
          <ChevronDown size={18} className="text-gray-400" />
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <div className="px-5 pb-5 space-y-4">
              {/* Explanation */}
              <div className="space-y-3">
                <p className="text-gray-300 text-sm leading-relaxed">
                  The AI detects <strong className="text-cyan-300">21 hand landmarks</strong>{" "}
                  using Computer Vision powered by{" "}
                  <strong className="text-purple-300">MediaPipe</strong>.
                </p>
                <p className="text-gray-300 text-sm leading-relaxed">
                  It compares the positions of your fingers to classify your
                  gesture as Rock, Paper, or Scissors. The algorithm checks
                  whether each fingertip is above or below its base joint to
                  determine if the finger is extended or curled.
                </p>
              </div>

              {/* Hand keypoints illustration */}
              <div className="bg-gray-800/50 rounded-xl p-4 border border-gray-700/30">
                <p className="text-xs text-gray-400 uppercase tracking-wider mb-3 font-semibold">
                  21 Hand Keypoints
                </p>
                <svg
                  viewBox="0 0 300 320"
                  className="w-full max-w-[250px] mx-auto"
                  fill="none"
                >
                  {/* Palm */}
                  <circle cx="150" cy="260" r="5" fill="#00ffc8" opacity="0.8" />
                  <text x="160" y="265" fill="#9ca3af" fontSize="8">0 - Wrist</text>

                  {/* Thumb */}
                  <line x1="150" y1="260" x2="110" y2="230" stroke="#00ffc8" strokeWidth="2" opacity="0.5" />
                  <circle cx="110" cy="230" r="4" fill="#00ffc8" opacity="0.6" />
                  <line x1="110" y1="230" x2="85" y2="200" stroke="#00ffc8" strokeWidth="2" opacity="0.5" />
                  <circle cx="85" cy="200" r="4" fill="#00ffc8" opacity="0.6" />
                  <line x1="85" y1="200" x2="65" y2="170" stroke="#00ffc8" strokeWidth="2" opacity="0.5" />
                  <circle cx="65" cy="170" r="4" fill="#00ffc8" opacity="0.6" />
                  <line x1="65" y1="170" x2="50" y2="140" stroke="#00ffc8" strokeWidth="2" opacity="0.5" />
                  <circle cx="50" cy="140" r="5" fill="#ff64ff" />
                  <text x="20" y="135" fill="#9ca3af" fontSize="8">4 - Tip</text>

                  {/* Index */}
                  <line x1="150" y1="260" x2="120" y2="200" stroke="#00ffc8" strokeWidth="2" opacity="0.5" />
                  <circle cx="120" cy="200" r="4" fill="#00ffc8" opacity="0.6" />
                  <line x1="120" y1="200" x2="115" y2="150" stroke="#00ffc8" strokeWidth="2" opacity="0.5" />
                  <circle cx="115" cy="150" r="4" fill="#00ffc8" opacity="0.6" />
                  <line x1="115" y1="150" x2="112" y2="110" stroke="#00ffc8" strokeWidth="2" opacity="0.5" />
                  <circle cx="112" cy="110" r="4" fill="#00ffc8" opacity="0.6" />
                  <line x1="112" y1="110" x2="110" y2="70" stroke="#00ffc8" strokeWidth="2" opacity="0.5" />
                  <circle cx="110" cy="70" r="5" fill="#ff64ff" />
                  <text x="80" y="60" fill="#9ca3af" fontSize="8">8 - Tip</text>

                  {/* Middle */}
                  <line x1="150" y1="260" x2="145" y2="195" stroke="#00ffc8" strokeWidth="2" opacity="0.5" />
                  <circle cx="145" cy="195" r="4" fill="#00ffc8" opacity="0.6" />
                  <line x1="145" y1="195" x2="143" y2="140" stroke="#00ffc8" strokeWidth="2" opacity="0.5" />
                  <circle cx="143" cy="140" r="4" fill="#00ffc8" opacity="0.6" />
                  <line x1="143" y1="140" x2="142" y2="95" stroke="#00ffc8" strokeWidth="2" opacity="0.5" />
                  <circle cx="142" cy="95" r="4" fill="#00ffc8" opacity="0.6" />
                  <line x1="142" y1="95" x2="141" y2="50" stroke="#00ffc8" strokeWidth="2" opacity="0.5" />
                  <circle cx="141" cy="50" r="5" fill="#ff64ff" />
                  <text x="148" y="48" fill="#9ca3af" fontSize="8">12 - Tip</text>

                  {/* Ring */}
                  <line x1="150" y1="260" x2="170" y2="198" stroke="#00ffc8" strokeWidth="2" opacity="0.5" />
                  <circle cx="170" cy="198" r="4" fill="#00ffc8" opacity="0.6" />
                  <line x1="170" y1="198" x2="175" y2="148" stroke="#00ffc8" strokeWidth="2" opacity="0.5" />
                  <circle cx="175" cy="148" r="4" fill="#00ffc8" opacity="0.6" />
                  <line x1="175" y1="148" x2="178" y2="108" stroke="#00ffc8" strokeWidth="2" opacity="0.5" />
                  <circle cx="178" cy="108" r="4" fill="#00ffc8" opacity="0.6" />
                  <line x1="178" y1="108" x2="180" y2="72" stroke="#00ffc8" strokeWidth="2" opacity="0.5" />
                  <circle cx="180" cy="72" r="5" fill="#ff64ff" />
                  <text x="188" y="70" fill="#9ca3af" fontSize="8">16 - Tip</text>

                  {/* Pinky */}
                  <line x1="150" y1="260" x2="195" y2="210" stroke="#00ffc8" strokeWidth="2" opacity="0.5" />
                  <circle cx="195" cy="210" r="4" fill="#00ffc8" opacity="0.6" />
                  <line x1="195" y1="210" x2="210" y2="170" stroke="#00ffc8" strokeWidth="2" opacity="0.5" />
                  <circle cx="210" cy="170" r="4" fill="#00ffc8" opacity="0.6" />
                  <line x1="210" y1="170" x2="220" y2="135" stroke="#00ffc8" strokeWidth="2" opacity="0.5" />
                  <circle cx="220" cy="135" r="4" fill="#00ffc8" opacity="0.6" />
                  <line x1="220" y1="135" x2="228" y2="105" stroke="#00ffc8" strokeWidth="2" opacity="0.5" />
                  <circle cx="228" cy="105" r="5" fill="#ff64ff" />
                  <text x="235" y="103" fill="#9ca3af" fontSize="8">20 - Tip</text>

                  {/* Palm connections */}
                  <line x1="120" y1="200" x2="145" y2="195" stroke="#00ffc8" strokeWidth="1" opacity="0.3" />
                  <line x1="145" y1="195" x2="170" y2="198" stroke="#00ffc8" strokeWidth="1" opacity="0.3" />
                  <line x1="170" y1="198" x2="195" y2="210" stroke="#00ffc8" strokeWidth="1" opacity="0.3" />
                </svg>

                <div className="mt-3 flex gap-4 justify-center">
                  <div className="flex items-center gap-1.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-[#00ffc8]" />
                    <span className="text-gray-400 text-xs">Joint</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-[#ff64ff]" />
                    <span className="text-gray-400 text-xs">Fingertip</span>
                  </div>
                </div>
              </div>

              {/* Privacy */}
              <div className="flex items-start gap-2 bg-emerald-500/5 border border-emerald-500/20 rounded-xl px-4 py-3">
                <Shield size={16} className="text-emerald-400 mt-0.5 shrink-0" />
                <p className="text-emerald-300/80 text-xs leading-relaxed">
                  No images are stored, and all processing happens locally in
                  your browser. Your privacy is fully protected.
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
