import { AnimatePresence, motion } from "motion/react";
import { pop, smooth } from "../../lib/motion";
import "./ui.css";

interface SuccessPopProps {
  show: boolean;
  /** Announced to screen readers and shown under the check, e.g. "Payment recorded". */
  label: string;
  /** Small burst of dots around the check. */
  burst?: boolean;
}

const DOTS = Array.from({ length: 8 }, (_, i) => (i / 8) * Math.PI * 2);

/** Spring checkmark pop for key wins (CLAUDE.md §3.7). Transform and opacity only. */
export default function SuccessPop({ show, label, burst = true }: SuccessPopProps) {
  return (
    <div role="status" aria-live="polite" className="success-pop-region">
      <AnimatePresence>
        {show && (
          <motion.div
            className="success-pop"
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.15 } }}
            transition={pop}
          >
            <div className="success-pop-mark">
              {burst &&
                DOTS.map((angle) => (
                  <motion.span
                    key={angle}
                    aria-hidden="true"
                    className="success-pop-dot"
                    initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
                    animate={{ x: Math.cos(angle) * 34, y: Math.sin(angle) * 34, opacity: 0, scale: 0.4 }}
                    transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1], delay: 0.05 }}
                  />
                ))}
              <svg viewBox="0 0 48 48" width="48" height="48" aria-hidden="true">
                <circle cx="24" cy="24" r="22" className="success-pop-circle" />
                <motion.path
                  d="M15 24.5l6 6 12-13"
                  className="success-pop-check"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ ...smooth, delay: 0.08 }}
                />
              </svg>
            </div>
            <span className="success-pop-label">{label}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
