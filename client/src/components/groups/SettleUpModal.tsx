import { useEffect, useEffectEvent, useState, type FormEvent } from "react";
import { useReducedMotion } from "motion/react";
import { useAuth } from "../../hooks/useAuth";
import api, { apiErrorMessage } from "../../api/axios";
import toast from "react-hot-toast";
import Modal from "../Modal";
import { getCurrencySymbol } from "../../utils/currencyFormatter";
import type { MemberSummary } from "../../types/models";
import { X } from "lucide-react";
import SuccessPop from "../ui/SuccessPop";
import { PressableButton } from "../ui/Pressable";

/** How long the "Payment recorded" checkmark shows before the dialog closes itself. */
const CELEBRATE_MS = 1100;
const CELEBRATE_REDUCED_MS = 600;

interface SettleUpModalProps {
  groupId: string;
  groupMembers: MemberSummary[];
  onClose: () => void;
  onSettled: () => void;
}

function SettleUpModal({ groupId, groupMembers, onClose, onSettled }: SettleUpModalProps) {
  const { user } = useAuth();
  const [fromUserId, setFromUserId] = useState(""); // Fix #2: Add fromUserId state
  const [toUserId, setToUserId] = useState("");
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const [settled, setSettled] = useState(false);
  const reduceMotion = useReducedMotion();

  // The parent re-renders as balances refresh; an effect event keeps the close timer from restarting.
  const closeAfterCelebration = useEffectEvent(() => onClose());
  useEffect(() => {
    if (!settled) return;
    const timer = setTimeout(closeAfterCelebration, reduceMotion ? CELEBRATE_REDUCED_MS : CELEBRATE_MS);
    return () => clearTimeout(timer);
  }, [settled, reduceMotion]);

  // You must be one side of every settlement (the API enforces it). So when you paid, pick who received it;
  // when someone else paid, they paid you, which is how "they paid me back" gets recorded.
  const recipients = fromUserId
    ? [{ _id: user?._id ?? "", username: "You (Me)" }]
    : groupMembers;
  const changePayer = (payer: string) => {
    setFromUserId(payer);
    setToUserId(payer ? user?._id ?? "" : "");
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const effectiveFrom = fromUserId || user?._id;
    if (!toUserId) {
      toast.error("Please select a recipient");
      return;
    }

    if (effectiveFrom && effectiveFrom.toString() === toUserId.toString()) {
      toast.error("Payer and recipient cannot be the same person");
      return;
    }

    const numAmount = Number(amount);
    if (!amount || isNaN(numAmount) || numAmount <= 0) {
      toast.error("Please enter a valid amount greater than 0");
      return;
    }

    if (numAmount > 1000000000) {
      toast.error("Amount cannot exceed ₹1,000,000,000");
      return;
    }

    try {
      setLoading(true);
      // Fix #2: Include fromUserId in settlement request
      await api.post(`/groups/${groupId}/settle`, {
        fromUserId: fromUserId || undefined,
        toUserId,
        amount: numAmount
      });

      // Balances refresh behind the dialog while the checkmark plays; then it closes itself.
      onSettled();
      setSettled(true);
    } catch (err) {
      console.error("SETTLE ERROR:", err);
      toast.error(apiErrorMessage(err, "Failed to record settlement"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen
      onClose={onClose}
      title="Record Payment"
      className="modal"
      bodyClassName=""
      renderHeader={(titleId, title) => (
        <div className="modal-header">
          <h3 id={titleId}>{title}</h3>
          <button type="button" className="btn-close" onClick={onClose} aria-label="Close"><X size={18} strokeWidth={1.75} aria-hidden="true" /></button>
        </div>
      )}
    >
      <SuccessPop show={settled} label="Payment recorded" />

      {!settled && (
        <>
          <p className="modal-desc">
            Record a cash payment to settle debt between group members.
          </p>

          <form onSubmit={handleSubmit}>
            {/* Fix #2: Add Paid From selector */}
            <label className="modal-section-label" htmlFor="settleupmodal-paid-from">Paid From</label>
            <select
              id="settleupmodal-paid-from"
              className="modal-select"
              value={fromUserId}
              onChange={(e) => changePayer(e.target.value)}
            >
              <option value="">You (Me)</option>
              {groupMembers?.map((member) => (
                <option key={member._id} value={member._id}>
                  {member.username}
                </option>
              ))}
            </select>

            <label className="modal-section-label" htmlFor="settleupmodal-paid-to">Paid To</label>
            <select
              id="settleupmodal-paid-to"
              className="modal-select"
              value={toUserId}
              onChange={(e) => setToUserId(e.target.value)}
              required
            >
              {!fromUserId && <option value="">Select Recipient</option>}
              {recipients.map((member) => (
                <option key={member._id} value={member._id}>
                  {member.username}
                </option>
              ))}
            </select>

            <label className="modal-section-label" htmlFor="settleupmodal-amount">Amount</label>
            <div className="modal-amount-wrapper small">
              <span className="currency-symbol">{getCurrencySymbol(user?.currency)}</span>
              <input
                id="settleupmodal-amount"
                type="number"
                className="modal-input"
                placeholder="0.00"
                min="0.01"
                step="0.01"
                onKeyDown={(e) => ["-", "+", "e", "E"].includes(e.key) && e.preventDefault()}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
              />
            </div>

            <div className="modal-actions">
              <button type="button" className="modal-btn secondary" onClick={onClose}>
                Cancel
              </button>
              <PressableButton type="submit" className="modal-btn primary" disabled={loading}>
                {loading ? "Recording..." : "Record Payment"}
              </PressableButton>
            </div>
          </form>
        </>
      )}
    </Modal>
  );
}

export default SettleUpModal;