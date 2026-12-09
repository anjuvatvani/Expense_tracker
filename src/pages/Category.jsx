
import { useEffect, useState } from "react";
import {
  Plus, Pencil, Trash2, X, Tag, Wallet,
  TrendingUp, TrendingDown, LoaderCircle
} from "lucide-react";
import { toast } from "react-toastify";
import api from "../api/axios";
import "./Category.css";

const Category = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [activeType, setActiveType] = useState("expense");

  const [form, setForm] = useState({
    name: "",
    type: "expense",
  });

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const response = await api.get("/categories");
      setCategories(response.data.categories || []);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to load categories."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const openAddModal = () => {
    setEditingId(null);
    setForm({ name: "", type: activeType });
    setShowModal(true);
  };

  const openEditModal = (category) => {
    if (category.user_id === null) {
      toast.info("Default categories cannot be edited.");
      return;
    }

    setEditingId(category.id);
    setForm({
      name: category.name,
      type: category.type,
    });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingId(null);
    setForm({ name: "", type: activeType });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const name = form.name.trim();

    if (!name) {
      toast.error("Please enter category name.");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        name,
        type: form.type,
      };

      if (editingId) {
        await api.put(`/categories/${editingId}`, payload);
        toast.success("Category updated successfully.");
      } else {
        await api.post("/categories", payload);
        toast.success("Category added successfully.");
      }

      closeModal();
      await fetchCategories();
    } catch (error) {
      const errors = error.response?.data?.errors;
      const firstError = errors
        ? Object.values(errors)[0]?.[0]
        : null;

      toast.error(
        firstError ||
        error.response?.data?.message ||
        "Something went wrong."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (category) => {
    if (category.user_id === null) {
      toast.info("Default categories cannot be deleted.");
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to delete "${category.name}"?`
    );

    if (!confirmed) return;

    try {
      await api.delete(`/categories/${category.id}`);
      toast.success("Category deleted successfully.");
      await fetchCategories();
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        "Unable to delete this category."
      );
    }
  };

  const visibleCategories = categories.filter(
    (category) => category.type === activeType
  );

  const defaultCount = visibleCategories.filter(
    (category) => category.user_id === null
  ).length;

  const personalCount = visibleCategories.filter(
    (category) => category.user_id !== null
  ).length;

  return (
    <div className="category-page">
      <div className="category-header">
        <div>
          <span className="category-eyebrow">MONEY MANAGEMENT</span>
          <h1>Categories</h1>
          <p>Organize your income and expenses.</p>
        </div>

        <button className="category-add-btn" onClick={openAddModal}>
          <Plus size={18} />
          Add Category
        </button>
      </div>

      <div className="category-summary">
        <div className="category-summary-icon">
          <Tag size={25} />
        </div>
        <div>
          <span>Total {activeType} categories</span>
          <h2>{visibleCategories.length}</h2>
          <small>
            {defaultCount} default · {personalCount} personal
          </small>
        </div>
      </div>

      <div className="category-content">
        <div className="category-tabs">
          <button
            className={activeType === "expense" ? "active" : ""}
            onClick={() => setActiveType("expense")}
          >
            <TrendingDown size={17} />
            Expense Categories
          </button>

          <button
            className={activeType === "income" ? "active" : ""}
            onClick={() => setActiveType("income")}
          >
            <TrendingUp size={17} />
            Income Categories
          </button>
        </div>

        <div className="category-list-heading">
          <div>
            <h3>
              {activeType === "expense" ? "Expense" : "Income"} Categories
            </h3>
            <p>Manage your default and personal categories.</p>
          </div>
          <span>{visibleCategories.length} categories</span>
        </div>

        {loading ? (
          <div className="category-loading">
            <LoaderCircle className="category-spinner" size={28} />
            <p>Loading categories...</p>
          </div>
        ) : visibleCategories.length === 0 ? (
          <div className="category-empty">
            <Tag size={32} />
            <h3>No categories found</h3>
            <p>Add your first personal category.</p>
            <button onClick={openAddModal}>
              <Plus size={17} /> Add Category
            </button>
          </div>
        ) : (
          <div className="category-grid">
            {visibleCategories.map((category) => {
              const isDefault = category.user_id === null;

              return (
                <div className="category-card" key={category.id}>
                  <div className="category-card-icon">
                    <Tag size={20} />
                  </div>

                  <div className="category-card-info">
                    <h4>{category.name}</h4>
                    <span className={isDefault ? "default-label" : "personal-label"}>
                      {isDefault ? "Default category" : "Personal category"}
                    </span>
                  </div>

                  {!isDefault && (
                    <div className="category-card-actions">
                      <button
                        title="Edit category"
                        onClick={() => openEditModal(category)}
                      >
                        <Pencil size={17} />
                      </button>
                      <button
                        title="Delete category"
                        className="delete-action"
                        onClick={() => handleDelete(category)}
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {showModal && (
        <div className="category-modal-overlay" onClick={closeModal}>
          <div
            className="category-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="category-modal-header">
              <div>
                <h3>{editingId ? "Edit Category" : "Add Category"}</h3>
                <p>
                  {editingId
                    ? "Update your category details."
                    : "Create a personal category."}
                </p>
              </div>
              <button onClick={closeModal} aria-label="Close">
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <label htmlFor="category-name">Category Name</label>
              <input
                id="category-name"
                type="text"
                placeholder="e.g. Groceries"
                maxLength={50}
                value={form.name}
                onChange={(e) =>
                  setForm({ ...form, name: e.target.value })
                }
                autoFocus
                required
              />

              <label htmlFor="category-type">Category Type</label>
              <select
                id="category-type"
                value={form.type}
                onChange={(e) =>
                  setForm({ ...form, type: e.target.value })
                }
              >
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </select>

              <div className="category-modal-actions">
                <button
                  type="button"
                  className="category-cancel-btn"
                  onClick={closeModal}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="category-save-btn"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingId
                    ? "Update Category"
                    : "Save Category"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Category;
