import { motion, AnimatePresence } from "framer-motion";

interface CountdownProps {
  count: number | null;
  show: boolean;
}

export default function Countdown({ count, show }: CountdownProps) {
  return (
    <AnimatePresence>
      {show && count !== null && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex flex-col items-center py-4">
          <AnimatePresence mode="wait">
            <motion.div
              key={count}
              initial={{ scale: 2.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.5, opacity: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 20 }}
            >
              {count > 0 ? (
                <span className="text-7xl font-black text-gray-900">{count}</span>
              ) : (
                <motion.span
                  animate={{ scale: [1, 1.15, 1] }}
                  transition={{ duration: 0.4, repeat: 1 }}
                  className="text-5xl font-black text-cyan-500"
                  style={{ textShadow: "0 0 20px rgba(0,230,255,0.4)" }}
                >
                  SHOOT!
                </motion.span>
              )}
            </motion.div>
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
