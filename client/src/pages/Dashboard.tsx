import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { useAuth } from "../hooks/useAuth";
import { useIsDesktop } from "../hooks/useMediaQuery";
import { useTransactions, useBudgetStatus, useInsights } from "../hooks/queries";
import { toLoadError, loadErrorText } from "../store/loadError";
import { useSlowLoad } from "../hooks/useSlowLoad";
import { exportTransactionsPdf } from "../utils/exportPdf";
import { fadeUpItem, staggerContainer } from "../lib/motion";

import DashboardHeader from "../components/dashboard/DashboardHeader";
import DateRangeSelect from "../components/dashboard/DateRangeSelect";
import { rangePhrase } from "../components/dashboard/dateRange";
import SummaryCards from "../components/dashboard/SummaryCards";
import { MobileQuickActions, MobileSummary } from "../components/dashboard/MobileSummary";
import Notifications from "../components/dashboard/Notifications";
import ChartsPanel from "../components/dashboard/ChartsPanel";
import RecentActivity from "../components/dashboard/RecentActivity";
import EmptyDashboard from "../components/dashboard/EmptyDashboard";
import BudgetOverview from "../components/dashboard/BudgetOverview";
import DataErrorState from "../components/DataErrorState";
import ActionableInsights from "../components/dashboard/ActionableInsights";
import { PressableButton } from "../components/ui/Pressable";

import "../styles/dashboard.css";
import "../styles/responsive.css";
import { Download } from "lucide-react";

/** Time-of-day greeting using the first name, no emoji. */
function greeting(username?: string): string {
  const hour = new Date().getHours();
  const part = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const first = username?.trim().split(" ")[0];
  return first ? `${part}, ${first}` : part;
}

function Dashboard() {
  const [range, setRange] = useState("90d");
  // Only one layout is mounted: rendering both doubled the chart work on every load.
  const isDesktop = useIsDesktop();
  const { user } = useAuth();

  /* ===== SERVER DATA (TanStack Query) ===== */
  const txQuery = useTransactions();
  const budgetQuery = useBudgetStatus();
  const insightsQuery = useInsights();

  const transactions = useMemo(() => txQuery.data ?? [], [txQuery.data]);
  const budgetStatus = budgetQuery.data ?? [];
  const insights = insightsQuery.data ?? [];

  const loading = txQuery.isPending || budgetQuery.isPending || insightsQuery.isPending;
  const slowLoad = useSlowLoad(loading);
  const queryError = txQuery.error ?? budgetQuery.error ?? insightsQuery.error;
  const error = queryError
    ? loadErrorText(
        toLoadError(queryError, "Failed to load dashboard financial data."),
        "The server appears to be offline or unreachable. Please check if the backend service is running."
      )
    : "";

  const refetchAll = () => {
    txQuery.refetch();
    budgetQuery.refetch();
    insightsQuery.refetch();
  };
  const refreshInsights = () => {
    insightsQuery.refetch();
  };

  // Sort a copy: sorting state in place during render mutates it.
  const recentTransactions = useMemo(
    () => [...transactions].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 5),
    [transactions]
  );

  /* ===== RANGE LOGIC ===== */
  const daysBack = useMemo(() => {
    if (range === "7d") return 7;
    if (range === "30d") return 30;
    if (range === "90d") return 90;
    if (range === "180d") return 180;
    if (range === "365d") return 365;
    return 0;
  }, [range]);

  const filteredTransactions = useMemo(() => {
    if (!daysBack) return transactions;
    const now = new Date();
    now.setHours(23, 59, 59, 999);
    const fromDate = new Date();
    fromDate.setDate(now.getDate() - daysBack);

    return transactions.filter((t) => {
      const d = new Date(t.date);
      return d >= fromDate && d <= now;
    });
  }, [transactions, daysBack]);

  /* ===== FINANCIAL CALCULATIONS ===== */
  const summary = useMemo(() => {
    let income = 0;
    let expense = 0;

    filteredTransactions.forEach((t) => {
      if (t.type === "income") income += t.amount;
      else expense += t.amount;
    });

    return { income, expense, balance: income - expense };
  }, [filteredTransactions]);

  // Forecast: Projected expense for current month
  const projection = useMemo(() => {
    const now = new Date();
    const currentDay = now.getDate();
    const totalDays = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();

    const thisMonthExpenses = transactions.filter(t => {
      const d = new Date(t.date);
      return d.getMonth() === now.getMonth() &&
             d.getFullYear() === now.getFullYear() &&
             t.type === 'expense';
    }).reduce((sum, t) => sum + t.amount, 0);

    if (currentDay === 0) return 0;
    const dailyAverage = thisMonthExpenses / currentDay;
    return Math.round(dailyAverage * totalDays);
  }, [transactions]);

  /* ===== HANDLERS ===== */
  const handleExport = () => {
    exportTransactionsPdf({
      userName: user?.username || "User",
      transactions: filteredTransactions,
      // "All time" has no start date (daysBack is 0); the PDF then prints "All".
      fromDate: daysBack ? new Date(Date.now() - daysBack * 86400000).toLocaleDateString() : undefined,
      toDate: new Date().toLocaleDateString(),
      currency: user?.currency,
    });
  };

  if (loading) {
    return (
      <div className="dashboard-loading-wrap" role="status" aria-live="polite">
        <p className="dashboard-loading">Loading financial data...</p>
        {slowLoad && (
          <p className="dashboard-loading-note">
            The API is waking up (free tier). This can take up to a minute on the first request.
          </p>
        )}
      </div>
    );
  }
  if (error) {
    return (
      <DataErrorState
        title="Dashboard Unavailable"
        message={error}
        onRetry={refetchAll}
      />
    );
  }

  const insightsPanel = (
    <ActionableInsights insights={insights} onRefresh={refreshInsights} loading={insightsQuery.isFetching} />
  );

  // Only one layout is mounted (see isDesktop above).
  if (isDesktop) {
    return (
      <div className="dashboard-page show-from-md-block">
        <DashboardHeader
          greeting={greeting(user?.username)}
          range={range}
          onRangeChange={setRange}
          onExport={handleExport}
        />

        <Notifications />

        <SummaryCards
          income={summary.income}
          expense={summary.expense}
          balance={summary.balance}
          projection={projection}
          rangePhrase={rangePhrase(range)}
        />

        <motion.div variants={fadeUpItem} initial="hidden" animate="show">
          {insightsPanel}
        </motion.div>

        {transactions.length === 0 ? (
          <EmptyDashboard variant="desktop" />
        ) : (
          <div className="dashboard-grid">
            <motion.div className="charts-column" variants={staggerContainer} initial="hidden" animate="show">
              <ChartsPanel transactions={filteredTransactions} cardClassName="chart-card" />
            </motion.div>

            <motion.div className="recent-column" variants={staggerContainer} initial="hidden" animate="show">
              <BudgetOverview budgetStatus={budgetStatus} />
              <motion.div variants={fadeUpItem}>
                <RecentActivity transactions={recentTransactions} variant="desktop" />
              </motion.div>
            </motion.div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="dashboard-mobile hide-from-md">
      <div className="dashboard-mobile-actions">
        <DateRangeSelect value={range} onChange={setRange} className="range-dropdown-compact" />
        <PressableButton onClick={handleExport} className="btn-export btn-export-compact">
          <Download size={14} strokeWidth={1.75} aria-hidden="true" /> Export
        </PressableButton>
      </div>

      <Notifications />

      <MobileSummary
        income={summary.income}
        expense={summary.expense}
        balance={summary.balance}
        projection={projection}
      />

      <MobileQuickActions />

      {insightsPanel}

      {transactions.length === 0 ? (
        <EmptyDashboard variant="mobile" />
      ) : (
        <motion.div className="dashboard-mobile-sections" variants={staggerContainer} initial="hidden" animate="show">
          <ChartsPanel transactions={filteredTransactions} cardClassName="chart-card-mobile" />
          <BudgetOverview budgetStatus={budgetStatus} />
          <motion.div variants={fadeUpItem}>
            <RecentActivity transactions={recentTransactions} variant="mobile" />
          </motion.div>
        </motion.div>
      )}
    </div>
  );
}

export default Dashboard;
