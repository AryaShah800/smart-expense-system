import { Link } from "react-router-dom";
import { BarChart3 } from "lucide-react";

/** Shown when the user has no transactions yet. */
export default function EmptyDashboard({ variant }: { variant: "desktop" | "mobile" }) {
  const mobile = variant === "mobile";
  return (
    <div className={mobile ? "summary-mobile-card empty-dashboard-mobile" : "empty-dashboard"}>
      <div className="empty-icon">
        <BarChart3 size={mobile ? 26 : 32} strokeWidth={1.5} aria-hidden="true" />
      </div>
      <h3>No transactions yet</h3>
      <p>{mobile ? "Start tracking to see insights." : "Start tracking your expenses to see insights here."}</p>
      <Link to="/add-transaction" className="cta-button">Add First Transaction</Link>
    </div>
  );
}
