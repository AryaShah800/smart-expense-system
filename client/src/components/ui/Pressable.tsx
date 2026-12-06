import { motion, type HTMLMotionProps } from "motion/react";
import { pressable } from "../../lib/motion";

/** Primary button with tactile hover lift and press squash (CLAUDE.md §3.2). */
export function PressableButton({ type = "button", ...props }: HTMLMotionProps<"button">) {
  return <motion.button type={type} {...pressable} {...props} />;
}

/** Interactive card surface with the same hover lift and press squash. */
export function PressableCard(props: HTMLMotionProps<"div">) {
  return <motion.div {...pressable} {...props} />;
}
