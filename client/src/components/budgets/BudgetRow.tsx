import { AnimatePresence, motion } from "motion/react";
import type { Category } from "../../types/models";
import type { BudgetState } from "../../utils/budgetState";
import formatCurrency from "../../utils/currencyFormatter";
import { fadeUpItem, snappy } from "../../lib/motion";
import CategoryIcon from "../CategoryIcon";
import AnimatedNumber from "../ui/AnimatedNumber";
import ProgressBar from "../ui/ProgressBar";

export interface BudgetDetails {
  limit: number;
  spent: number;
  percent: number;
  isExceeded: boolean;
  state: BudgetState;
}

interface BudgetRowProps {
  category: Category;
  details: BudgetDetails;
  currency?: string;
  /** Opens the budget dialog for this category, prefilled with the current limit (or empty). */
  onEdit: (categoryId: string, limit: number) => void;
}

/** One category's budget: spent, limit, a spring progress bar and a plain-words status. */
export default function BudgetRow({ category: cat, details, currency, onEdit }: BudgetRowProps) {
  const { limit, spent, percent, isExceeded, state } = details;
  const money = (n: number) => formatCurrency(n, currency);

  return (
    <motion.div className="budget-row-card" variants={fadeUpItem} layout="position">
      <div className="budget-row-top">
        <div className="budget-info">
          <span className="cat-icon-badge"><CategoryIcon category={cat} type="expense" /></span>
          <div>
            <span className="cat-name">{cat.name}</span>
            {limit > 0 && (
              <div className="cat-subtext">
                <AnimatedNumber value={spent} format={money} /> spent
              </div>
            )}
          </div>
        </div>

        <div className="budget-value">
          {limit > 0 ? (
            <div className="limit-block">
              <span className={`active-limit ${isExceeded ? "exceeded" : ""}`}>{money(limit)}</span>
              <motion.button
                type="button"
                className="btn-edit-inline"
                onClick={() => onEdit(cat._id, limit)}
                whileTap={{ scale: 0.95 }}
                transition={snappy}
              >
                Edit
              </motion.button>
            </div>
          ) : (
            <motion.button
              type="button"
              className="btn-set-inline"
              onClick={() => onEdit(cat._id, 0)}
              whileTap={{ scale: 0.95 }}
              transition={snappy}
            >
              + Set Limit
            </motion.button>
          )}
        </div>
      </div>

      {/* A newly set limit fades its bar in; the bar itself springs to its share. */}
      <AnimatePresence initial={false}>
        {limit > 0 && (
          <motion.div
            key="progress"
            className="budget-progress-wrap"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
          >
            <ProgressBar value={spent} max={limit} label={`${cat.name} budget used`} className="progress-bar" />
            <div className="progress-label">
              <span className="num">{percent}% used</span>
              <span className={isExceeded ? "text-danger" : state === "warn" ? "text-warning" : ""}>
                {isExceeded
                  ? `Over budget by ${money(spent - limit)}`
                  : `${state === "warn" ? "Nearing limit, " : ""}${money(Math.max(0, limit - spent))} left`}
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
