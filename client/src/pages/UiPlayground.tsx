import { useState } from "react";
import { motion } from "motion/react";
import { formatCurrency } from "../utils/currencyFormatter";
import { fadeUpItem, staggerContainer } from "../lib/motion";
import AnimatedNumber from "../components/ui/AnimatedNumber";
import SegmentedTabs from "../components/ui/SegmentedTabs";
import ProgressBar from "../components/ui/ProgressBar";
import SuccessPop from "../components/ui/SuccessPop";
import SpotlightCard from "../components/ui/SpotlightCard";
import { PressableButton } from "../components/ui/Pressable";
import NudgeBell from "../components/ui/NudgeBell";
import "../styles/navbar.css";
import "../styles/dashboard.css";

/** Dev-only preview of the shared motion primitives (route registered only in DEV). */
export default function UiPlayground() {
  const [amount, setAmount] = useState(92704);
  const [tab, setTab] = useState<"all" | "expense" | "income">("all");
  const [spent, setSpent] = useState(3200);
  const [won, setWon] = useState(false);
  const [unread, setUnread] = useState(0);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const inr = (n: number) => formatCurrency(n, "INR");

  const toggleTheme = () => {
    const next = theme === "light" ? "dark" : "light";
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
  };

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)", color: "var(--text)", padding: 32 }}>
      <div style={{ maxWidth: 760, margin: "0 auto", display: "grid", gap: 24 }}>
        <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h1 style={{ fontFamily: "var(--font-display)", letterSpacing: "var(--tracking-tight)" }}>UI primitives</h1>
          <PressableButton className="btn-export" onClick={toggleTheme}>Theme: {theme}</PressableButton>
        </header>

        <motion.div variants={staggerContainer} initial="hidden" animate="show" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          <motion.div variants={fadeUpItem}>
            <SpotlightCard interactive className="summary-card" data-testid="spotlight">
              <span>Total balance</span>
              <strong><AnimatedNumber value={amount} format={inr} /></strong>
            </SpotlightCard>
          </motion.div>
          <motion.div variants={fadeUpItem}>
            <div className="summary-card">
              <span>Controls</span>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <PressableButton className="btn-export" onClick={() => setAmount((a) => a + 12500)}>+ ₹12,500</PressableButton>
                <PressableButton className="btn-export" onClick={() => setAmount((a) => Math.max(0, a - 30000))}>− ₹30,000</PressableButton>
              </div>
            </div>
          </motion.div>
        </motion.div>

        <section className="chart-card" style={{ minHeight: 0 }}>
          <h3>Segmented tabs</h3>
          <SegmentedTabs
            ariaLabel="Transaction type"
            layoutId="playground-pill"
            value={tab}
            onChange={setTab}
            options={[
              { value: "all", label: "All" },
              { value: "expense", label: "Expenses" },
              { value: "income", label: "Income" },
            ]}
          />
        </section>

        <section className="chart-card" style={{ minHeight: 0 }}>
          <h3>Budget bar: {inr(spent)} / {inr(4000)}</h3>
          <ProgressBar value={spent} max={4000} label="Playground budget used" />
          <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
            {[1200, 3300, 4600].map((v) => (
              <PressableButton key={v} className="btn-export" onClick={() => setSpent(v)}>{inr(v)}</PressableButton>
            ))}
          </div>
        </section>

        <section className="chart-card" style={{ minHeight: 0 }}>
          <h3>Notification bell</h3>
          <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
            <span className="notification-bell" data-testid="bell" style={{ position: "relative" }}>
              <NudgeBell count={unread} badgeClassName="notification-badge" />
            </span>
            <PressableButton className="btn-export" onClick={() => setUnread((n) => n + 1)}>New notification</PressableButton>
            <PressableButton className="btn-export" onClick={() => setUnread(0)}>Mark read</PressableButton>
          </div>
        </section>

        <section className="chart-card" style={{ minHeight: 0, textAlign: "center" }}>
          <h3>Success pop</h3>
          <SuccessPop show={won} label="Payment recorded" />
          <PressableButton className="btn-export" onClick={() => setWon((w) => !w)}>{won ? "Reset" : "Celebrate"}</PressableButton>
        </section>
      </div>
    </div>
  );
}
