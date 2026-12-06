import { motion } from "motion/react";
import { budgetState } from "../../utils/budgetState";
import { smooth } from "../../lib/motion";
import "./ui.css";

interface ProgressBarProps {
  value: number;
  max: number;
  /** Accessible name, e.g. "Food budget used". */
  label: string;
  className?: string;
}

const TONE = { ok: "success", warn: "warning", over: "danger" } as const;

/**
 * Budget bar whose fill springs to its share with scaleX (GPU-only, CLAUDE.md §4)
 * and shifts tone at 80% and 100% using the shared budgetState rule.
 */
export default function ProgressBar({ value, max, label, className }: ProgressBarProps) {
  const ratio = max > 0 ? Math.min(Math.max(value / max, 0), 1) : 0;
  const percent = Math.round(ratio * 100);
  const tone = TONE[budgetState(value, max)];

  return (
    <div
      className={["ui-progress progress-track", className].filter(Boolean).join(" ")}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
    >
      <motion.div
        className={`progress-fill progress-fill-spring ${tone}`}
        initial={{ scaleX: 0 }}
        animate={{ scaleX: ratio }}
        transition={smooth}
      />
    </div>
  );
}
