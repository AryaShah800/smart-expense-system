import type { PointerEvent, ReactNode } from "react";
import { motion, useMotionTemplate, useMotionValue, type HTMLMotionProps } from "motion/react";
import { pressable } from "../../lib/motion";
import "./ui.css";

type SpotlightCardProps = HTMLMotionProps<"div"> & {
  children?: ReactNode;
  /** Also lift on hover and squash on press (for cards that are clickable). */
  interactive?: boolean;
};

/**
 * Card with a soft radial glow that follows the mouse (CLAUDE.md §3.5).
 * The glow sits under the content, is mouse-only, and never changes text colour.
 */
export default function SpotlightCard({
  children,
  className,
  interactive = false,
  onPointerMove,
  ...rest
}: SpotlightCardProps) {
  const x = useMotionValue(-400);
  const y = useMotionValue(-400);
  const glow = useMotionTemplate`radial-gradient(260px circle at ${x}px ${y}px, var(--spotlight-color), transparent 70%)`;

  const handleMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse") {
      const rect = e.currentTarget.getBoundingClientRect();
      x.set(e.clientX - rect.left);
      y.set(e.clientY - rect.top);
    }
    onPointerMove?.(e);
  };

  return (
    <motion.div
      {...(interactive ? pressable : {})}
      {...rest}
      className={["spotlight-card", className].filter(Boolean).join(" ")}
      onPointerMove={handleMove}
    >
      <motion.span aria-hidden="true" className="spotlight-glow" style={{ background: glow }} />
      {children}
    </motion.div>
  );
}
