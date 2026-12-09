
import { useEffect, useState } from "react";
import {
  Plus, Search, Pencil, Trash2, X, ArrowLeft,
  TrendingUp, CalendarDays, LoaderCircle
} from "lucide-react";
import { toast } from "react-toastify";
import api from "../api/axios";
import "./Income.css";

const initialForm = {
  source: "",
  amount: "",
  income_date: new Date().toISOString().split("T")[0],
  notes: "",
};
import { Link  } from "react-router-dom";


const Income = () => {
  const [incomes, setIncomes] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const [form, setForm] = useState(initialForm);

  const fetchCategories = async () => {
    try {
      const response = await api.get("/categories", {
        params: { type: "income" },
      });

      setCategories(response.data.categories || []);
    } catch (error) {
      toast.error("Unable to load income categories.");
    }
  };

  const fetchIncomes = async () => {
    try {
      setLoading(true);

      const response = await api.get("/incomes", {
        params: {
          ...(from && { from }),
          ...(to && { to }),
        },
      });

      const data = response.data;
      setIncomes(
        Array.isArray(data) ? data : data.incomes || data.data || []
      );
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to load income records."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    fetchIncomes();
  }, [from, to]);

  const openAddModal = () => {
    setEditingId(null);
    setForm(initialForm);
    setShowModal(true);
  };

  const openEditModal = (income) => {
    setEditingId(income.id);

    setForm({
      source: income.source || "",
      amount: income.amount || "",
      income_date: income.income_date?.slice(0, 10) || "",
      notes: income.notes || "",
    });

    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.source.trim()) {
      toast.error("Please enter income source.");
      return;
    }

    if (!form.amount || Number(form.amount) <= 0) {
      toast.error("Please enter a valid amount.");
      return;
    }

    if (!form.income_date) {
      toast.error("Please select income date.");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        source: form.source.trim(),
        amount: Number(form.amount).toFixed(2),
        income_date: form.income_date,
        notes: form.notes.trim() || null,
      };

      if (editingId) {
        await api.put(`/incomes/${editingId}`, payload);
        toast.success("Income updated successfully.");
      } else {
        await api.post("/incomes", payload);
        toast.success("Income added successfully.");
      }

      setShowModal(false);
      setEditingId(null);
      setForm(initialForm);
      await fetchIncomes();
    } catch (error) {
      const errors = error.response?.data?.errors;
      const firstError = errors
        ? Object.values(errors)[0]?.[0]
        : null;

      toast.error(
        firstError ||
        error.response?.data?.message ||
        "Unable to save income."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (income) => {
    if (!window.confirm("Are you sure you want to delete this income?")) {
      return;
    }

    try {
      await api.delete(`/incomes/${income.id}`);
      toast.success("Income deleted successfully.");
      await fetchIncomes();
    } catch (error) {
      toast.error("Unable to delete income.");
    }
  };

  const filteredIncomes = incomes.filter((income) => {
    const term = search.toLowerCase();

    return (
      String(income.source || "").toLowerCase().includes(term) ||
      String(income.notes || "").toLowerCase().includes(term) ||
      String(income.amount || "").includes(term)
    );
  });

  const totalIncome = filteredIncomes.reduce(
    (total, income) => total + Number(income.amount || 0),
    0
  );

  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(amount);

  return (
    <div className="income-page">
      <div className="income-header">
          <Link to="/dashboard" className="expenses-back">
            <ArrowLeft size={19} />
          </Link>
        <div>
          <span className="income-eyebrow">MONEY MANAGEMENT</span>
          <h1>Income</h1>
          <p>Track your salary and other earnings.</p>
        </div>

        <button className="income-add-btn" onClick={openAddModal}>
          <Plus size={18} /> Add Income
        </button>
      </div>

      <div className="income-summary">
        <div className="income-summary-icon">
          <TrendingUp size={25} />
        </div>
        <div>
          <span>Total income in selected period</span>
          <h2>{formatCurrency(totalIncome)}</h2>
          <small>{filteredIncomes.length} transactions</small>
        </div>
      </div>

      <div className="income-toolbar">
        <div className="income-search">
          <Search size={18} />
          <input
            type="search"
            placeholder="Search income..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="income-date-filters">
          <label>
            <CalendarDays size={15} />
            <input
              type="date"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              aria-label="From date"
            />
          </label>

          <label>
            <CalendarDays size={15} />
            <input
              type="date"
              value={to}
              min={from || undefined}
              onChange={(e) => setTo(e.target.value)}
              aria-label="To date"
            />
          </label>

          <button
            className="income-clear-btn"
            onClick={() => {
              setFrom("");
              setTo("");
              setSearch("");
            }}
          >
            Clear
          </button>
        </div>
      </div>

      <div className="income-list">
        <div className="income-list-heading">
          <div>
            <h3>Income History</h3>
            <p>Your recorded income transactions.</p>
          </div>
          <span>{filteredIncomes.length} records</span>
        </div>

        {loading ? (
          <div className="income-empty">
            <LoaderCircle className="income-spinner" size={28} />
            Loading income...
          </div>
        ) : filteredIncomes.length === 0 ? (
          <div className="income-empty">
            <TrendingUp size={34} />
            <h3>No income found</h3>
            <p>Add your first income transaction.</p>
            <button onClick={openAddModal}>
              <Plus size={17} /> Add Income
            </button>
          </div>
        ) : (
          <>
            <div className="income-desktop-table">
              <table>
                <thead>
                  <tr>
                    <th>Source</th>
                    <th>Date</th>
                    <th>Notes</th>
                    <th>Amount</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredIncomes.map((income) => (
                    <tr key={income.id}>
                      <td>
                        <strong>{income.source}</strong>
                      </td>
                      <td>{income.income_date?.slice(0, 10)}</td>
                      <td>{income.notes || "—"}</td>
                      <td className="income-amount">
                        +{formatCurrency(Number(income.amount))}
                      </td>
                      <td>
                        <div className="income-actions">
                          <button onClick={() => openEditModal(income)}>
                            <Pencil size={16} />
                          </button>
                          <button
                            className="income-delete"
                            onClick={() => handleDelete(income)}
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

            <div className="income-mobile-list">
              {filteredIncomes.map((income) => (
                <div className="income-mobile-card" key={income.id}>
                  <div className="income-mobile-top">
                    <div className="income-mobile-icon">
                      <TrendingUp size={19} />
                    </div>
                    <div className="income-mobile-info">
                      <h4>{income.source}</h4>
                      <span>{income.income_date?.slice(0, 10)}</span>
                    </div>
                    <strong>
                      +{formatCurrency(Number(income.amount))}
                    </strong>
                  </div>

                  {income.notes && (
                    <p className="income-mobile-notes">{income.notes}</p>
                  )}

                  <div className="income-mobile-actions">
                    <button onClick={() => openEditModal(income)}>
                      <Pencil size={15} /> Edit
                    </button>
                    <button
                      onClick={() => handleDelete(income)}
                      className="income-delete"
                    >
                      <Trash2 size={15} /> Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {showModal && (
        <div
          className="income-modal-overlay"
          onClick={() => setShowModal(false)}
        >
          <div
            className="income-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="income-modal-header">
              <div>
                <h3>{editingId ? "Edit Income" : "Add Income"}</h3>
                <p>Enter your income details below.</p>
              </div>
              <button onClick={() => setShowModal(false)}>
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <label htmlFor="income-source">Income Category / Source</label>

              <select
                id="income-source"
                value={form.source}
                onChange={(e) =>
                  setForm({ ...form, source: e.target.value })
                }
                required
              >
                <option value="">Select income category</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.name}>
                    {category.name}
                  </option>
                ))}
              </select>

              {categories.length === 0 && (
                <p className="income-category-help">
                  No income categories found. Add one from Category Management.
                </p>
              )}

              <label htmlFor="income-amount">Amount (₹)</label>
              <input
                id="income-amount"
                type="number"
                min="0.01"
                step="0.01"
                placeholder="Enter amount"
                value={form.amount}
                onChange={(e) =>
                  setForm({ ...form, amount: e.target.value })
                }
                required
              />

              <label htmlFor="income-date">Income Date</label>
              <input
                id="income-date"
                type="date"
                value={form.income_date}
                onChange={(e) =>
                  setForm({ ...form, income_date: e.target.value })
                }
                required
              />

              <label htmlFor="income-notes">Notes (Optional)</label>
              <textarea
                id="income-notes"
                rows="3"
                placeholder="Add a note..."
                value={form.notes}
                onChange={(e) =>
                  setForm({ ...form, notes: e.target.value })
                }
              />

              <div className="income-modal-actions">
                <button
                  type="button"
                  className="income-cancel-btn"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="income-save-btn"
                  disabled={saving}
                >
                  {saving ? "Saving..." : editingId ? "Update Income" : "Save Income"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Income;
