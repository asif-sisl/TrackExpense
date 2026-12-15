import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  Plus,
  TrendingUp,
  TrendingDown,
  ReceiptText,
  AlertCircle,
  CheckCircle2,
  RefreshCw,
  X,
} from "lucide-react";

import {
  getExpenses,
  createExpense,
  updateExpense,
  deleteExpense,
} from "../api/expenseApi";

import {
  getIncomes,
  createIncome,
  updateIncome,
  deleteIncome,
} from "../api/incomeApi";

import { getCategories } from "../api/categoryApi";

import TransactionForm from "../components/TransactionForm";
import TransactionFilters, {
  initialFilters,
} from "../components/TransactionFilters";
import TransactionTable from "../components/TransactionTable";

import ConfirmDialog from "../components/ConfirmDialog";
import Loader from "../components/Loader";

import { formatCurrency } from "../utils/formatters";

const transactionApis = {
  income: {
    getAll: getIncomes,
    create: createIncome,
    update: updateIncome,
    remove: deleteIncome,
    responseKey: "incomes",
  },

  expense: {
    getAll: getExpenses,
    create: createExpense,
    update: updateExpense,
    remove: deleteExpense,
    responseKey: "expenses",
  },
};

const Transactions = ({ type = "expense" }) => {
  const isIncome = type === "income";

  const pageTitle = isIncome ? "Income" : "Expenses";

  const transactionApi = transactionApis[type];

  const SummaryIcon = isIncome ? TrendingUp : TrendingDown;

  // Transaction data
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [totalAmount, setTotalAmount] = useState(0);
  const [count, setCount] = useState(0);

  // Loading and messages
  const [loading, setLoading] = useState(true);
  const [categoriesLoading, setCategoriesLoading] = useState(true);

  const [error, setError] = useState("");
  const [categoryError, setCategoryError] = useState("");
  const [success, setSuccess] = useState("");

  // Filters
  const [filters, setFilters] = useState({
    ...initialFilters,
  });

  const [appliedFilters, setAppliedFilters] = useState({
    ...initialFilters,
  });

  const [refreshKey, setRefreshKey] = useState(0);

  // Add and edit modal
  const [formOpen, setFormOpen] = useState(false);

  const [editingTransaction, setEditingTransaction] = useState(null);

  // Delete confirmation
  const [deletingTransaction, setDeletingTransaction] = useState(null);

  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  // ==============================
  // FETCH CATEGORIES
  // ==============================

  useEffect(() => {
    let active = true;

    const fetchCategories = async () => {
      try {
        setCategoriesLoading(true);
        setCategoryError("");

        const data = await getCategories(type);

        if (active) {
          setCategories(data.categories || []);
        }
      } catch (error) {
        if (active) {
          setCategoryError(
            error.response?.data?.message || "Unable to load categories",
          );
        }
      } finally {
        if (active) {
          setCategoriesLoading(false);
        }
      }
    };

    fetchCategories();

    return () => {
      active = false;
    };
  }, [type, refreshKey]);

  // ==============================
  // FETCH TRANSACTIONS
  // ==============================

  useEffect(() => {
    let active = true;

    const controller = new AbortController();

    const fetchTransactions = async () => {
      try {
        setLoading(true);
        setError("");

        const query = {
          ...appliedFilters,
        };

        if (!query.categoryId) {
          delete query.includeDescendants;
        }

        const data = await transactionApi.getAll(query, controller.signal);

        if (!active) return;

        setTransactions(data[transactionApi.responseKey] || []);

        setTotalAmount(data.totalAmount || 0);
        setCount(data.count || 0);
      } catch (error) {
        if (active && !controller.signal.aborted) {
          setError(
            error.response?.data?.message || `Unable to load ${type} records`,
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchTransactions();

    return () => {
      active = false;
      controller.abort();
    };
  }, [type, transactionApi, appliedFilters, refreshKey]);

  // Automatically dismiss success messages
  useEffect(() => {
    if (!success) return;

    const timer = setTimeout(() => {
      setSuccess("");
    }, 3500);

    return () => clearTimeout(timer);
  }, [success]);

  // ==============================
  // FILTER HANDLERS
  // ==============================

  const handleApplyFilters = () => {
    setAppliedFilters({
      ...filters,
      search: filters.search.trim(),
    });
  };

  const handleResetFilters = () => {
    setFilters({ ...initialFilters });
    setAppliedFilters({ ...initialFilters });
  };

  const refresh = () => {
    setRefreshKey((previous) => previous + 1);
  };

  // ==============================
  // CREATE AND UPDATE
  // ==============================

  const handleAdd = () => {
    setEditingTransaction(null);
    setFormOpen(true);
  };

  const handleEdit = (transaction) => {
    setEditingTransaction(transaction);
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditingTransaction(null);
  };

  const handleSave = async (transactionData) => {
    if (editingTransaction) {
      await transactionApi.update(editingTransaction._id, transactionData);

      setSuccess(
        `${pageTitle === "Income" ? "Income" : "Expense"} updated successfully`,
      );
    } else {
      await transactionApi.create(transactionData);

      setSuccess(
        `${pageTitle === "Income" ? "Income" : "Expense"} added successfully`,
      );
    }

    refresh();
  };

  // ==============================
  // DELETE
  // ==============================

  const handleDelete = (transaction) => {
    setDeleteError("");
    setDeletingTransaction(transaction);
  };

  const closeDeleteDialog = () => {
    if (deleting) return;

    setDeletingTransaction(null);
    setDeleteError("");
  };

  const confirmDelete = async () => {
    if (!deletingTransaction) return;

    try {
      setDeleting(true);
      setDeleteError("");

      await transactionApi.remove(deletingTransaction._id);

      setDeletingTransaction(null);

      setSuccess(`${isIncome ? "Income" : "Expense"} deleted successfully`);

      refresh();
    } catch (error) {
      setDeleteError(
        error.response?.data?.message || `Unable to delete ${type}`,
      );
    } finally {
      setDeleting(false);
    }
  };

  // ==============================
  // DERIVED VALUES
  // ==============================

  const hasActiveFilters = Boolean(
    appliedFilters.search ||
    appliedFilters.categoryId ||
    appliedFilters.startDate ||
    appliedFilters.endDate,
  );

  const averageAmount = count > 0 ? totalAmount / count : 0;

  // ==============================
  // USER INTERFACE
  // ==============================

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div
        className="flex flex-wrap items-center
        justify-between gap-4"
      >
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{pageTitle}</h1>

          <p className="mt-1 text-sm text-slate-500">
            {isIncome
              ? "Manage and track your income sources."
              : "Manage and track your daily expenses."}
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={refresh}
            disabled={loading || categoriesLoading}
            aria-label="Refresh transactions"
            className="rounded-lg border border-slate-200
              bg-white p-2.5 text-slate-600
              hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw size={19} />
          </button>

          <button
            onClick={handleAdd}
            disabled={
              categoriesLoading || !!categoryError || categories.length === 0
            }
            className="inline-flex items-center gap-2
              rounded-lg bg-emerald-600 px-4 py-2.5
              text-sm font-medium text-white
              hover:bg-emerald-700 disabled:opacity-50"
          >
            <Plus size={19} />
            Add {type}
          </button>
        </div>
      </div>

      {/* Success message */}
      {success && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-lg
            bg-emerald-50 p-4 text-sm text-emerald-700"
        >
          <CheckCircle2 size={19} />

          <span className="flex-1">{success}</span>

          <button onClick={() => setSuccess("")} aria-label="Dismiss message">
            <X size={17} />
          </button>
        </div>
      )}

      {/* Category error */}
      {categoryError && (
        <div
          role="alert"
          className="flex flex-wrap items-center gap-2
            rounded-lg bg-red-50 p-4 text-sm text-red-600"
        >
          <AlertCircle size={18} />

          <span className="flex-1">{categoryError}</span>

          <button onClick={refresh} className="underline">
            Retry
          </button>
        </div>
      )}

      {/* No categories warning */}
      {!categoriesLoading && !categoryError && categories.length === 0 && (
        <div
          className="rounded-xl border border-amber-200
            bg-amber-50 p-4 text-sm text-amber-800"
        >
          You need to create at least one {type} category before recording{" "}
          {type}.{" "}
          <Link to="/categories" className="font-semibold underline">
            Create a category
          </Link>
        </div>
      )}

      {/* Summary cards */}
      <div
        className="grid grid-cols-1 gap-4
        sm:grid-cols-2 xl:grid-cols-3"
      >
        <div
          className="rounded-xl border border-slate-200
          bg-white p-5"
        >
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">
              {hasActiveFilters ? "Filtered" : "Total"} {type}
            </p>

            <div
              className={`rounded-lg p-2.5 ${
                isIncome
                  ? "bg-emerald-50 text-emerald-600"
                  : "bg-red-50 text-red-600"
              }`}
            >
              <SummaryIcon size={21} />
            </div>
          </div>

          <h2
            className={`mt-3 text-2xl font-bold ${
              isIncome ? "text-emerald-600" : "text-red-600"
            }`}
          >
            {loading || error ? "—" : formatCurrency(totalAmount)}
          </h2>
        </div>

        <div
          className="rounded-xl border border-slate-200
          bg-white p-5"
        >
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Transactions</p>

            <div
              className="rounded-lg bg-blue-50
              p-2.5 text-blue-600"
            >
              <ReceiptText size={21} />
            </div>
          </div>

          <h2 className="mt-3 text-2xl font-bold text-slate-900">
            {loading || error ? "—" : count}
          </h2>
        </div>

        <div
          className="rounded-xl border border-slate-200
          bg-white p-5"
        >
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Average {type}</p>

            <div
              className="rounded-lg bg-violet-50
              p-2.5 text-violet-600"
            >
              <SummaryIcon size={21} />
            </div>
          </div>

          <h2 className="mt-3 text-2xl font-bold text-slate-900">
            {loading || error ? "—" : formatCurrency(averageAmount)}
          </h2>
        </div>
      </div>

      {/* Filters */}
      <TransactionFilters
        filters={filters}
        onChange={setFilters}
        onApply={handleApplyFilters}
        onReset={handleResetFilters}
        categories={categories}
        type={type}
      />

      {/* Transaction records */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-slate-800">
            {isIncome ? "Income history" : "Expense history"}
          </h2>

          {!loading && !error && (
            <span className="text-sm text-slate-500">
              {count} {count === 1 ? "record" : "records"}
            </span>
          )}
        </div>

        {loading ? (
          <Loader message={`Loading ${type} records...`} />
        ) : error ? (
          <div
            role="alert"
            className="rounded-xl border border-red-200
              bg-red-50 p-6 text-center text-red-600"
          >
            <p>{error}</p>

            <button
              onClick={refresh}
              className="mt-3 text-sm font-medium underline"
            >
              Try again
            </button>
          </div>
        ) : (
          <TransactionTable
            transactions={transactions}
            onEdit={handleEdit}
            onDelete={handleDelete}
            type={type}
          />
        )}
      </div>

      {/* Add/Edit modal */}
      <TransactionForm
        isOpen={formOpen}
        onClose={closeForm}
        onSubmit={handleSave}
        categories={categories}
        transaction={editingTransaction}
        type={type}
      />

      {/* Delete confirmation */}
      <ConfirmDialog
        isOpen={Boolean(deletingTransaction)}
        onClose={closeDeleteDialog}
        onConfirm={confirmDelete}
        title={`Delete ${type}`}
        message={`Are you sure you want to delete "${
          deletingTransaction?.title || ""
        }"?`}
        error={deleteError}
        loading={deleting}
        confirmText="Delete"
      />
    </div>
  );
};

export default Transactions;
