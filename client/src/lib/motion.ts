import type { Transition, Variants } from "motion/react";

/**
 * Shared motion presets (see CLAUDE.md §3). Import these instead of writing
 * one-off springs so the whole app moves with one consistent feel.
 */

/** Buttons, toggles, tabs, pills. */
export const snappy: Transition = { type: "spring", stiffness: 420, damping: 28, mass: 0.8 };

/** Modals, drawers, cards, panels. */
export const smooth: Transition = { type: "spring", stiffness: 300, damping: 28, mass: 0.9 };

/** Badges, settlement celebrations, floating action buttons. */
export const pop: Transition = { type: "spring", stiffness: 500, damping: 20 };

/** Parent of a staggered list or grid; children use `fadeUpItem`. */
export const staggerContainer: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.04 } },
};

/** Child entrance used inside `staggerContainer`. */
export const fadeUpItem: Variants = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: smooth },
};

/** Tactile hover/press for primary buttons and interactive cards. Spread onto a motion element. */
export const pressable = {
  whileHover: { y: -2 },
  whileTap: { scale: 0.97 },
  transition: snappy,
} as const;

/** Enter/exit for modals and popovers: backdrop fades, surface springs up. */
export const overlayBackdrop: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 0.18 } },
};

export const overlaySurface: Variants = {
  hidden: { opacity: 0, scale: 0.96, y: 12 },
  show: { opacity: 1, scale: 1, y: 0, transition: smooth },
};

/** A row in a layout-aware list (wrap in AnimatePresence mode="popLayout"): glides when siblings change. */
export const listRow = {
  layout: "position" as const,
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, scale: 0.97, transition: { duration: 0.15 } },
  transition: smooth,
};
