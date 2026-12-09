
import { useEffect, useMemo, useState } from "react";
import {
  Wallet,
  PiggyBank,
  TrendingUp,
  TrendingDown,
  Plus,
  Pencil,
  Trash2,
  CalendarDays,
  IndianRupee,
  ArrowLeft,
  X,
  CircleAlert,
} from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../api/axios";
import "./Budget.css";

const getCurrentMonth = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
};

const formatMoney = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(amount) || 0);

const formatMonth = (month) => {
  if (!month) return "";
  const [year, number] = month.split("-");
  return new Date(Number(year), Number(number) - 1).toLocaleDateString(
    "en-IN",
    { month: "long", year: "numeric" }
  );
};

const extractList = (response, key) => {
  const data = response.data;

  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.[key])) return data[key];
  if (Array.isArray(data?.data)) return data.data;

  return [];
};

const Budget = () => {
  const [budgets, setBudgets] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonth());

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [showModal, setShowModal] = useState(false);
  const [editingBudget, setEditingBudget] = useState(null);

  const [form, setForm] = useState({
    month: getCurrentMonth(),
    amount: "",
  });

  const loadData = async () => {
    setLoading(true);

    try {
      const [budgetResponse, expenseResponse] = await Promise.all([
        api.get("/budgets"),
        api.get("/expenses", {
          params: {
            from: `${selectedMonth}-01`,
            to: `${selectedMonth}-${new Date(
              Number(selectedMonth.split("-")[0]),
              Number(selectedMonth.split("-")[1]),
              0
            ).getDate()}`,
          },
        }),
      ]);

      setBudgets(extractList(budgetResponse, "budgets"));
      setExpenses(extractList(expenseResponse, "expenses"));
    } catch (error) {
      console.error("Budget page error:", error);
      toast.error("Unable to load budget information.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [selectedMonth]);

  const currentBudget = useMemo(
    () => budgets.find((item) => item.month === selectedMonth),
    [budgets, selectedMonth]
  );

  const totalExpenses = useMemo(
    () =>
      expenses.reduce(
        (total, expense) => total + Number(expense.amount || 0),
        0
      ),
    [expenses]
  );

  const budgetAmount = Number(currentBudget?.amount || 0);
  const remaining = budgetAmount - totalExpenses;

  const percentage =
    budgetAmount > 0
      ? Math.min((totalExpenses / budgetAmount) * 100, 100)
      : 0;

  const overBudget = budgetAmount > 0 && totalExpenses > budgetAmount;

  const openAddModal = () => {
    setEditingBudget(null);
    setForm({
      month: selectedMonth,
      amount: "",
    });
    setShowModal(true);
  };

  const openEditModal = (budget) => {
    setEditingBudget(budget);
    setForm({
      month: budget.month,
      amount: budget.amount,
    });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingBudget(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.month || !form.amount || Number(form.amount) <= 0) {
      toast.error("Please enter a valid month and budget amount.");
      return;
    }

    setSaving(true);

    try {
      const payload = {
        month: form.month,
        amount: Number(form.amount),
      };

      if (editingBudget) {
        await api.put(`/budgets/${editingBudget.id}`, payload);
        toast.success("Budget updated successfully.");
      } else {
        await api.post("/budgets", payload);
        toast.success("Monthly budget added successfully.");
      }

      closeModal();
      setSelectedMonth(form.month);

      // Refresh after saving, including when the selected month is unchanged.
      const [budgetResponse, expenseResponse] = await Promise.all([
        api.get("/budgets"),
        api.get("/expenses", {
          params: {
            from: `${form.month}-01`,
            to: `${form.month}-${new Date(
              Number(form.month.split("-")[0]),
              Number(form.month.split("-")[1]),
              0
            ).getDate()}`,
          },
        }),
      ]);

      setBudgets(extractList(budgetResponse, "budgets"));
      setExpenses(extractList(expenseResponse, "expenses"));
    } catch (error) {
      const errors = error.response?.data?.errors;

      if (errors) {
        Object.values(errors).flat().forEach((message) => toast.error(message));
      } else {
        toast.error(
          error.response?.data?.message || "Unable to save budget."
        );
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (budget) => {
    const confirmed = window.confirm(
      `Delete the budget for ${formatMonth(budget.month)}?`
    );

    if (!confirmed) return;

    try {
      await api.delete(`/budgets/${budget.id}`);
      toast.success("Budget deleted successfully.");
      loadData();
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to delete budget."
      );
    }
  };

  return (
    <div className="budget-page">
      <div className="budget-header">

        <div>
          <Link to="/dashboard" className="expenses-back">
            <ArrowLeft size={19} />
          </Link>
          <span className="budget-eyebrow">FINANCIAL PLANNING</span>
          <h1>Monthly Budget</h1>
          <p>Plan your spending and keep your finances under control.</p>
        </div>

        <div className="budget-header-actions">
          <div className="budget-month-picker">
            <CalendarDays size={18} />
            <input
              type="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
            />
          </div>

          <button className="budget-add-btn" onClick={openAddModal}>
            <Plus size={18} />
            Add Budget
          </button>
        </div>
      </div>

      {loading ? (
        <div className="budget-loading">Loading budget information...</div>
      ) : (
        <>
          <div className="budget-summary-grid">
            <div className="budget-summary-card">
              <Link to="/dashboard" className="expenses-back">
            <ArrowLeft size={19} />
          </Link>

              <div className="budget-summary-icon green">
                <Wallet size={22} />
              </div>
              <span>Monthly Budget</span>
              <h2>{formatMoney(budgetAmount)}</h2>
              <small>{formatMonth(selectedMonth)}</small>
            </div>

            <div className="budget-summary-card">
              <div className="budget-summary-icon red">
                <TrendingDown size={22} />
              </div>
              <span>Total Spent</span>
              <h2>{formatMoney(totalExpenses)}</h2>
              <small>Expenses this month</small>
            </div>

            <div className="budget-summary-card">
              <div className="budget-summary-icon blue">
                <PiggyBank size={22} />
              </div>
              <span>Remaining Budget</span>
              <h2 className={remaining < 0 ? "negative-amount" : ""}>
                {formatMoney(remaining)}
              </h2>
              <small>
                {budgetAmount > 0
                  ? remaining < 0
                    ? "Amount exceeded"
                    : "Available to spend"
                  : "Set a budget to track"}
              </small>
            </div>

            <div className="budget-summary-card">
              <div className="budget-summary-icon purple">
                <TrendingUp size={22} />
              </div>
              <span>Budget Used</span>
              <h2>{budgetAmount > 0 ? `${percentage.toFixed(1)}%` : "0%"}</h2>
              <small>Monthly usage</small>
            </div>
          </div>

          <div className="budget-content-grid">
            <section className="budget-progress-card">
              <div className="budget-section-heading">
                <div>
                  <h3>Budget Overview</h3>
                  <p>{formatMonth(selectedMonth)}</p>
                </div>
                <PiggyBank size={23} />
              </div>

              {budgetAmount > 0 ? (
                <>
                  <div className="budget-progress-values">
                    <div>
                      <span>Total spent</span>
                      <strong>{formatMoney(totalExpenses)}</strong>
                    </div>
                    <div className="text-right">
                      <span>Budget limit</span>
                      <strong>{formatMoney(budgetAmount)}</strong>
                    </div>
                  </div>

                  <div className="budget-progress-track">
                    <div
                      className={`budget-progress-fill ${
                        overBudget ? "over-budget" : ""
                      }`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>

                  <div className="budget-progress-footer">
                    <span>{percentage.toFixed(1)}% used</span>
                    <span>
                      {overBudget
                        ? `${formatMoney(Math.abs(remaining))} over budget`
                        : `${formatMoney(remaining)} remaining`}
                    </span>
                  </div>

                  {overBudget && (
                    <div className="budget-warning">
                      <CircleAlert size={18} />
                      You have exceeded your monthly budget.
                    </div>
                  )}

                  <button
                    className="budget-edit-btn"
                    onClick={() => openEditModal(currentBudget)}
                  >
                    <Pencil size={16} />
                    Edit Monthly Budget
                  </button>
                </>
              ) : (
                <div className="budget-empty">
                  <div className="budget-empty-icon">
                    <PiggyBank size={32} />
                  </div>
                  <h3>No budget set</h3>
                  <p>
                    You haven't created a budget for {formatMonth(selectedMonth)}.
                    Set a spending limit to track your expenses.
                  </p>
                  <button onClick={openAddModal}>
                    <Plus size={17} />
                    Set Monthly Budget
                  </button>
                </div>
              )}
            </section>

            <section className="budget-spending-card">
              <div className="budget-section-heading">
                <div>
                  <h3>Monthly Spending</h3>
                  <p>Your expense summary</p>
                </div>
                <IndianRupee size={22} />
              </div>

              <div className="budget-spending-total">
                {formatMoney(totalExpenses)}
              </div>
              <p className="budget-spending-caption">
                Total expenses in {formatMonth(selectedMonth)}
              </p>

              <div className="budget-spending-details">
                <div>
                  <span>Budget amount</span>
                  <strong>{formatMoney(budgetAmount)}</strong>
                </div>
                <div>
                  <span>Number of transactions</span>
                  <strong>{expenses.length}</strong>
                </div>
                <div>
                  <span>Average expense</span>
                  <strong>
                    {formatMoney(
                      expenses.length ? totalExpenses / expenses.length : 0
                    )}
                  </strong>
                </div>
              </div>
            </section>
          </div>

          <section className="budget-history-section">
            <div className="budget-section-heading">
              <div>
                <h3>All Monthly Budgets</h3>
                <p>Manage your monthly spending limits.</p>
              </div>
              <span className="budget-count">{budgets.length} budgets</span>
            </div>

            {budgets.length === 0 ? (
              <div className="budget-history-empty">
                No budgets added yet. Start by creating your first monthly budget.
              </div>
            ) : (
              <div className="budget-table-wrapper">
                <table className="budget-table">
                  <thead>
                    <tr>
                      <th>Month</th>
                      <th>Budget Amount</th>
                      <th>Spent</th>
                      <th>Remaining</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...budgets]
                      .sort((a, b) => b.month.localeCompare(a.month))
                      .map((budget) => {
                        const isSelected = budget.month === selectedMonth;

                        return (
                          <tr key={budget.id}>
                            <td>
                              <div className="budget-month-cell">
                                <CalendarDays size={17} />
                                <strong>{formatMonth(budget.month)}</strong>
                                {isSelected && (
                                  <span className="current-month-tag">
                                    Selected
                                  </span>
                                )}
                              </div>
                            </td>
                            <td>{formatMoney(budget.amount)}</td>
                            <td>
                              {isSelected ? formatMoney(totalExpenses) : "—"}
                            </td>
                            <td>
                              {isSelected
                                ? formatMoney(Number(budget.amount) - totalExpenses)
                                : "—"}
                            </td>
                            <td>
                              <div className="budget-actions">
                                <button
                                  title="Edit budget"
                                  onClick={() => openEditModal(budget)}
                                >
                                  <Pencil size={16} />
                                </button>
                                <button
                                  className="delete"
                                  title="Delete budget"
                                  onClick={() => handleDelete(budget)}
                                >
                                  <Trash2 size={16} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}

      {showModal && (
        <div className="budget-modal-overlay" onClick={closeModal}>
          <div
            className="budget-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="budget-modal-header">
              <div>
                <h3>{editingBudget ? "Edit Budget" : "Add Monthly Budget"}</h3>
                <p>Set your monthly spending limit.</p>
              </div>
              <button onClick={closeModal} className="budget-modal-close">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <label htmlFor="budget-month">Select Month</label>
              <input
                id="budget-month"
                type="month"
                value={form.month}
                onChange={(e) =>
                  setForm({ ...form, month: e.target.value })
                }
                required
              />

              <label htmlFor="budget-amount">Budget Amount (₹)</label>
              <input
                id="budget-amount"
                type="number"
                min="0.01"
                step="0.01"
                placeholder="Enter your monthly budget"
                value={form.amount}
                onChange={(e) =>
                  setForm({ ...form, amount: e.target.value })
                }
                required
              />

              <div className="budget-modal-actions">
                <button
                  type="button"
                  className="budget-cancel-btn"
                  onClick={closeModal}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="budget-save-btn"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingBudget
                    ? "Update Budget"
                    : "Save Budget"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Budget;
