import type { Ref } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Trash2 } from "lucide-react";
import type { GroupExpenseWithPayer as GroupExpense } from "../../types/models";
import formatCurrency from "../../utils/currencyFormatter";
import { listRow } from "../../lib/motion";

interface GroupExpenseListProps {
  expenses: GroupExpense[];
  myId?: string;
  myUsername?: string;
  isAdmin: boolean;
  currency?: string;
  onDelete: (expenseId: string) => void;
}

/** Left column of a group: its expenses; rows glide into place when one is added or deleted. */
export default function GroupExpenseList({ expenses, myId, myUsername, isAdmin, currency, onDelete }: GroupExpenseListProps) {
  return (
    <div className="expenses-column">
      <h3 className="section-label">Recent Expenses</h3>
      {expenses.length === 0 ? (
        <p className="empty-text">No expenses yet.</p>
      ) : (
        <AnimatePresence mode="popLayout" initial={false}>
          {expenses.map((exp) => (
            <ExpenseRow
              key={exp._id}
              expense={exp}
              payer={exp.paidBy?.username === myUsername ? "You" : exp.paidBy?.username}
              amountText={formatCurrency(exp.amount, currency)}
              canDelete={isAdmin || exp.paidBy?._id === myId}
              onDelete={onDelete}
            />
          ))}
        </AnimatePresence>
      )}
    </div>
  );
}

function ExpenseRow({
  expense,
  payer,
  amountText,
  canDelete,
  onDelete,
  ref,
}: {
  expense: GroupExpense;
  payer?: string;
  amountText: string;
  canDelete: boolean;
  onDelete: (expenseId: string) => void;
  ref?: Ref<HTMLDivElement>;
}) {
  return (
    <motion.div ref={ref} className="expense-item" {...listRow}>
      <div className="expense-info">
        <div className="expense-desc">{expense.description}</div>
        <div className="expense-meta">
          <span className="user-highlight">{payer}</span> paid{" "}
          <span className="amount-highlight num">{amountText}</span>
        </div>
      </div>

      <div className="expense-actions">
        {canDelete && (
          <button
            type="button"
            className="btn-trash"
            onClick={() => onDelete(expense._id)}
            title="Delete Expense"
            aria-label={`Delete expense: ${expense.description}`}
          >
            <Trash2 size={16} strokeWidth={1.75} aria-hidden="true" />
          </button>
        )}
      </div>
    </motion.div>
  );
}
