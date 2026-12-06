import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import api, { apiErrorMessage } from "../api/axios";
import { queryKeys } from "../api/queryClient";
import { useCategories, useInvalidateMoneyData } from "../hooks/queries";
import type { Category, Frequency, TransactionType } from "../types/models";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useAuth } from "../hooks/useAuth";
import AmountField from "../components/transaction/AmountField";
import RepeatToggle from "../components/transaction/RepeatToggle";
import NewCategoryModal from "../components/transaction/NewCategoryModal";
import SegmentedTabs from "../components/ui/SegmentedTabs";
import SuccessPop from "../components/ui/SuccessPop";
import { PressableButton } from "../components/ui/Pressable";
import { getCurrencySymbol } from "../utils/currencyFormatter";
import "../styles/addTransaction.css";
import "../styles/responsive.css";
import { TrendingDown, TrendingUp } from "lucide-react";
import { todayLocal } from "../utils/localDate";

const TYPE_OPTIONS = [
  {
    value: "expense" as const,
    label: "Expense",
    activeClassName: "expense",
    icon: <TrendingDown size={16} strokeWidth={1.75} aria-hidden="true" />,
  },
  {
    value: "income" as const,
    label: "Income",
    activeClassName: "income",
    icon: <TrendingUp size={16} strokeWidth={1.75} aria-hidden="true" />,
  },
];

/** How long the saved checkmark shows before moving on to the list. */
const SUCCESS_HOLD_MS = 900;
const SUCCESS_HOLD_REDUCED_MS = 450;

function AddTransaction() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [type, setType] = useState<TransactionType>(
    () => searchParams.get("type") === "income" ? "income" : "expense"
  );
  const [amount, setAmount] = useState("");
  const [selectedCategoryId, setCategoryId] = useState("");
  const categoriesQuery = useCategories();
  const queryClient = useQueryClient();
  const invalidateMoney = useInvalidateMoneyData();
  const categories = useMemo(
    () => (categoriesQuery.data ?? []).filter((c) => c.type === type),
    [categoriesQuery.data, type]
  );
  // Fall back to the first category of this type until the user picks one.
  const categoryId = categories.some((c) => c._id === selectedCategoryId)
    ? selectedCategoryId
    : (categories[0]?._id ?? "");
  const [description, setDescription] = useState("");
  // Pre-fill with today's local date for mobile convenience
  const [date, setDate] = useState(() => todayLocal());
  const [isRecurring, setIsRecurring] = useState(false);
  const [frequency, setFrequency] = useState<Frequency>("monthly");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  // Where to go once the success checkmark has had its moment; set after a successful save.
  const [savedTo, setSavedTo] = useState<string | null>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (!savedTo) return;
    const timer = setTimeout(() => navigate(savedTo), reduceMotion ? SUCCESS_HOLD_REDUCED_MS : SUCCESS_HOLD_MS);
    return () => clearTimeout(timer);
  }, [savedTo, navigate, reduceMotion]);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");

  const currencySymbol = getCurrencySymbol(user?.currency);


  const handleQuickAmount = (delta: number) => {
    const current = Number(amount) || 0;
    setAmount(String(current + delta));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    if (!amount || Number(amount) <= 0) {
      setError("Please enter a valid amount greater than 0");
      return;
    }
    if (!categoryId) {
      setError("Please select a category");
      return;
    }

    setLoading(true);

    try {
      await api.post("/transactions", {
        amount: Number(amount),
        type,
        date: date || todayLocal(),
        description: description.trim(),
        categoryId,
        isRecurring,
        frequency: isRecurring ? frequency : undefined,
      });
      await invalidateMoney();
      setSavedTo(isRecurring ? "/recurring" : "/expenses");
    } catch (err) {
      setError(apiErrorMessage(err, "Failed to add transaction"));
    } finally {
      setLoading(false);
    }
  };

  const handleCreateCategory = async () => {
    if (!newCategoryName.trim()) return;
    try {
      const res = await api.post<Category>("/categories", {
        name: newCategoryName.trim(),
        type,
        icon: "",
      });
      // Show the new category at once, then let the server list replace it.
      queryClient.setQueryData<Category[]>(queryKeys.categories, (prev) => [...(prev ?? []), res.data]);
      queryClient.invalidateQueries({ queryKey: queryKeys.categories });
      setCategoryId(res.data._id);
      setNewCategoryName("");
      setIsModalOpen(false);
    } catch (err) {
      alert(apiErrorMessage(err, "Failed to add category"));
    }
  };

  const busy = loading || savedTo !== null;
  const saveLabel = (idle: string) => (savedTo ? "Saved" : loading ? "Saving..." : idle);

  return (
    <div className="transaction-page">
      <div className="transaction-card">
        <div className="transaction-header-wrap hide-from-md">
          <span className="mobile-pill-tag">Quick Entry</span>
        </div>

        <h2 className="show-from-md-block">Add Transaction</h2>
        <p className="subtitle show-from-md-block">Track your income and expenses</p>

        {error && <p className="error-text">{error}</p>}

        {/* Type toggle: one pill glides and takes the type's colour */}
        <SegmentedTabs
          ariaLabel="Transaction type"
          layoutId="add-transaction-type-pill"
          value={type}
          onChange={setType}
          options={TYPE_OPTIONS}
          className={`type-toggle is-${type}`}
          tabClassName="toggle-btn"
        />

        <form id="add-transaction-form" onSubmit={handleSubmit}>
          <AmountField
            amount={amount}
            currencySymbol={currencySymbol}
            onChange={setAmount}
            onQuickAdd={handleQuickAmount}
          />

          {/* Category selection */}
          <div className="form-group">
            <div className="label-row">
              <label htmlFor="tx-category">Category</label>
              <button
                type="button"
                className="add-category-link"
                onClick={() => setIsModalOpen(true)}
              >
                + New Category
              </button>
            </div>
            <div className="category-row">
              <select
                id="tx-category"
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                required
                className="category-select"
              >
                <option value="" disabled>Select Category</option>
                {categories.map((cat) => (
                  <option key={cat._id} value={cat._id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Description */}
          <div className="form-group">
            <label htmlFor="tx-description">Description (Optional)</label>
            <input
              id="tx-description"
              type="text"
              placeholder="e.g. Dinner with friends, Uber, Groceries"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="text-input"
            />
          </div>

          {/* Date */}
          <div className="form-group">
            <label htmlFor="tx-date">Date</label>
            <input
              id="tx-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
              className="date-input"
            />
          </div>

          <RepeatToggle
            type={type}
            isRecurring={isRecurring}
            frequency={frequency}
            onRecurringChange={setIsRecurring}
            onFrequencyChange={setFrequency}
          />

          {/* Desktop Submit Button */}
          <div className="show-from-md-block">
            <PressableButton type="submit" disabled={busy} className="submit-btn">
              {saveLabel("Save Transaction")}
            </PressableButton>
          </div>
        </form>

        {/* Mobile Sticky Save Bar */}
        <div className="sticky-save-bar-mobile hide-from-md">
          <PressableButton
            type="submit"
            form="add-transaction-form"
            disabled={busy}
            className="submit-btn mobile-submit-cta"
          >
            {saveLabel(`Save ${type === "expense" ? "Expense" : "Income"}`)}
          </PressableButton>
        </div>

        <NewCategoryModal
          isOpen={isModalOpen}
          type={type}
          name={newCategoryName}
          onNameChange={setNewCategoryName}
          onClose={() => setIsModalOpen(false)}
          onCreate={handleCreateCategory}
        />

        {/* Saved: a spring checkmark over the card, then on to the list */}
        <div className="transaction-success-layer">
          <AnimatePresence>
            {savedTo && (
              <motion.div
                key="scrim"
                className="transaction-success-scrim"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              />
            )}
          </AnimatePresence>
          <SuccessPop show={savedTo !== null} label={`${type === "expense" ? "Expense" : "Income"} saved`} />
        </div>
      </div>
    </div>
  );
}

export default AddTransaction;
