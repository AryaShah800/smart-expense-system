import { Link } from "react-router-dom";
import { motion } from "motion/react";
import type { Transaction } from "../../types/models";
import { populated } from "../../types/models";
import { useAuth } from "../../hooks/useAuth";
import formatCurrency from "../../utils/currencyFormatter";
import { fadeUpItem, staggerContainer } from "../../lib/motion";
import CategoryIcon from "../CategoryIcon";

interface RecentActivityProps {
  transactions: Transaction[];
  variant: "desktop" | "mobile";
}

const shortDate = (date: string) =>
  new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric" });

/** Latest transactions with a "View all" link; rows stagger in. */
export default function RecentActivity({ transactions, variant }: RecentActivityProps) {
  const { user } = useAuth();
  const signed = (t: Transaction) => `${t.type === "expense" ? "-" : "+"}${formatCurrency(t.amount, user?.currency)}`;

  if (variant === "mobile") {
    return (
      <div className="recent-mobile">
        <div className="recent-mobile-header">
          <h3>Recent Activity</h3>
          <Link to="/expenses" className="view-all-link">View All →</Link>
        </div>
        <motion.div variants={staggerContainer} initial="hidden" animate="show">
          {transactions.map((t) => (
            <motion.div key={t._id} className="recent-item-mobile" variants={fadeUpItem}>
              <div className={`icon ${t.type}`}><CategoryIcon category={t.categoryId} type={t.type} /></div>
              <div className="recent-mobile-text">
                <div className="recent-mobile-title">{populated(t.categoryId)?.name || "Other"}</div>
                <div className="recent-mobile-desc">{t.description || "No description"}</div>
              </div>
              <div className="recent-mobile-meta">
                <span className={`amount ${t.type}`}>{signed(t)}</span>
                <div className="recent-mobile-date">{shortDate(t.date)}</div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    );
  }

  return (
    <div className="recent-section-wrapper">
      <div className="section-header">
        <h3 className="section-title">Recent Activity</h3>
        <Link to="/expenses" className="view-all-link">View All</Link>
      </div>

      <motion.div className="recent-list" variants={staggerContainer} initial="hidden" animate="show">
        {transactions.map((t) => (
          <motion.div key={t._id} className="expenses-card mini" variants={fadeUpItem}>
            <div className={`card-icon ${t.type}`}>
              <CategoryIcon category={t.categoryId} type={t.type} />
            </div>
            <div className="card-content">
              <div className="card-row top">
                <span className="card-category">{populated(t.categoryId)?.name || "Other"}</span>
                <span className={`card-amount ${t.type}`}>{signed(t)}</span>
              </div>
              <div className="card-row bottom">
                <span className="card-desc">{t.description || "No description"}</span>
                <span className="card-date">{shortDate(t.date)}</span>
              </div>
            </div>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}
