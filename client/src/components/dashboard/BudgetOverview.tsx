import { motion } from "motion/react";
import { budgetState } from "../../utils/budgetState";
import { isPopulated, type BudgetStatus } from "../../types/models";
import { useAuth } from "../../hooks/useAuth";
import formatCurrency from "../../utils/currencyFormatter";
import { fadeUpItem, staggerContainer } from "../../lib/motion";
import AnimatedNumber from "../ui/AnimatedNumber";
import ProgressBar from "../ui/ProgressBar";

const BudgetOverview = ({ budgetStatus }: { budgetStatus: BudgetStatus[] }) => {
  const { user } = useAuth();
  if (!budgetStatus || budgetStatus.length === 0) return null;
  // The user's chosen currency (Settings), like every other amount on the dashboard.
  const money = (value: number) => formatCurrency(value, user?.currency);

  return (
    <motion.div className="chart-card budget-overview-card" variants={fadeUpItem}>
      <h3>Budget Status</h3>
      <motion.div className="budget-list" variants={staggerContainer} initial="hidden" animate="show">
        {budgetStatus.map((item, index) => {
          const category = isPopulated(item.category) ? item.category : null;
          const percent = Math.min((item.spent / item.limit) * 100, 100);
          const state = budgetState(item.spent, item.limit);
          const isExceeded = state === "over";
          const name = category?.name ?? "Category";

          return (
            <motion.div key={category?._id ?? index} className="budget-item" variants={fadeUpItem}>
              <div className="budget-header">
                <span className="budget-name">{name}</span>
                <span className="budget-values">
                  <AnimatedNumber value={item.spent} format={money} />
                  {" / "}
                  {money(item.limit)}
                </span>
              </div>

              <ProgressBar value={item.spent} max={item.limit} label={`${name} budget used`} />

              <p className={`budget-subtext ${state}`}>
                {isExceeded
                  ? `Over budget by ${money(item.spent - item.limit)}`
                  : state === "warn"
                    ? `Nearing limit, ${Math.round(100 - percent)}% remaining`
                    : `${Math.round(100 - percent)}% remaining`}
              </p>
            </motion.div>
          );
        })}
      </motion.div>
    </motion.div>
  );
};

export default BudgetOverview;
