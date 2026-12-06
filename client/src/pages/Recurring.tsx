import { useState, type FormEvent } from "react";
import { AnimatePresence } from "motion/react";
import api, { apiErrorMessage } from "../api/axios";
import type { RecurringTransaction, TransactionType } from "../types/models";
import { useCategories, useInvalidateMoneyData, useRecurring } from "../hooks/queries";
import { loadErrorText, toLoadError } from "../store/loadError";
import { useAuth } from "../hooks/useAuth";
import Modal from "../components/Modal";
import toast from "react-hot-toast";
import DataErrorState from "../components/DataErrorState";
import RecurringSummary from "../components/recurring/RecurringSummary";
import RecurringCard from "../components/recurring/RecurringCard";
import RecurringForm, { type RecurringFormState } from "../components/recurring/RecurringForm";
import SegmentedTabs from "../components/ui/SegmentedTabs";
import { PressableButton } from "../components/ui/Pressable";
import "../styles/recurring.css";
import { Repeat, X } from "lucide-react";
import { todayLocal } from "../utils/localDate";

export default function Recurring() {
  const { user } = useAuth();

  const recurringQuery = useRecurring();
  const categoriesQuery = useCategories();
  const invalidateMoneyData = useInvalidateMoneyData();
  const recurringList = recurringQuery.data?.recurring ?? [];
  const summary = recurringQuery.data?.summary ?? {
    activeCount: 0,
    monthlyRecurringExpense: 0,
    monthlyRecurringIncome: 0,
    netRecurring: 0,
  };
  const categories = categoriesQuery.data ?? [];
  const loading = recurringQuery.isPending || categoriesQuery.isPending;
  const queryError = recurringQuery.error ?? categoriesQuery.error;
  const error = queryError
    ? loadErrorText(
        toLoadError(queryError, "Failed to load recurring transactions."),
        "The server appears offline. Could not load recurring transactions."
      )
    : "";
  const [filterType, setFilterType] = useState<"all" | TransactionType>("all");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [syncing, setSyncing] = useState(false);

  // Form state
  const [form, setForm] = useState<RecurringFormState>({
    description: "",
    amount: "",
    type: "expense",
    categoryId: "",
    frequency: "monthly",
    startDate: todayLocal(),
    createInitialTransaction: true,
  });
  const [submitting, setSubmitting] = useState(false);

  /* ===== FETCH RECURRING DATA ===== */
  // Recurring changes can create transactions and move budgets, so refresh all money data.
  const fetchData = () => {
    invalidateMoneyData();
    categoriesQuery.refetch();
  };

  /* ===== PROCESS / SYNC DUE RECURRING ===== */
  const handleProcessDue = async () => {
    try {
      setSyncing(true);
      const res = await api.post<{ processedCount: number }>("/recurring/process");
      toast.success(
        res.data.processedCount > 0
          ? `Processed ${res.data.processedCount} due recurring transactions!`
          : "All recurring transactions are up to date."
      );
      fetchData();
    } catch (err) {
      toast.error(apiErrorMessage(err, "Failed to process recurring transactions"));
    } finally {
      setSyncing(false);
    }
  };

  /* ===== TOGGLE STATUS (ACTIVE / PAUSED) ===== */
  const handleToggleStatus = async (item: RecurringTransaction) => {
    const newStatus = item.status === "active" ? "paused" : "active";
    try {
      await api.put(`/recurring/${item._id}`, { status: newStatus });
      toast.success(`Schedule ${newStatus === "active" ? "resumed" : "paused"}`);
      fetchData();
    } catch {
      toast.error("Failed to update status");
    }
  };

  /* ===== DELETE RECURRING ===== */
  const handleDelete = async (id: string) => {
    if (!window.confirm("Remove this recurring schedule? Existing past transactions won't be deleted.")) {
      return;
    }
    try {
      await api.delete(`/recurring/${id}`);
      toast.success("Recurring schedule removed");
      fetchData();
    } catch {
      toast.error("Failed to remove recurring schedule");
    }
  };

  /* ===== SUBMIT NEW RECURRING ===== */
  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const numAmount = Number(form.amount);

    if (!form.description.trim()) {
      toast.error("Please enter a description (e.g. Netflix, Rent)");
      return;
    }
    if (!numAmount || isNaN(numAmount) || numAmount <= 0) {
      toast.error("Amount must be greater than 0");
      return;
    }
    if (!form.categoryId) {
      toast.error("Please select a category");
      return;
    }

    try {
      setSubmitting(true);
      await api.post("/recurring", {
        description: form.description.trim(),
        amount: numAmount,
        type: form.type,
        categoryId: form.categoryId,
        frequency: form.frequency,
        startDate: form.startDate,
        createInitialTransaction: form.createInitialTransaction,
      });

      toast.success("Recurring schedule added successfully!");
      setIsModalOpen(false);
      setForm({
        description: "",
        amount: "",
        type: "expense",
        categoryId: "",
        frequency: "monthly",
        startDate: todayLocal(),
        createInitialTransaction: true,
      });
      fetchData();
    } catch (err) {
      toast.error(apiErrorMessage(err, "Failed to create recurring schedule"));
    } finally {
      setSubmitting(false);
    }
  };

  const filteredItems = recurringList.filter((r) => {
    if (filterType === "all") return true;
    return r.type === filterType;
  });

  const availableCategories = categories.filter((c) => c.type === form.type);
  const expenseCount = recurringList.filter((r) => r.type === "expense").length;
  const filterOptions = [
    { value: "all" as const, label: `All (${recurringList.length})` },
    { value: "expense" as const, label: `Bills & Subs (${expenseCount})` },
    { value: "income" as const, label: `Income (${recurringList.length - expenseCount})` },
  ];

  if (loading) return <p className="recurring-loading">Loading recurring commitments...</p>;
  if (error) {
    return (
      <DataErrorState
        title="Recurring Schedules Unavailable"
        message={error}
        onRetry={fetchData}
      />
    );
  }

  return (
    <div className="recurring-page">
      {/* HEADER */}
      <div className="recurring-header">
        <div>
          <h2>Recurring transactions</h2>
          <p className="recurring-subtitle">
            Manage your automated bills, subscriptions, salary, and commitments
          </p>
        </div>

        <div className="recurring-header-actions">
          <PressableButton
            className="btn-recurring-sync"
            onClick={handleProcessDue}
            disabled={syncing}
            title="Scan & execute due recurring items"
          >
            {syncing ? "Checking..." : "Sync due"}
          </PressableButton>
          <PressableButton className="btn-new-recurring" onClick={() => setIsModalOpen(true)}>
            + Add Schedule
          </PressableButton>
        </div>
      </div>

      <RecurringSummary
        monthlyExpense={summary.monthlyRecurringExpense}
        monthlyIncome={summary.monthlyRecurringIncome}
        activeCount={summary.activeCount}
        pausedCount={recurringList.length - summary.activeCount}
        currency={user?.currency}
      />

      {/* FILTER TABS: one pill glides and takes the type's tint */}
      <SegmentedTabs
        ariaLabel="Filter schedules"
        layoutId="recurring-filter-pill"
        value={filterType}
        onChange={setFilterType}
        options={filterOptions}
        className={`recurring-filter-tabs is-${filterType}`}
        tabClassName="rec-tab"
      />

      {/* RECURRING LIST */}
      {filteredItems.length === 0 ? (
        <div className="recurring-empty">
          <div className="empty-icon"><Repeat size={32} strokeWidth={1.5} aria-hidden="true" /></div>
          <h3>No recurring items found</h3>
          <p>
            Track your subscriptions (Netflix, Spotify, Gym) and recurring bills (Rent, Utilities, SIP)
            so you never miss a payment.
          </p>
          <PressableButton className="btn-new-recurring" onClick={() => setIsModalOpen(true)}>
            + Create Your First Schedule
          </PressableButton>
        </div>
      ) : (
        <div className="recurring-list-grid">
          {/* popLayout: leaving cards are taken out of flow at once, so the rest glide over */}
          <AnimatePresence mode="popLayout">
            {filteredItems.map((item, index) => (
              <RecurringCard
                key={item._id}
                item={item}
                index={index}
                currency={user?.currency}
                onToggleStatus={handleToggleStatus}
                onDelete={handleDelete}
              />
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* CREATE MODAL */}
      {/* AnimatePresence keeps the modal mounted while it animates out */}
      <AnimatePresence>
        {isModalOpen && (
          <Modal
            key="Modal"
            isOpen
            onClose={() => setIsModalOpen(false)}
            title="Create Recurring Schedule"
            className="modal recurring-modal"
            bodyClassName=""
            renderHeader={(titleId, title) => (
              <div className="modal-header">
                <h3 id={titleId}>{title}</h3>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setIsModalOpen(false)}
                  aria-label="Close"
                >
                  <X size={14} strokeWidth={1.75} aria-hidden="true" />
                </button>
              </div>
            )}
          >
            <RecurringForm
              form={form}
              onChange={setForm}
              categories={availableCategories}
              submitting={submitting}
              onSubmit={handleSubmit}
              onCancel={() => setIsModalOpen(false)}
            />
          </Modal>
        )}
      </AnimatePresence>
    </div>
  );
}
