import { motion } from "motion/react";
import formatCurrency from "../../utils/currencyFormatter";
import { fadeUpItem, staggerContainer } from "../../lib/motion";
import AnimatedNumber from "../ui/AnimatedNumber";

interface RecurringSummaryProps {
  monthlyExpense: number;
  monthlyIncome: number;
  activeCount: number;
  pausedCount: number;
  currency?: string;
}

/** The three commitment figures above the list; money figures count up and spring on change. */
export default function RecurringSummary({
  monthlyExpense,
  monthlyIncome,
  activeCount,
  pausedCount,
  currency,
}: RecurringSummaryProps) {
  const money = (n: number) => formatCurrency(n, currency);
  return (
    <motion.div className="recurring-summary-grid" variants={staggerContainer} initial="hidden" animate="show">
      <motion.div className="recurring-summary-card" variants={fadeUpItem}>
        <span className="summary-label">Monthly Commitments</span>
        <strong className="summary-value expense">
          <AnimatedNumber value={monthlyExpense} format={money} />
        </strong>
        <span className="summary-subtext">Estimated monthly outflows</span>
      </motion.div>

      <motion.div className="recurring-summary-card" variants={fadeUpItem}>
        <span className="summary-label">Monthly Recurring Inflow</span>
        <strong className="summary-value income">
          <AnimatedNumber value={monthlyIncome} format={money} />
        </strong>
        <span className="summary-subtext">Scheduled salaries & deposits</span>
      </motion.div>

      <motion.div className="recurring-summary-card" variants={fadeUpItem}>
        <span className="summary-label">Active Subscriptions</span>
        <strong className="summary-value count num">{activeCount} active</strong>
        <span className="summary-subtext">{pausedCount} paused</span>
      </motion.div>
    </motion.div>
  );
}
