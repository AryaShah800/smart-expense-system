import { motion } from "motion/react";
import { useAuth } from "../../hooks/useAuth";
import { formatCurrency } from "../../utils/currencyFormatter";
import { fadeUpItem, staggerContainer } from "../../lib/motion";
import AnimatedNumber from "../ui/AnimatedNumber";
import SpotlightCard from "../ui/SpotlightCard";

interface SummaryCardsProps {
  income: number;
  expense: number;
  balance: number;
  projection: number;
  /** e.g. "last 90 days", shown under the hero balance. */
  rangePhrase: string;
}

/**
 * Desktop KPI row. The balance is the hero (wider, accent-filled, spotlight);
 * income and expense carry their financial colour; the projection is quieter.
 */
function SummaryCards({ income, expense, balance, projection, rangePhrase }: SummaryCardsProps) {
  const { user } = useAuth();
  const format = (amount: number) => formatCurrency(amount, user?.currency || "INR");

  return (
    <motion.div className="summary-grid" variants={staggerContainer} initial="hidden" animate="show">
      <motion.div variants={fadeUpItem} className="summary-cell summary-cell-hero">
        <SpotlightCard className="summary-card balance">
          <span>Total balance</span>
          <strong className="num-kpi"><AnimatedNumber value={balance} format={format} /></strong>
          <small className="summary-sub">Income minus expenses, {rangePhrase}</small>
        </SpotlightCard>
      </motion.div>

      <motion.div variants={fadeUpItem} className="summary-cell">
        <div className="summary-card income">
          <span>Total income</span>
          <strong className="num-kpi"><AnimatedNumber value={income} format={format} /></strong>
        </div>
      </motion.div>

      <motion.div variants={fadeUpItem} className="summary-cell">
        <div className="summary-card expense">
          <span>Total expense</span>
          <strong className="num-kpi"><AnimatedNumber value={expense} format={format} /></strong>
        </div>
      </motion.div>

      <motion.div variants={fadeUpItem} className="summary-cell">
        <div className="summary-card projected">
          <span>Projected month-end spend</span>
          <strong className="num-kpi"><AnimatedNumber value={projection} format={format} /></strong>
          <small className="projected-note">Estimate from your pace so far this month</small>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default SummaryCards;
