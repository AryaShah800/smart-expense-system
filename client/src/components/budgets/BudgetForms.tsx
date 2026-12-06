import type { FormEvent } from "react";
import { motion } from "motion/react";
import type { Category } from "../../types/models";
import { fadeUpItem } from "../../lib/motion";
import { PressableButton } from "../ui/Pressable";

interface FieldsProps {
  categories: Category[];
  selectedCategory: string;
  amount: string;
  currencySymbol: string;
  onCategoryChange: (id: string) => void;
  onAmountChange: (value: string) => void;
}

interface FieldsVariant {
  idPrefix: string;
  limitLabel: string;
  /** The modal's "Select Category" option cannot be chosen once a category is picked. */
  placeholderDisabled?: boolean;
  selectClassName?: string;
  inputClassName?: string;
  autoFocus?: boolean;
}

function BudgetFields(props: FieldsProps & FieldsVariant) {
  const { categories, selectedCategory, amount, currencySymbol, onCategoryChange, onAmountChange } = props;
  return (
    <>
      <div className="form-group">
        <label htmlFor={`${props.idPrefix}-category`}>Category</label>
        <select
          id={`${props.idPrefix}-category`}
          value={selectedCategory}
          onChange={(e) => onCategoryChange(e.target.value)}
          required
          className={props.selectClassName}
        >
          <option value="" disabled={props.placeholderDisabled}>Select Category</option>
          {categories.map((cat) => (
            <option key={cat._id} value={cat._id}>{cat.name}</option>
          ))}
        </select>
      </div>

      <div className="form-group">
        <label htmlFor={`${props.idPrefix}-limit`}>{props.limitLabel} ({currencySymbol})</label>
        <input
          id={`${props.idPrefix}-limit`}
          type="number"
          value={amount}
          onChange={(e) => onAmountChange(e.target.value)}
          placeholder="e.g. 5000"
          min="1"
          required
          className={props.inputClassName}
          autoFocus={props.autoFocus}
        />
      </div>
    </>
  );
}

interface FormProps extends FieldsProps {
  isSaving: boolean;
  onSubmit: (e: FormEvent<HTMLFormElement>) => void;
}

/** Desktop side card for setting a limit. */
export function BudgetFormCard({ isSaving, onSubmit, ...fields }: FormProps) {
  return (
    <motion.div className="budget-form-card show-from-md-block" variants={fadeUpItem}>
      <h3>Set New Budget</h3>
      <form onSubmit={onSubmit}>
        <BudgetFields {...fields} idPrefix="budget" limitLabel="Monthly Limit" />
        <PressableButton type="submit" disabled={isSaving} className="btn-save">
          {isSaving ? "Saving..." : "Save Limit"}
        </PressableButton>
      </form>
    </motion.div>
  );
}

/** Form inside the "Set Category Budget" dialog (mobile, and Edit / Set Limit on a row). */
export function BudgetModalForm({ isSaving, onSubmit, onCancel, ...fields }: FormProps & { onCancel: () => void }) {
  return (
    <form onSubmit={onSubmit} className="budget-modal-form">
      <BudgetFields
        {...fields}
        idPrefix="budget-modal"
        limitLabel="Monthly Budget Limit"
        placeholderDisabled
        selectClassName="category-select"
        inputClassName="text-input"
        autoFocus
      />
      <div className="modal-actions">
        <button type="button" onClick={onCancel} className="btn-modal-cancel">Cancel</button>
        <PressableButton type="submit" disabled={isSaving} className="btn-modal-confirm">
          {isSaving ? "Saving..." : "Save Budget"}
        </PressableButton>
      </div>
    </form>
  );
}
