import type { Ref } from "react";
import { motion } from "motion/react";
import { CalendarClock, Repeat, Trash2 } from "lucide-react";
import { populated, type RecurringTransaction } from "../../types/models";
import formatCurrency from "../../utils/currencyFormatter";
import { smooth, snappy } from "../../lib/motion";
import CategoryIcon from "../CategoryIcon";
import { getDueBadge } from "./dueBadge";

interface RecurringCardProps {
  item: RecurringTransaction;
  currency?: string;
  /** Position in the list, for a capped entrance stagger. */
  index: number;
  onToggleStatus: (item: RecurringTransaction) => void;
  onDelete: (id: string) => void;
  /** Forwarded by AnimatePresence mode="popLayout" to measure the card as it leaves. */
  ref?: Ref<HTMLDivElement>;
}

/** One schedule. `layout` lets cards glide into the gaps when others are filtered out or removed. */
export default function RecurringCard({ item, currency, index, onToggleStatus, onDelete, ref }: RecurringCardProps) {
  const dueInfo = getDueBadge(item.nextDueDate);
  const active = item.status === "active";

  return (
    <motion.div
      ref={ref}
      layout="position"
      className={`recurring-card ${active ? "" : "paused"}`}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0, transition: { ...smooth, delay: Math.min(index, 8) * 0.04 } }}
      exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.16 } }}
      transition={smooth}
    >
      <div className="rec-card-header">
        <div className="rec-card-icon-title">
          <div className={`rec-icon ${item.type}`}>
            <CategoryIcon category={item.categoryId} type={item.type} />
          </div>
          <div>
            <h3 className="rec-title">{item.description}</h3>
            <span className="rec-category">{populated(item.categoryId)?.name || "General"}</span>
          </div>
        </div>

        <div className="rec-status-toggle">
          <motion.button
            type="button"
            className={`btn-status-toggle ${item.status}`}
            onClick={() => onToggleStatus(item)}
            title={active ? "Click to Pause" : "Click to Resume"}
            whileTap={{ scale: 0.92 }}
            transition={snappy}
          >
            {active ? "Active" : "Paused"}
          </motion.button>
        </div>
      </div>

      <div className="rec-card-middle">
        <div className="rec-frequency-badge">
          <span><Repeat size={13} strokeWidth={1.75} aria-hidden="true" /> {item.frequency}</span>
        </div>
        {dueInfo && active && (
          <span className={`rec-due-badge ${dueInfo.class}`}>
            <CalendarClock size={13} strokeWidth={1.75} aria-hidden="true" /> {dueInfo.text}
          </span>
        )}
      </div>

      <div className="rec-card-footer">
        <div className="rec-amount-wrapper">
          <span className={`rec-amount num ${item.type}`}>
            {item.type === "expense" ? "-" : "+"}
            {formatCurrency(item.amount, currency)}
          </span>
          <span className="rec-period-label">/{item.frequency}</span>
        </div>

        <button
          type="button"
          className="btn-delete-rec"
          onClick={() => onDelete(item._id)}
          title="Remove recurring schedule"
          aria-label="Delete schedule"
        >
          <Trash2 size={16} strokeWidth={1.75} aria-hidden="true" />
        </button>
      </div>
    </motion.div>
  );
}
