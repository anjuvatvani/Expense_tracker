import { useEffect, useMemo, useState } from "react";

import {
  Plus,
  Search,
  Receipt,
  Wallet,
  CalendarDays,
  Pencil,
  Trash2,
  X,
  ArrowLeft,
  Filter,
} from "lucide-react";

import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../api/axios";
import "./Expense.css";



const getLocalDate = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}


const initialForm = {
  category_id: "",
  amount: "",
  payment_method: "cash",
  expense_date: getLocalDate(),
  description: "",
};



const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value || 0));

function getList(data, keys = []) {
  if (Array.isArray(data)) return data;

  for (const key of keys) {
    if (Array.isArray(data?.[key])) return data[key];
  }

  if (Array.isArray(data?.data)) return data.data;

  return [];
}

function Expenses() {
  const [expenses, setExpenses] = useState([]);
  const [category, setCategories] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [formData, setFormData] = useState(initialForm);


  const [filters, setFilters] = useState({
    category_id: "",
    payment_method: "",
    from: "",
    to: "",
    search: "",
  });

  const fetchCategories = async () => {
    try {
      const response = await api.get("/categories");
      const list = getList(response.data, ["categories"]);
      setCategories(list.filter((item) => item.type === "expense"));
    } catch (error) {
      toast.error("unable to load Categories");
    }
  };

  const fetchExpenses = async () => {
    try {
      setLoading(true);

      const params = {};

      if (filters.category_id) {
        params.category_id = filters.category_id;
      }

      if (filters.payment_method) {
        params.payment_method = filters.payment_method;
      }

      if (filters.from) {
        params.from = filters.from;
      }

      if (filters.to) {
        params.to = filters.to;
      }

      const response = await api.get("/expenses", { params });

      setExpenses(getList(response.data, ["expenses"]));
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to load expenses."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    fetchExpenses();
  }, [filters.category_id, filters.payment_method, filters.from, filters.to]);

  const filteredExpenses = useMemo(() => {
    const search = filters.search.toLocaleLowerCase().trim();

    if (!search) return expenses;

    return expenses.filter((expense) => {
      const category = expense.category?.name || "";
      const description = expense.description || "";

      return (
        category.toLowerCase().includes(search) ||
        description.toLowerCase().includes(search) ||
        String(expense.amount).includes(search)
      );
    });
  }, [expenses, filters.search]);


  const totalExpense = filteredExpenses.reduce(
    (total, item) => total + Number(item.amount || 0),
    0
  );

  const openAddForm = () => {
    setEditingId(null);
    setFormData({
      ...initialForm,
      expense_date: getLocalDate(),
    });
    setShowForm(true);
  }

  const openEditForm = (expense) => {
    setEditingId(expense.id);

    setFormData({
      category_id: String(expense.category_id || ""),
      amount: expense.amount || "",
      payment_method: String(expense.payment_method || "cash")
        .trim()
        .toLowerCase(),
      expense_date: expense.expense_date?.slice(0, 10) || "",
      description: expense.description || "",
    });

    setShowForm(true);
  };

  const closeForm = () => {
    if (saving) return;
    setShowForm(false);
    setEditingId(null);
    setFormData(initialForm);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.category_id) {
      toast.error("Please select an expense category.");
      return;
    }

    if (!formData.amount || Number(formData.amount) <= 0) {
      toast.error("Please enter a valid amount.");
      return;
    }

    if (!formData.expense_date) {
      toast.error("Please select expense date.");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        category_id: Number(formData.category_id),
        amount: Number(formData.amount),
        payment_method: String(formData.payment_method)
          .trim()
          .toLowerCase(),
        expense_date: formData.expense_date,
        description: formData.description || null,
      };

      if (editingId !== null) {
        await api.put(`/expenses/${editingId}`, payload);
        toast.success("Expense updated successfully.");
      } else {
        await api.post("/expenses", payload);
        toast.success("Expense added successfully.");
      }

      setShowForm(false);
      setEditingId(null);
      setFormData({
        ...initialForm,
        expense_date: getLocalDate(),
      });

      await fetchExpenses();

    } catch (error) {
      console.error("Expense save error:", error.response?.data || error);

      const validationErrors = error.response?.data?.errors;

      if (validationErrors) {
        const firstError = Object.values(validationErrors)[0];
        toast.error(Array.isArray(firstError) ? firstError[0] : firstError);
      } else {
        toast.error(
          error.response?.data?.message || "Unable to save expense."
        );
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this expense?"
    );

    if (!confirmed) return;

    try {
      await api.delete(`/expenses/${id}`);
      toast.success("Expense deleted successfully.");
      await fetchExpenses();
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to delete expense."
      );
    }
  };

  const resetFilters = () => {
    setFilters({
      category_id: "",
      payment_method: "",
      from: "",
      to: "",
      search: "",
    });
  };

  return (
    <div className="expenses-page">
      <header className="expenses-header">
        <div className="expenses-header-left">
          <Link to="/dashboard" className="expenses-back">
            <ArrowLeft size={19} />
          </Link>

          <div>
            <p className="expenses-eyebrow">MONEY MANAGEMENT</p>
            <h1>Expenses</h1>
            <p className="expenses-subtitle">
              Track and manage your daily spending.
            </p>
          </div>
        </div>

        <button className="add-expense-btn desktop-add" onClick={openAddForm}>
          <Plus size={19} /> Add Expense
        </button>
      </header>

      <section className="expense-total-card">
        <div className="expense-total-icon">
          <Wallet size={23} />
        </div>
        <div>
          <p>Total expenses shown</p>
          <h2>{money(totalExpense)}</h2>
          <span>{filteredExpenses.length} transactions</span>
        </div>
      </section>

      <section className="expense-filters">
        <div className="expense-search">
          <Search size={18} />
          <input
            type="search"
            placeholder="Search category or description..."
            value={filters.search}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, search: e.target.value }))
            }
          />
        </div>

        <div className="filter-fields">
          <label>
            <span>Category</span>
            <select
              value={filters.category_id}
              onChange={(e) =>
                setFilters((prev) => ({
                  ...prev,
                  category_id: e.target.value,
                }))
              }
            >
              <option value="">All categories</option>
              {category.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </label>

          <label>
            <span>From date</span>
            <input
              type="date"
              value={filters.from}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, from: e.target.value }))
              }
            />
          </label>

          <label>
            <span>To date</span>
            <input
              type="date"
              value={filters.to}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, to: e.target.value }))
              }
            />
          </label>

          <button className="reset-filter-btn" onClick={resetFilters}>
            <Filter size={15} /> Reset
          </button>
        </div>
      </section>

      <section className="expenses-list-section">
        <div className="expenses-list-heading">
          <div>
            <h3>All transactions</h3>
            <p>Your expense history</p>
          </div>
          <span>{filteredExpenses.length} records</span>
        </div>

        {loading ? (
          <div className="expense-empty">Loading expenses...</div>
        ) : filteredExpenses.length === 0 ? (
          <div className="expense-empty">
            <div className="empty-receipt">
              <Receipt size={29} />
            </div>
            <h3>No expenses found</h3>
            <p>Add your first expense or change your filters.</p>
            <button className="add-expense-btn" onClick={openAddForm}>
              <Plus size={17} /> Add Expense
            </button>
          </div>
        ) : (
          <>
            <div className="expense-table-wrapper">
              <table className="expense-table">
                <thead>
                  <tr>
                    <th>Category</th>
                    <th>Description</th>
                    <th>Date</th>
                    <th>Payment</th>
                    <th>Amount</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredExpenses.map((expense) => (
                    <tr key={expense.id}>
                      <td>
                        <strong>{expense.category?.name || "Expense"}</strong>
                      </td>
                      <td>{expense.description || "—"}</td>
                      <td>{expense.expense_date}</td>
                      <td>
                        <span className="payment-badge">
                          {expense.payment_method}
                        </span>
                      </td>
                      <td className="expense-amount">
                        {money(expense.amount)}
                      </td>
                      <td>
                        <div className="expense-actions">
                          <button
                            onClick={() => openEditForm(expense)}
                            aria-label="Edit expense"
                          >
                            <Pencil size={16} />
                          </button>
                          <button
                            className="delete-action"
                            onClick={() => handleDelete(expense.id)}
                            aria-label="Delete expense"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="expense-mobile-list">
              {filteredExpenses.map((expense) => (
                <article className="expense-mobile-card" key={expense.id}>
                  <div className="expense-mobile-top">
                    <div className="expense-category-icon">
                      <Receipt size={19} />
                    </div>

                    <div className="expense-mobile-info">
                      <strong>{expense.category?.name || "Expense"}</strong>
                      <span>{expense.description || "No description"}</span>
                    </div>

                    <strong className="expense-mobile-amount">
                      {money(expense.amount)}
                    </strong>
                  </div>

                  <div className="expense-mobile-bottom">
                    <span>
                      <CalendarDays size={14} />
                      {expense.expense_date}
                    </span>
                    <span className="payment-badge">
                      {expense.payment_method}
                    </span>

                    <div className="expense-actions">
                      <button
                        onClick={() => openEditForm(expense)}
                        aria-label="Edit expense"
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        className="delete-action"
                        onClick={() => handleDelete(expense.id)}
                        aria-label="Delete expense"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </section>

      <button className="mobile-add-expense" onClick={openAddForm}>
        <Plus size={23} />
        <span>Add Expense</span>
      </button>

      {showForm && (
        <div className="expense-modal-overlay" onClick={closeForm}>
          <section
            className="expense-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="expense-modal-header">
              <div>
                <p>{editingId ? "UPDATE TRANSACTION" : "NEW TRANSACTION"}</p>
                <h2>{editingId ? "Edit Expense" : "Add Expense"}</h2>
              </div>

              <button
                className="modal-close-btn"
                onClick={closeForm}
                aria-label="Close form"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="expense-form-group">
                <label>Amount (₹) *</label>
                <input
                  type="number"
                  name="amount"
                  placeholder="Enter amount"
                  min="0.01"
                  step="0.01"
                  value={formData.amount}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="expense-form-group">
                <label>Category *</label>
                <select
                  name="category_id"
                  value={formData.category_id}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select category</option>
                  {category.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="expense-form-row">
                <div className="expense-form-group">
                  <label>Expense date *</label>
                  <input
                    type="date"
                    name="expense_date"
                    value={formData.expense_date}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="expense-form-group">
                  <label>Payment method *</label>
                  <select
                    name="payment_method"
                    value={formData.payment_method}
                    onChange={handleChange}
                    required
                  >
                    <option value="cash">Cash</option>
                    <option value="upi">UPI</option>
                    <option value="card">Card</option>
                  </select>
                </div>
              </div>

              <div className="expense-form-group">
                <label>Description</label>
                <textarea
                  name="description"
                  placeholder="Add a note (optional)"
                  rows="3"
                  value={formData.description}
                  onChange={handleChange}
                />
              </div>

              <div className="expense-form-actions">
                <button
                  type="button"
                  className="cancel-expense-btn"
                  onClick={closeForm}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="save-expense-btn"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Update Expense"
                      : "Save Expense"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}



export default Expenses;






