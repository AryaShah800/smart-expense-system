import { AnimatePresence, motion } from "motion/react";
import type { Frequency, TransactionType } from "../../types/models";
import { smooth } from "../../lib/motion";

interface RepeatToggleProps {
  type: TransactionType;
  isRecurring: boolean;
  frequency: Frequency;
  onRecurringChange: (value: boolean) => void;
  onFrequencyChange: (value: Frequency) => void;
}

/** "Repeat this transaction" checkbox; the frequency picker fades in below it when checked. */
export default function RepeatToggle({
  type,
  isRecurring,
  frequency,
  onRecurringChange,
  onFrequencyChange,
}: RepeatToggleProps) {
  return (
    <div className="recurring-toggle-box">
      <label className="recurring-checkbox-label">
        <input type="checkbox" checked={isRecurring} onChange={(e) => onRecurringChange(e.target.checked)} />
        <span className="recurring-toggle-text">
          <strong>Repeat this transaction</strong>
          <small>Automatically track this {type} on a recurring schedule</small>
        </span>
      </label>

      <AnimatePresence initial={false}>
        {isRecurring && (
          <motion.div
            key="frequency"
            className="recurring-freq-select-wrap"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, transition: { duration: 0.12 } }}
            transition={smooth}
          >
            <label htmlFor="tx-frequency">Frequency</label>
            <select
              id="tx-frequency"
              value={frequency}
              onChange={(e) => onFrequencyChange(e.target.value as Frequency)}
              className="recurring-freq-select"
            >
              <option value="monthly">Monthly (Rent, Subscriptions, Salary)</option>
              <option value="weekly">Weekly (Groceries, Allowance)</option>
              <option value="daily">Daily</option>
              <option value="yearly">Yearly (Annual Insurance, Software)</option>
            </select>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
