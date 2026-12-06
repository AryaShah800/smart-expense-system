import { motion } from "motion/react";
import type { Transaction } from "../../types/models";
import { fadeUpItem } from "../../lib/motion";
import IncomeExpenseBar from "../charts/IncomeExpenseBar";
import ExpenseCategoryDonut from "../charts/ExpenseCategoryDonut";
import CashFlowLine from "../charts/CashFlowLine";

interface ChartsPanelProps {
  transactions: Transaction[];
  /** Card class: "chart-card" on desktop, "chart-card-mobile" on mobile. */
  cardClassName: string;
}

const CHARTS = [
  { title: "Income vs Expense", Chart: IncomeExpenseBar },
  { title: "Spending Categories", Chart: ExpenseCategoryDonut },
  { title: "Cash Flow Trend", Chart: CashFlowLine },
];

/** The three dashboard charts. Each card is a stagger child of its parent column. */
export default function ChartsPanel({ transactions, cardClassName }: ChartsPanelProps) {
  return (
    <>
      {CHARTS.map(({ title, Chart }) => (
        <motion.div key={title} className={cardClassName} variants={fadeUpItem}>
          <h3>{title}</h3>
          <Chart transactions={transactions} />
        </motion.div>
      ))}
    </>
  );
}
