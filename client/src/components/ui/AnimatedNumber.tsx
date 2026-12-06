import { useLayoutEffect, useRef } from "react";
import {
  MotionGlobalConfig,
  useMotionValueEvent,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";

interface AnimatedNumberProps {
  value: number;
  /** Turns the in-flight number into display text, e.g. `(n) => formatCurrency(n, currency)`. */
  format: (value: number) => string;
  className?: string;
  /** Count up from 0 on first render (default true). */
  countUpOnMount?: boolean;
}

/**
 * Near-critically damped: quick, no overshoot past the target, and no long tail.
 * restDelta 0.5 snaps to the exact value once the gap is below what whole-unit
 * money formatting can show, so a figure never sits one rupee off.
 */
const NUMBER_SPRING = { stiffness: 170, damping: 26, mass: 1, restDelta: 0.5 };

/**
 * A figure that springs to each new value (CLAUDE.md §3.3).
 * The DOM text is written straight from the spring so React does not re-render
 * every frame. With reduced motion (or in tests) it shows the final value at once.
 */
export default function AnimatedNumber({
  value,
  format,
  className,
  countUpOnMount = true,
}: AnimatedNumberProps) {
  const reduce = useReducedMotion();
  const instant = Boolean(reduce) || MotionGlobalConfig.skipAnimations;
  const ref = useRef<HTMLSpanElement>(null);
  const formatRef = useRef(format);
  const spring = useSpring(instant || !countUpOnMount ? value : 0, NUMBER_SPRING);
  const text = useTransform(spring, (v) => formatRef.current(v));

  // Keep the latest formatter (e.g. after a currency change) without re-creating the spring.
  useLayoutEffect(() => {
    formatRef.current = format;
    if (ref.current) ref.current.textContent = format(spring.get());
  });

  useMotionValueEvent(text, "change", (latest) => {
    if (ref.current) ref.current.textContent = latest;
  });

  useLayoutEffect(() => {
    if (instant) {
      spring.jump(value);
      if (ref.current) ref.current.textContent = formatRef.current(value);
    } else {
      spring.set(value);
    }
  }, [value, instant, spring]);

  return <span ref={ref} className={["num", className].filter(Boolean).join(" ")} />;
}
