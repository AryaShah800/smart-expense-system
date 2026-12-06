import { useEffect, useState, type FormEvent } from "react";
import { useAuth } from "../../hooks/useAuth";
import api, { apiErrorMessage } from "../../api/axios";
import toast from "react-hot-toast";
import Modal from "../Modal";
import { getCurrencySymbol } from "../../utils/currencyFormatter";
import { useGroupCategories } from "../../hooks/queries";
import type { MemberSummary, SplitType } from "../../types/models";
import SegmentedTabs, { type SegmentedOption } from "../ui/SegmentedTabs";
import { PressableButton } from "../ui/Pressable";
import SplitMemberRow from "./SplitMemberRow";

interface AddExpenseModalProps {
  groupId: string;
  groupMembers: MemberSummary[];
  onClose: () => void;
  onAdded: () => void;
}

/** A member's share as typed into the form (a percentage or an amount). */
interface SplitInput {
  userId: string;
  value: string;
}

interface ExpensePayload {
  description: string;
  amount: number;
  categoryId: string;
  splitType: SplitType;
  paidBy?: string;
  involvedUsers?: string[];
  splits?: Array<{ userId: string; shareAmount: number }>;
}

function AddExpenseModal({ groupId, groupMembers, onClose, onAdded }: AddExpenseModalProps) {
  const { user: currentUser } = useAuth();

  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const categories = useGroupCategories(groupId).data ?? [];
  const [loading, setLoading] = useState(false);
  const [splitType, setSplitType] = useState<SplitType>("equal");
  const [paidBy, setPaidBy] = useState(""); // Fix #1: Add paidBy state


  // create deduped member list for dropdown
  const uniqueMembers = (groupMembers || []).filter((member, index, self) =>
    index === self.findIndex(m => m._id === member._id)
  );

  const [involvedUsers, setInvolvedUsers] = useState<string[]>([]);
  const [customSplits, setCustomSplits] = useState<SplitInput[]>([]);


  useEffect(() => {
    if (groupMembers?.length) {
      setInvolvedUsers(groupMembers.map(m => m._id));
      setCustomSplits(groupMembers.map((member) => ({ userId: member._id, value: "" })));
    }
  }, [groupMembers]);

  const toggleInvolvedUser = (userId: string) => {
    setInvolvedUsers(prev => prev.includes(userId) ? prev.filter(id => id !== userId) : [...prev, userId]);
  };

  const handleCustomSplitChange = (userId: string, value: string) => {
    // Prevent negative numbers
    if (value && Number(value) < 0) return;
    setCustomSplits((prev) => prev.map((s) => (s.userId === userId ? { ...s, value } : s)));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const numAmount = Number(amount);
    if (!amount || isNaN(numAmount) || numAmount <= 0) {
      toast.error("Please enter a valid amount greater than 0");
      return;
    }
    if (numAmount > 1000000000) {
      toast.error(`Amount cannot exceed ${getCurrencySymbol(currentUser?.currency)}1,000,000,000`);
      return;
    }

    try {
      setLoading(true);
      const payload: ExpensePayload = {
        description: (description || "Expense").trim().slice(0, 100),
        amount: numAmount,
        categoryId,
        splitType,
        paidBy: paidBy || undefined // Fix #1: Include paidBy in payload
      };

      if (splitType === "equal") {
        payload.involvedUsers = involvedUsers;
        if (involvedUsers.length === 0) {
          toast.error("Select at least one person to split with");
          setLoading(false);
          return;
        }
      } else if (splitType === "percentage") {
        for (const split of customSplits) {
          const val = Number(split.value) || 0;
          if (val < 0) {
            toast.error("Percentage cannot be negative");
            setLoading(false);
            return;
          }
        }
        const totalPercent = customSplits.reduce((sum, s) => sum + (Number(s.value) || 0), 0);
        if (Math.abs(totalPercent - 100) > 0.05) {
          toast.error(`Total percentage must equal 100% (currently ${totalPercent}%)`);
          setLoading(false);
          return;
        }
        payload.splits = customSplits.map(split => ({ userId: split.userId, shareAmount: Number(split.value) || 0 }));
      } else {
        // exact
        for (const split of customSplits) {
          const val = Number(split.value) || 0;
          if (val < 0) {
            toast.error("Split amount cannot be negative");
            setLoading(false);
            return;
          }
        }
        const totalExact = customSplits.reduce((sum, s) => sum + (Number(s.value) || 0), 0);
        if (Math.abs(totalExact - numAmount) > 0.05) {
          toast.error(`Exact amounts must sum up to ${numAmount} (currently ${totalExact.toFixed(2)})`);
          setLoading(false);
          return;
        }
        payload.splits = customSplits.map(split => ({ userId: split.userId, shareAmount: Number(split.value) || 0 }));
      }

      await api.post(`/groups/${groupId}/expenses`, payload);
      toast.success("Expense added successfully!");
      onAdded();
      onClose();
    } catch (err) {
      toast.error(apiErrorMessage(err, "Failed to add expense"));
    } finally {
      setLoading(false);
    }
  };

  const currencySymbol = getCurrencySymbol(currentUser?.currency);
  const splitOptions: SegmentedOption<SplitType>[] = [
    { value: "equal", label: "Equally" },
    { value: "exact", label: `${currencySymbol} Exact` },
    { value: "percentage", label: "% Percent" },
  ];

  return (
    <Modal
      isOpen
      onClose={onClose}
      title="Add Expense"
      className="modal modal-lg modal-content"
      bodyClassName=""
      renderHeader={(titleId, title) => (
        <>
          <button type="button" className="modal-close-btn" onClick={onClose} aria-label="Close">&times;</button>
          <div className="modal-header centered">
            <h3 id={titleId}>{title}</h3>
          </div>
        </>
      )}
    >
      <form onSubmit={handleSubmit} className="expense-form">

        {/* 1. CENTERED AMOUNT INPUT */}
        <div className="amount-section">
          <label className="input-label-center" htmlFor="addexpensemodal-total-amount">Total Amount</label>
            <div className="amount-display-wrapper">
            <span className="currency-symbol-big">{currencySymbol}</span>
            <input
              id="addexpensemodal-total-amount"
              type="number"
              className="amount-input-big num"
              placeholder="0"
              value={amount}
              min="0.01"
              step="0.01"
              onKeyDown={(e) => ["-", "+", "e", "E"].includes(e.key) && e.preventDefault()}
              onChange={(e) => setAmount(e.target.value)}
              onWheel={(e) => e.currentTarget.blur()}
              required
            />
          </div>
        </div>

        {/* 2. DESCRIPTION & CATEGORY & PAIDBY */}
        <div className="form-row">
          <div className="form-group flex-grow">
            <label htmlFor="addexpensemodal-description">Description</label>
            <input
              id="addexpensemodal-description"
              type="text"
              className="modal-input"
              placeholder="What is this for?"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="addexpensemodal-category">Category</label>
            <select
              id="addexpensemodal-category"
              className="modal-select"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
            >
              <option value="">General</option>
              {categories.map(cat => (
                <option key={cat._id} value={cat._id}>{cat.icon} {cat.name}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Fix #1: Add Paid By selector */}
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="addexpensemodal-paid-by">Paid By</label>
            <select
              id="addexpensemodal-paid-by"
              className="modal-select"
              value={paidBy}
              onChange={(e) => setPaidBy(e.target.value)}
            >
              <option value="">Select payer</option>
              {uniqueMembers.map(member => (
                <option key={member._id} value={member._id}>
                  {member._id === currentUser?._id ? "You" : member.username}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* 3. SPLIT TYPE TABS */}
        <div className="split-type-section">
          <span className="modal-section-label">Split Method</span>
          <SegmentedTabs
            options={splitOptions}
            value={splitType}
            onChange={setSplitType}
            layoutId="add-expense-split-pill"
            ariaLabel="Split method"
            className="split-method-tabs"
          />
        </div>

        {/* 4. MEMBER SELECTION LIST */}
        <div className="members-section">
          <span className="modal-section-label">Split With</span>
          <div className="members-list-scroll">
            <div className="split-member-list">
              {groupMembers?.map((member) => (
                <SplitMemberRow
                  key={member._id}
                  member={member}
                  splitType={splitType}
                  selected={involvedUsers.includes(member._id)}
                  onToggle={() => toggleInvolvedUser(member._id)}
                  value={customSplits.find((s) => s.userId === member._id)?.value || ""}
                  onValueChange={(value) => handleCustomSplitChange(member._id, value)}
                  currencySymbol={currencySymbol}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <PressableButton type="submit" className="primary-submit-btn" disabled={loading}>
            {loading ? "Adding Expense..." : "Add Expense"}
          </PressableButton>
        </div>

      </form>
    </Modal>
  );
}

export default AddExpenseModal;