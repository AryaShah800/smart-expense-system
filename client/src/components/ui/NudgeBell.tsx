import { useEffect, useRef } from "react";
import { AnimatePresence, motion, useAnimationControls } from "motion/react";
import { Bell } from "lucide-react";
import { pop } from "../../lib/motion";

interface NudgeBellProps {
  count: number;
  size?: number;
  /** Badge class (the navbar and mobile header style it differently). */
  badgeClassName: string;
  /** Text shown in the badge, e.g. "9+". Defaults to the count. */
  badgeText?: string;
}

/**
 * Bell icon that swings once whenever the unread count goes up, with a badge
 * that pops in (CLAUDE.md §3.2). Purely visual: the parent button owns the label.
 */
export default function NudgeBell({ count, size = 18, badgeClassName, badgeText }: NudgeBellProps) {
  const controls = useAnimationControls();
  const previous = useRef(count);

  useEffect(() => {
    if (count > previous.current) {
      controls.start({
        rotate: [0, -18, 14, -9, 5, 0],
        transition: { duration: 0.7, ease: "easeInOut" },
      });
    }
    previous.current = count;
  }, [count, controls]);

  return (
    <>
      <motion.span
        animate={controls}
        style={{ display: "inline-flex", originX: 0.5, originY: 0.1 }}
        aria-hidden="true"
      >
        <Bell size={size} strokeWidth={1.75} />
      </motion.span>
      <AnimatePresence>
        {count > 0 && (
          <motion.span
            key="badge"
            className={badgeClassName}
            initial={{ scale: 0.4, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.4, opacity: 0, transition: { duration: 0.12 } }}
            transition={pop}
            aria-hidden="true"
          >
            <motion.span
              key={count}
              initial={{ y: -6, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={pop}
              style={{ display: "inline-block" }}
            >
              {badgeText ?? count}
            </motion.span>
          </motion.span>
        )}
      </AnimatePresence>
    </>
  );
}
