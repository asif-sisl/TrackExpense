import { useEffect, useMemo, useState } from "react";

import {
  Plus,
  FolderTree,
  Folder,
  Layers,
  Search,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  X,
} from "lucide-react";

import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from "../api/categoryApi";

import {
  buildCategoryTree,
  getAllCategoryIds,
  filterCategoryTree,
} from "../utils/categoryUtils";

import CategoryTree from "../components/CategoryTree";
import CategoryForm from "../components/CategoryForm";
import ConfirmDialog from "../components/ConfirmDialog";
import Loader from "../components/Loader";

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [categoryType, setCategoryType] = useState("expense");

  const [expandedIds, setExpandedIds] = useState(new Set());

  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Add and edit form state
  const [formOpen, setFormOpen] = useState(false);
  const [selectedParent, setSelectedParent] = useState(null);

  const [editingCategory, setEditingCategory] = useState(null);

  // Deletion state
  const [deletingCategory, setDeletingCategory] = useState(null);

  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  // Fetch categories from backend
  const fetchCategories = async (showLoader = true, expandRoots = false) => {
    if (showLoader) setLoading(true);

    setError("");

    try {
      const data = await getCategories(categoryType);
      const categoryList = data.categories;

      if (!Array.isArray(categoryList)) {
        throw new Error("Unexpected category API response.");
      }

      setCategories(categoryList);

      if (expandRoots) {
        const roots = buildCategoryTree(categoryList);

        setExpandedIds(new Set(roots.map((root) => root._id)));
      }
    } catch (error) {
      setError(
        error.response?.data?.message ||
          error.message ||
          "Unable to load categories.",
      );
    } finally {
      setLoading(false);
    }
  };

  // Initial data fetch
  useEffect(() => {
    setCategories([]);
    setExpandedIds(new Set());
    setSearch("");
    setSuccess("");

    fetchCategories(true, true);
  }, [categoryType]);

  // Automatically dismiss success messages
  useEffect(() => {
    if (!success) return;

    const timer = setTimeout(() => {
      setSuccess("");
    }, 3500);

    return () => clearTimeout(timer);
  }, [success]);

  // Convert flat categories into a tree
  const categoryTree = useMemo(() => {
    return buildCategoryTree(categories);
  }, [categories]);

  // Search the category tree
  const filteredTree = useMemo(() => {
    return filterCategoryTree(categoryTree, search);
  }, [categoryTree, search]);

  // Summary statistics
  const stats = [
    {
      title: "Total categories",
      value: categories.length,
      icon: FolderTree,
      color: "bg-primary-50 text-primary-600",
    },
    {
      title: "Root categories",
      value: categoryTree.length,
      icon: Folder,
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "Subcategories",
      value: categories.length - categoryTree.length,
      icon: Layers,
      color: "bg-amber-50 text-amber-600",
    },
  ];

  // Toggle a category branch
  const handleToggle = (id) => {
    setExpandedIds((previous) => {
      const next = new Set(previous);

      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }

      return next;
    });
  };

  // Expand the complete tree
  const handleExpandAll = () => {
    setExpandedIds(new Set(getAllCategoryIds(categoryTree)));
  };

  // Collapse the complete tree
  const handleCollapseAll = () => {
    setExpandedIds(new Set());
  };

  // Open root category form
  const handleAddRoot = () => {
    setEditingCategory(null);
    setSelectedParent(null);
    setFormOpen(true);
  };

  // Open subcategory form
  const handleAddChild = (parent) => {
    setEditingCategory(null);
    setSelectedParent(parent);
    setFormOpen(true);
  };

  // Open edit form
  const handleEdit = (category) => {
    setEditingCategory(category);
    setSelectedParent(null);
    setFormOpen(true);
  };

  // Close add/edit form
  const handleCloseForm = () => {
    setFormOpen(false);
    setSelectedParent(null);
    setEditingCategory(null);
  };

  // Create or update category
  const handleSaveCategory = async (categoryData) => {
    if (editingCategory) {
      await updateCategory(editingCategory._id, categoryData);

      setSuccess("Category updated successfully.");
    } else {
      await createCategory(categoryData);

      setSuccess(
        selectedParent
          ? "Subcategory created successfully."
          : "Category created successfully.",
      );

      // Expand parent to reveal the new child
      if (selectedParent) {
        setExpandedIds((previous) => {
          const next = new Set(previous);

          next.add(selectedParent._id);

          return next;
        });
      }
    }

    await fetchCategories(false);
  };

  // Open delete confirmation
  const handleDelete = (category) => {
    setDeletingCategory(category);
    setDeleteError("");
  };

  // Close delete confirmation
  const handleCloseDelete = () => {
    setDeletingCategory(null);
    setDeleteError("");
  };

  // Confirm category deletion
  const handleConfirmDelete = async () => {
    if (!deletingCategory) return;

    setDeleting(true);
    setDeleteError("");

    try {
      await deleteCategory(deletingCategory._id);

      setExpandedIds((previous) => {
        const next = new Set(previous);

        next.delete(deletingCategory._id);

        return next;
      });

      setSuccess("Category deleted successfully.");

      setDeletingCategory(null);

      await fetchCategories(false);
    } catch (error) {
      setDeleteError(
        error.response?.data?.message || "Unable to delete category.",
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div
        className="flex flex-wrap
        items-center justify-between gap-4"
      >
        <div>
          <h1
            className="text-2xl font-bold
            tracking-tight text-slate-900"
          >
            Categories
          </h1>

          <p
            className="mt-1 text-sm
            text-slate-500"
          >
            Organize your expenses into nested categories.
          </p>
        </div>

        <button
          onClick={handleAddRoot}
          className="flex items-center gap-2
            rounded-lg bg-primary-600
            px-4 py-2.5 text-sm font-medium
            text-white hover:bg-primary-700"
        >
          <Plus size={18} />
          Add category
        </button>
      </div>

      {/* Success message */}
      {success && (
        <div
          role="status"
          className="flex items-center gap-3
            rounded-lg border border-emerald-200
            bg-emerald-50 p-4 text-sm
            text-emerald-700"
        >
          <CheckCircle2 size={20} className="shrink-0" />

          <span className="flex-1">{success}</span>

          <button onClick={() => setSuccess("")} aria-label="Dismiss message">
            <X size={18} />
          </button>
        </div>
      )}

      {/* Error message */}
      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center
            gap-3 rounded-lg border
            border-red-200 bg-red-50 p-4
            text-sm text-red-700"
        >
          <AlertCircle size={20} />

          <span className="flex-1">{error}</span>

          <button
            onClick={() => fetchCategories()}
            className="font-medium underline"
          >
            Retry
          </button>
        </div>
      )}

      <div
        className="flex flex-wrap gap-2 rounded-xl
  border border-slate-200 bg-white p-2"
      >
        {["expense", "income"].map((type) => (
          <button
            key={type}
            type="button"
            disabled={loading || formOpen || !!deletingCategory}
            onClick={() => setCategoryType(type)}
            className={`flex-1 rounded-lg px-4 py-3
        text-sm font-medium transition-colors
        ${
          categoryType === type
            ? "bg-emerald-600 text-white"
            : "text-slate-600 hover:bg-slate-100"
        }`}
          >
            {type === "expense" ? "Expense Categories" : "Income Categories"}
          </button>
        ))}
      </div>

      {/* Statistics cards */}
      <div
        className="grid gap-4
        sm:grid-cols-2 xl:grid-cols-3"
      >
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="rounded-xl border
                border-slate-200 bg-white p-5"
            >
              <div
                className="flex items-center
                justify-between gap-3"
              >
                <p
                  className="text-sm font-medium
                  text-slate-500"
                >
                  {stat.title}
                </p>

                <div
                  className={`rounded-lg p-2.5
                  ${stat.color}`}
                >
                  <Icon size={20} />
                </div>
              </div>

              <p
                className="mt-3 text-2xl
                font-bold text-slate-900"
              >
                {loading ? "—" : stat.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Category management card */}
      <section
        className="overflow-hidden
        rounded-xl border border-slate-200
        bg-white"
      >
        {/* Search and refresh */}
        <div
          className="flex flex-wrap
          items-center gap-3 border-b
          border-slate-200 p-4"
        >
          <div
            className="relative min-w-0
            flex-1 sm:min-w-56"
          >
            <Search
              size={18}
              className="absolute left-3 top-1/2
                -translate-y-1/2 text-slate-400"
            />

            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search categories..."
              aria-label="Search categories"
              className="w-full rounded-lg border
                border-slate-300 py-2.5 pl-10 pr-4
                text-sm outline-none
                focus:border-primary-500
                focus:ring-2 focus:ring-primary-100"
            />
          </div>

          <button
            onClick={() => fetchCategories()}
            disabled={loading}
            title="Refresh categories"
            aria-label="Refresh categories"
            className="rounded-lg border
              border-slate-300 p-2.5
              text-slate-600 hover:bg-slate-50
              disabled:opacity-50"
          >
            <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
          </button>
        </div>

        {/* Tree controls */}
        <div
          className="flex flex-wrap
          items-center justify-between gap-3
          border-b border-slate-200
          bg-slate-50 px-4 py-3"
        >
          <h2
            className="text-sm font-semibold
            text-slate-700"
          >
            Category tree
          </h2>

          <div className="flex items-center gap-3">
            <button
              onClick={handleExpandAll}
              disabled={Boolean(search.trim())}
              className="text-xs font-medium
                text-primary-600 hover:underline
                disabled:opacity-40"
            >
              Expand all
            </button>

            <span className="text-slate-300">|</span>

            <button
              onClick={handleCollapseAll}
              disabled={Boolean(search.trim())}
              className="text-xs font-medium
                text-slate-500 hover:underline
                disabled:opacity-40"
            >
              Collapse all
            </button>
          </div>
        </div>

        {/* Category content */}
        {loading ? (
          <Loader message="Loading categories..." />
        ) : error && categories.length === 0 ? (
          <div
            className="p-10 text-center
            text-sm text-slate-500"
          >
            Categories could not be loaded.
          </div>
        ) : categories.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <div
              className="mx-auto flex h-16 w-16
              items-center justify-center
              rounded-full bg-primary-50"
            >
              <FolderTree size={32} className="text-primary-600" />
            </div>

            <h3
              className="mt-4 font-semibold
              text-slate-900"
            >
              No categories yet
            </h3>

            <p
              className="mx-auto mt-2 max-w-sm
              text-sm text-slate-500"
            >
              Create and organize your income and expense categories.
            </p>

            <button
              onClick={handleAddRoot}
              className="mt-5 inline-flex
                items-center gap-2 rounded-lg
                bg-primary-600 px-4 py-2.5
                text-sm font-medium text-white"
            >
              <Plus size={18} />
              Create first category
            </button>
          </div>
        ) : filteredTree.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <Search size={36} className="mx-auto text-slate-300" />

            <h3
              className="mt-3 font-semibold
              text-slate-700"
            >
              No matching categories
            </h3>

            <p
              className="mt-2 text-sm
              text-slate-500"
            >
              Try searching with a different name.
            </p>

            <button
              onClick={() => setSearch("")}
              className="mt-3 text-sm font-medium
                text-primary-600"
            >
              Clear search
            </button>
          </div>
        ) : (
          <CategoryTree
            categories={filteredTree}
            expandedIds={expandedIds}
            onToggle={handleToggle}
            onAddChild={handleAddChild}
            onEdit={handleEdit}
            onDelete={handleDelete}
            searching={Boolean(search.trim())}
          />
        )}

        {/* Footer */}
        {!loading && categories.length > 0 && (
          <div
            className="border-t
            border-slate-200 bg-slate-50
            px-4 py-3 text-xs text-slate-500"
          >
            {categories.length} total categories
            {" · "}
            {categoryTree.length} root categories
          </div>
        )}
      </section>

      {/* Add / Edit category modal */}
      <CategoryForm
        isOpen={formOpen}
        onClose={handleCloseForm}
        onSubmit={handleSaveCategory}
        category={editingCategory}
        parent={selectedParent}
        type={categoryType}
      />

      {/* Delete confirmation modal */}
      <ConfirmDialog
        isOpen={Boolean(deletingCategory)}
        onClose={handleCloseDelete}
        onConfirm={handleConfirmDelete}
        title="Delete category"
        message={`Are you sure you want to delete "${
          deletingCategory?.name || ""
        }"?`}
        loading={deleting}
        error={deleteError}
      />
    </div>
  );
};

export default Categories;
