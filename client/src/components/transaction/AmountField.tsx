import { AnimatePresence, motion } from "motion/react";
import { snappy } from "../../lib/motion";

const QUICK_AMOUNTS = [100, 500, 1000, 5000];

interface AmountFieldProps {
  amount: string;
  currencySymbol: string;
  onChange: (value: string) => void;
  /** Adds the chip's value to the current amount. */
  onQuickAdd: (delta: number) => void;
}

/** The large amount input plus thumb-sized quick-add chips. */
export default function AmountField({ amount, currencySymbol, onChange, onQuickAdd }: AmountFieldProps) {
  return (
    <div className="form-group amount-group">
      <label htmlFor="tx-amount">Amount</label>
      <div className="input-wrapper amount-wrapper">
        <span className="currency-symbol">{currencySymbol}</span>
        <input
          id="tx-amount"
          type="number"
          placeholder="0"
          value={amount}
          onChange={(e) => {
            const val = e.target.value;
            if (val === "" || (!Number.isNaN(Number(val)) && Number(val) >= 0)) {
              onChange(val);
            }
          }}
          onKeyDown={(e) => {
            if (["-", "+", "e", "E"].includes(e.key)) {
              e.preventDefault();
            }
          }}
          autoFocus
          min="0.01"
          step="any"
          required
          className="amount-input-lg num"
        />
      </div>
      <div className="quick-amount-chips">
        {QUICK_AMOUNTS.map((val) => (
          <motion.button
            key={val}
            type="button"
            className="chip-btn"
            onClick={() => onQuickAdd(val)}
            whileTap={{ scale: 0.94 }}
            transition={snappy}
          >
            +{currencySymbol}{val >= 1000 ? `${val / 1000}k` : val}
          </motion.button>
        ))}
        <AnimatePresence initial={false}>
          {amount && (
            <motion.button
              key="clear"
              type="button"
              className="chip-btn chip-clear"
              onClick={() => onChange("")}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8, transition: { duration: 0.12 } }}
              whileTap={{ scale: 0.94 }}
              transition={snappy}
            >
              Clear
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
