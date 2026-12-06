import type { KeyboardEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check } from "lucide-react";
import { pop } from "../../lib/motion";
import type { MemberSummary, SplitType } from "../../types/models";

interface SplitMemberRowProps {
  member: MemberSummary;
  splitType: SplitType;
  /** Equal split: whether this member shares the expense. */
  selected: boolean;
  onToggle: () => void;
  /** Exact / percentage split: the value typed for this member. */
  value: string;
  onValueChange: (value: string) => void;
  currencySymbol: string;
}

const blockSignKeys = (e: KeyboardEvent<HTMLInputElement>) => {
  if (["-", "+", "e", "E"].includes(e.key)) e.preventDefault();
};

/**
 * One member in the "Split With" list. In an equal split the row is a checkbox
 * (focusable, toggled with Space or Enter); otherwise it holds a share input.
 */
export default function SplitMemberRow({
  member,
  splitType,
  selected,
  onToggle,
  value,
  onValueChange,
  currencySymbol,
}: SplitMemberRowProps) {
  const isEqual = splitType === "equal";
  const isSelected = isEqual && selected;

  return (
    <div
      className={`split-member-item ${isSelected ? "selected" : ""}`}
      onClick={() => isEqual && onToggle()}
      {...(isEqual && {
        role: "checkbox",
        "aria-checked": isSelected,
        "aria-label": member.username,
        tabIndex: 0,
        onKeyDown: (e: KeyboardEvent<HTMLDivElement>) => {
          if (e.key === " " || e.key === "Enter") {
            e.preventDefault();
            onToggle();
          }
        },
      })}
    >
      <div className="split-member-info">
        <div className="split-member-avatar" aria-hidden="true">
          {(member.username || "?").charAt(0)}
        </div>
        <span className="split-member-name">{member.username}</span>
      </div>

      <div onClick={(e) => e.stopPropagation()}>
        {isEqual ? (
          <AnimatePresence initial={false}>
            {isSelected && (
              <motion.span
                key="check"
                className="check-icon"
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0, transition: { duration: 0.12 } }}
                transition={pop}
              >
                <Check size={14} strokeWidth={2.5} aria-hidden="true" />
              </motion.span>
            )}
          </AnimatePresence>
        ) : (
          <div className="split-input-container">
            <input
              type="number"
              className="split-value-input num"
              aria-label={`${member.username} ${splitType === "percentage" ? "percent" : "amount"}`}
              placeholder="0"
              min="0"
              step="0.01"
              onKeyDown={blockSignKeys}
              value={value}
              onChange={(e) => onValueChange(e.target.value)}
              onWheel={(e) => e.currentTarget.blur()}
            />
            <span className="unit-label">{splitType === "percentage" ? "%" : currencySymbol}</span>
          </div>
        )}
      </div>
    </div>
  );
}
