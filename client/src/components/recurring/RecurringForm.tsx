import type { FormEvent } from "react";
import type { Category, Frequency, TransactionType } from "../../types/models";
import SegmentedTabs from "../ui/SegmentedTabs";
import { PressableButton } from "../ui/Pressable";

export interface RecurringFormState {
  description: string;
  amount: string;
  type: TransactionType;
  categoryId: string;
  frequency: Frequency;
  startDate: string;
  createInitialTransaction: boolean;
}

const TYPE_OPTIONS = [
  { value: "expense" as const, label: "Expense / Bill", activeClassName: "expense" },
  { value: "income" as const, label: "Income / Deposit", activeClassName: "income" },
];

interface RecurringFormProps {
  form: RecurringFormState;
  onChange: (form: RecurringFormState) => void;
  /** Categories of the form's current type. */
  categories: Category[];
  submitting: boolean;
  onSubmit: (e: FormEvent<HTMLFormElement>) => void;
  onCancel: () => void;
}

/** The "Create Recurring Schedule" form; all validation and saving stay in the page. */
export default function RecurringForm({ form, onChange, categories, submitting, onSubmit, onCancel }: RecurringFormProps) {
  const set = (patch: Partial<RecurringFormState>) => onChange({ ...form, ...patch });

  return (
    <form onSubmit={onSubmit} className="recurring-form">
      {/* TYPE SWITCH: changing type clears the category, which belongs to one type */}
      <SegmentedTabs
        ariaLabel="Schedule type"
        layoutId="recurring-form-type-pill"
        value={form.type}
        onChange={(type) => set({ type, categoryId: "" })}
        options={TYPE_OPTIONS}
        className={`rec-type-selector is-${form.type}`}
        tabClassName="type-btn"
      />

      <div className="form-group">
        <label htmlFor="recurring-description-name">Description / Name</label>
        <input
          id="recurring-description-name"
          type="text"
          className="modal-input"
          placeholder="e.g. Netflix, Apartment Rent, Gym"
          value={form.description}
          onChange={(e) => set({ description: e.target.value })}
          required
        />
      </div>

      <div className="form-row-2">
        <div className="form-group">
          <label htmlFor="recurring-amount">Amount</label>
          <input
            id="recurring-amount"
            type="number"
            className="modal-input"
            placeholder="0.00"
            min="0.01"
            step="0.01"
            value={form.amount}
            onKeyDown={(e) => ["-", "+", "e", "E"].includes(e.key) && e.preventDefault()}
            onChange={(e) => set({ amount: e.target.value })}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="recurring-frequency">Frequency</label>
          <select
            id="recurring-frequency"
            className="modal-select"
            value={form.frequency}
            onChange={(e) => set({ frequency: e.target.value as Frequency })}
          >
            <option value="monthly">Monthly</option>
            <option value="weekly">Weekly</option>
            <option value="daily">Daily</option>
            <option value="yearly">Yearly</option>
          </select>
        </div>
      </div>

      <div className="form-row-2">
        <div className="form-group">
          <label htmlFor="recurring-category">Category</label>
          <select
            id="recurring-category"
            className="modal-select"
            value={form.categoryId}
            onChange={(e) => set({ categoryId: e.target.value })}
            required
          >
            <option value="">Select Category</option>
            {categories.map((c) => (
              <option key={c._id} value={c._id}>{c.name}</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="recurring-start-date">Start Date</label>
          <input
            id="recurring-start-date"
            type="date"
            className="modal-input"
            value={form.startDate}
            onChange={(e) => set({ startDate: e.target.value })}
            required
          />
        </div>
      </div>

      <label className="checkbox-label">
        <input
          type="checkbox"
          checked={form.createInitialTransaction}
          onChange={(e) => set({ createInitialTransaction: e.target.checked })}
        />
        <span>Record first payment transaction immediately</span>
      </label>

      <div className="modal-actions">
        <button type="button" className="modal-btn secondary" onClick={onCancel}>
          Cancel
        </button>
        <PressableButton type="submit" className="modal-btn primary" disabled={submitting}>
          {submitting ? "Saving..." : "Start Schedule"}
        </PressableButton>
      </div>
    </form>
  );
}
