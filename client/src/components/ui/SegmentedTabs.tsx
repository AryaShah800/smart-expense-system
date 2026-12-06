import type { ReactNode } from "react";
import { motion } from "motion/react";
import { snappy } from "../../lib/motion";
import "./ui.css";

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
  /** Extra class on the button while it is active, e.g. "expense" for a semantic tint. */
  activeClassName?: string;
  /** Decorative icon before the label (mark it aria-hidden). */
  icon?: ReactNode;
}

interface SegmentedTabsProps<T extends string> {
  options: SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  /** Unique per tab group on screen, so pills of different groups never swap. */
  layoutId: string;
  ariaLabel: string;
  className?: string;
  tabClassName?: string;
}

/**
 * Filter buttons with an active pill that glides between them (CLAUDE.md §3.1).
 * Buttons keep plain button semantics with aria-pressed, as filter toggles.
 */
export default function SegmentedTabs<T extends string>({
  options,
  value,
  onChange,
  layoutId,
  ariaLabel,
  className,
  tabClassName,
}: SegmentedTabsProps<T>) {
  return (
    <div role="group" aria-label={ariaLabel} className={["segmented", className].filter(Boolean).join(" ")}>
      {options.map((opt) => {
        const active = opt.value === value;
        const cls = [tabClassName ?? "segmented-tab", active && "active", active && opt.activeClassName]
          .filter(Boolean)
          .join(" ");
        return (
          <button
            key={opt.value}
            type="button"
            className={cls}
            aria-pressed={active}
            onClick={() => onChange(opt.value)}
          >
            {active && (
              <motion.span layoutId={layoutId} className="segmented-pill" transition={snappy} aria-hidden="true" />
            )}
            <span className="segmented-label">{opt.icon}{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}
