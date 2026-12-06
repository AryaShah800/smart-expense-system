import type { Ref } from "react";
import { motion } from "motion/react";
import { X } from "lucide-react";
import { populated, type Transaction } from "../../types/models";
import formatCurrency from "../../utils/currencyFormatter";
import { smooth } from "../../lib/motion";
import CategoryIcon from "../CategoryIcon";

interface TransactionRowProps {
  transaction: Transaction;
  currency?: string;
  onDelete: (id: string) => void;
  /** Forwarded by AnimatePresence mode="popLayout" to measure the row as it leaves. */
  ref?: Ref<HTMLDivElement>;
}

/**
 * One transaction in the Expenses list. `layout` lets rows glide when others are
 * filtered out or deleted; enter and exit are short fades with a slight lift.
 */
export default function TransactionRow({ transaction: t, currency, onDelete, ref }: TransactionRowProps) {
  return (
    <motion.div
      ref={ref}
      layout="position"
      className="expenses-card"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.16 } }}
      transition={smooth}
    >
      <div className={`card-icon ${t.type}`}>
        <CategoryIcon category={t.categoryId} type={t.type} />
      </div>

      <div className="card-content">
        <div className="card-row top">
          <span className="card-category">{populated(t.categoryId)?.name || "Uncategorized"}</span>
          <span className={`card-amount ${t.type}`}>
            {t.type === "expense" ? "-" : "+"}
            {formatCurrency(t.amount, currency)}
          </span>
        </div>

        <div className="card-row bottom">
          <span className="card-desc">{t.description || "No description"}</span>
          <button
            type="button"
            className="btn-item-delete"
            onClick={() => onDelete(t._id)}
            title="Delete"
            aria-label="Delete transaction"
          >
            <X size={14} strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
