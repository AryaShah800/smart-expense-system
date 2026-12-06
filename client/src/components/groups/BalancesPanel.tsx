import type { Ref } from "react";
import { AnimatePresence, motion } from "motion/react";
import formatCurrency from "../../utils/currencyFormatter";
import { listRow } from "../../lib/motion";
import AnimatedNumber from "../ui/AnimatedNumber";
import { PressableButton } from "../ui/Pressable";

interface Balance {
  userId: string;
  username: string;
  balance: number;
}

interface Settlement {
  from: string;
  to: string;
  amount: number;
}

interface BalancesPanelProps {
  balances: Balance[];
  settlements: Settlement[];
  myId?: string;
  myUsername?: string;
  currency?: string;
  onPay: () => void;
}

/** Below a paisa counts as settled, matching the summary text. */
const SETTLED = 0.01;

/** Right column of a group: everyone's balance (springing to new values) and suggested settlements. */
export default function BalancesPanel({ balances, settlements, myId, myUsername, currency, onPay }: BalancesPanelProps) {
  const money = (n: number) => formatCurrency(n, currency);
  const signed = (n: number) => `${n >= 0 ? "+" : "-"}${money(Math.abs(n))}`;

  return (
    <div className="balances-column">
      <h3 className="section-label">Balances</h3>
      <div className="balances-card">
        {balances.map((b) => {
          const tone = b.balance > SETTLED ? "pos" : b.balance < -SETTLED ? "neg" : "settled";
          return (
            <div key={b.userId} className="balance-row">
              <span className="balance-user">{b.userId === myId ? <strong>You</strong> : b.username}</span>
              <span className={`balance-amount ${tone}`}>
                {tone === "settled" ? "Settled" : <AnimatedNumber value={b.balance} format={signed} />}
              </span>
            </div>
          );
        })}
      </div>

      <h3 className="section-label section-label-spaced">Suggested Settlements</h3>
      {settlements.length === 0 ? (
        <p className="empty-text">No settlements needed.</p>
      ) : (
        <div className="settlement-list">
          <AnimatePresence mode="popLayout" initial={false}>
            {settlements.map((s) => (
              <SettlementCard
                key={`${s.from}->${s.to}`}
                settlement={s}
                myUsername={myUsername}
                amountText={money(s.amount)}
                onPay={onPay}
              />
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}

function SettlementCard({
  settlement: s,
  myUsername,
  amountText,
  onPay,
  ref,
}: {
  settlement: Settlement;
  myUsername?: string;
  amountText: string;
  onPay: () => void;
  ref?: Ref<HTMLDivElement>;
}) {
  const isMyDebt = s.from === myUsername;
  return (
    <motion.div ref={ref} className="settlement-card" {...listRow}>
      <div className="settlement-text">
        <strong>{isMyDebt ? "You" : s.from}</strong> pays <strong>{s.to === myUsername ? "you" : s.to}</strong>{" "}
        <span className="settlement-amount num">{amountText}</span>
      </div>
      {isMyDebt && (
        <PressableButton className="btn-pay" onClick={onPay}>
          Pay Now
        </PressableButton>
      )}
    </motion.div>
  );
}
