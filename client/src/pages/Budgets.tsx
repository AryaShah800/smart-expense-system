import { budgetState } from "../utils/budgetState";
import { useMemo, useState, type FormEvent } from "react";
import { apiErrorMessage } from "../api/axios";
import { populated } from "../types/models";
import { useBudgets, useBudgetStatus, useCategories, useSetBudget } from "../hooks/queries";
import { loadErrorText, toLoadError } from "../store/loadError";
import "../styles/budgets.css";
import "../styles/responsive.css";
import { useAuth } from "../hooks/useAuth";
import { getCurrencySymbol } from "../utils/currencyFormatter";
import { motion } from "motion/react";
import Modal from "../components/Modal";
import DataErrorState from "../components/DataErrorState";
import BudgetRow from "../components/budgets/BudgetRow";
import { BudgetFormCard, BudgetModalForm } from "../components/budgets/BudgetForms";
import { PressableButton } from "../components/ui/Pressable";
import { fadeUpItem, staggerContainer } from "../lib/motion";

function Budgets() {
  const { user } = useAuth();
  const categoriesQuery = useCategories();
  const budgetsQuery = useBudgets();
  // Status is optional here: a failure shows the budgets without spending.
  const statusQuery = useBudgetStatus({ tolerateErrors: true });
  const setBudget = useSetBudget();

  const categories = useMemo(
    () => (categoriesQuery.data ?? []).filter((cat) => cat.type === "expense"),
    [categoriesQuery.data]
  );
  const budgets = budgetsQuery.data ?? [];
  const budgetStatus = statusQuery.data ?? [];
  const loading = categoriesQuery.isPending || budgetsQuery.isPending;
  const queryError = categoriesQuery.error ?? budgetsQuery.error;
  const error = queryError
    ? loadErrorText(
        toLoadError(queryError, "Failed to load budget data."),
        "Server is currently offline or unreachable. Please verify your connection."
      )
    : "";
  const fetchData = () => {
    categoriesQuery.refetch();
    budgetsQuery.refetch();
    statusQuery.refetch();
  };

  const [selectedCategory, setSelectedCategory] = useState("");
  const [amount, setAmount] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [isSaving, setIsSaving] = useState(false);


  const handleSetBudget = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedCategory) return;

    const numAmount = Number(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      alert("Please enter a valid monthly limit greater than 0");
      return;
    }

    setIsSaving(true);
    try {
      await setBudget.mutateAsync({ categoryId: selectedCategory, amount: numAmount });
      setAmount("");
      setSelectedCategory("");
      setShowModal(false);
    } catch (error) {
      alert(apiErrorMessage(error, "Failed to set budget"));
    } finally {
      setIsSaving(false);
    }
  };

  const getBudgetDetails = (catId: string) => {
    const status = budgetStatus.find((s) => populated(s.category)?._id === catId);
    const budgetDoc = budgets.find((b) => populated(b.categoryId)?._id === catId);
    const limit = budgetDoc ? budgetDoc.amount : 0;
    const spent = status ? status.spent : 0;
    const percent = limit > 0 ? Math.min(Math.round((spent / limit) * 100), 100) : 0;
    const isExceeded = limit > 0 && spent > limit;

    return { limit, spent, percent, isExceeded, state: budgetState(spent, limit) };
  };

  const currencySymbol = getCurrencySymbol(user?.currency);

  const openBudgetDialog = (categoryId: string, limit: number) => {
    setSelectedCategory(categoryId);
    setAmount(limit > 0 ? String(limit) : "");
    setShowModal(true);
  };
  const closeBudgetDialog = () => {
    setShowModal(false);
    setSelectedCategory("");
    setAmount("");
  };
  const fieldProps = {
    categories,
    selectedCategory,
    amount,
    currencySymbol,
    onCategoryChange: setSelectedCategory,
    onAmountChange: setAmount,
    isSaving,
    onSubmit: handleSetBudget,
  };

  if (loading) return <p className="loading-text">Loading budgets...</p>;
  if (error) {
    return (
      <DataErrorState
        title="Budgets Unavailable"
        message={error}
        onRetry={fetchData}
      />
    );
  }

  return (
    <div className="budgets-page">
      <div className="budgets-header-row">
        <div>
          <h2>Monthly Budgets</h2>
          <p className="budgets-subtitle">Set and track spending limits across categories</p>
        </div>
        <PressableButton className="btn-create-budget" onClick={() => setShowModal(true)}>
          + Set Limit
        </PressableButton>
      </div>

      <motion.div className="budgets-container" variants={staggerContainer} initial="hidden" animate="show">
        <BudgetFormCard {...fieldProps} />

        <motion.div className="budget-list-card" variants={fadeUpItem}>
          <div className="card-header-flex">
            <h3>Category Budgets</h3>
            <span className="budget-count">{categories.length} categories</span>
          </div>

          <motion.div className="budget-list" variants={staggerContainer}>
            {categories.map((cat) => (
              <BudgetRow
                key={cat._id}
                category={cat}
                details={getBudgetDetails(cat._id)}
                currency={user?.currency}
                onEdit={openBudgetDialog}
              />
            ))}
          </motion.div>
        </motion.div>
      </motion.div>

      {/* Set Budget Modal (Mobile & Fast Action) */}
      <Modal isOpen={showModal} onClose={closeBudgetDialog} title="Set Category Budget">
        <BudgetModalForm {...fieldProps} onCancel={() => setShowModal(false)} />
      </Modal>
    </div>
  );
}

export default Budgets;
