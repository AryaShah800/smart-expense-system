import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { Plus, Repeat } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import { formatCurrency } from "../../utils/currencyFormatter";
import { fadeUpItem, pressable, staggerContainer } from "../../lib/motion";
import AnimatedNumber from "../ui/AnimatedNumber";

const MotionLink = motion.create(Link);

interface MobileSummaryProps {
  income: number;
  expense: number;
  balance: number;
  projection: number;
}

/** Mobile KPI stack: hero balance, income/expense pair, projection. */
export function MobileSummary({ income, expense, balance, projection }: MobileSummaryProps) {
  const { user } = useAuth();
  const format = (amount: number) => formatCurrency(amount, user?.currency);

  return (
    <motion.div className="summary-mobile-stack" variants={staggerContainer} initial="hidden" animate="show">
      <motion.div variants={fadeUpItem} className="summary-mobile-balance">
        <span>Total balance</span>
        <strong className="num-kpi"><AnimatedNumber value={balance} format={format} /></strong>
      </motion.div>

      <motion.div variants={fadeUpItem} className="summary-mobile-grid">
        <div className="summary-mobile-card income">
          <span>Income</span>
          <strong className="num-kpi"><AnimatedNumber value={income} format={format} /></strong>
        </div>
        <div className="summary-mobile-card expense">
          <span>Expense</span>
          <strong className="num-kpi"><AnimatedNumber value={expense} format={format} /></strong>
        </div>
      </motion.div>

      <motion.div variants={fadeUpItem} className="projection-mobile-card">
        <span>Projected month-end spend</span>
        <strong className="num-kpi"><AnimatedNumber value={projection} format={format} /></strong>
      </motion.div>
    </motion.div>
  );
}

/** Mobile shortcut pills under the summary. */
export function MobileQuickActions() {
  return (
    <div className="mobile-quick-actions">
      <MotionLink to="/add-transaction?type=expense" className="quick-action-pill expense" {...pressable}>
        <Plus size={14} strokeWidth={2} aria-hidden="true" /> Add Expense
      </MotionLink>
      <MotionLink to="/add-transaction?type=income" className="quick-action-pill income" {...pressable}>
        <Plus size={14} strokeWidth={2} aria-hidden="true" /> Add Income
      </MotionLink>
      <MotionLink to="/recurring" className="quick-action-pill recurring" {...pressable}>
        <Repeat size={14} strokeWidth={1.75} aria-hidden="true" /> Recurring
      </MotionLink>
    </div>
  );
}
