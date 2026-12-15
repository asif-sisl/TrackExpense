import { useEffect, useState } from "react";
import { AlertCircle, LoaderCircle } from "lucide-react";

import Modal from "./Modal";
import CategorySelector from "./CategorySelector";
import { getTodayDate } from "../utils/formatters";

const inputClass =
  "w-full rounded-lg border border-slate-300 px-3 py-2.5 " +
  "text-sm outline-none focus:border-emerald-500 " +
  "focus:ring-2 focus:ring-emerald-100";

const getInitialForm = () => ({
  title: "",
  amount: "",
  categoryId: "",
  date: getTodayDate(),
  description: "",
});

const TransactionForm = ({
  isOpen,
  onClose,
  onSubmit,
  categories = [],
  transaction = null,
  type = "expense",
}) => {
  const [form, setForm] = useState(getInitialForm);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const isEditing = Boolean(transaction);

  useEffect(() => {
    if (!isOpen) return;

    setError("");

    if (transaction) {
      setForm({
        title: transaction.title,
        amount: String(transaction.amount),
        categoryId: transaction.categoryId?._id || transaction.categoryId,
        date: transaction.date.slice(0, 10),
        description: transaction.description || "",
      });
    } else {
      setForm(getInitialForm());
    }
  }, [isOpen, transaction]);

  const updateField = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");

    if (!form.title.trim()) {
      setError("Title is required");
      return;
    }

    if (
      !/^\d+(\.\d{1,2})?$/.test(form.amount.trim()) ||
      Number(form.amount) <= 0
    ) {
      setError("Enter a positive amount with at most two decimal places");
      return;
    }

    if (!form.categoryId) {
      setError("Please select a category");
      return;
    }

    if (!form.date) {
      setError("Please select a date");
      return;
    }

    try {
      setSubmitting(true);

      await onSubmit({
        title: form.title.trim(),
        amount: form.amount.trim(),
        categoryId: form.categoryId,
        date: form.date,
        description: form.description.trim(),
      });

      onClose();
    } catch (error) {
      setError(error.response?.data?.message || `Unable to save ${type}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      disabled={submitting}
      title={`${isEditing ? "Edit" : "Add"} ${type}`}
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {error && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg
            bg-red-50 p-3 text-sm text-red-600"
          >
            <AlertCircle size={18} />
            {error}
          </div>
        )}

        <div>
          <label
            htmlFor="transaction-title"
            className="mb-1.5 block text-sm font-medium"
          >
            <span className="capitalize">{type}</span> title *
          </label>

          <input
            id="transaction-title"
            type="text"
            value={form.title}
            onChange={(e) => updateField("title", e.target.value)}
            placeholder={
              type === "income"
                ? "e.g. Monthly salary"
                : "e.g. Grocery shopping"
            }
            maxLength={150}
            required
            disabled={submitting}
            className={inputClass}
          />
        </div>

        <div>
          <label
            htmlFor="transaction-amount"
            className="mb-1.5 block text-sm font-medium"
          >
            Amount (₹) *
          </label>

          <input
            id="transaction-amount"
            type="text"
            inputMode="decimal"
            value={form.amount}
            onChange={(e) => updateField("amount", e.target.value)}
            placeholder="0.00"
            required
            disabled={submitting}
            className={inputClass}
          />
        </div>

        <CategorySelector
          id="transaction-category"
          categories={categories}
          value={form.categoryId}
          onChange={(value) => updateField("categoryId", value)}
          label={type === "income" ? "Income category" : "Expense category"}
          type={type}
          disabled={submitting}
        />

        <div>
          <label
            htmlFor="transaction-date"
            className="mb-1.5 block text-sm font-medium"
          >
            Date *
          </label>

          <input
            id="transaction-date"
            type="date"
            value={form.date}
            onChange={(e) => updateField("date", e.target.value)}
            required
            disabled={submitting}
            className={inputClass}
          />
        </div>

        <div>
          <label
            htmlFor="transaction-description"
            className="mb-1.5 block text-sm font-medium"
          >
            Description
          </label>

          <textarea
            id="transaction-description"
            value={form.description}
            onChange={(e) => updateField("description", e.target.value)}
            rows={3}
            maxLength={500}
            placeholder="Optional description..."
            disabled={submitting}
            className={inputClass}
          />

          <p className="mt-1 text-right text-xs text-slate-400">
            {form.description.length}/500
          </p>
        </div>

        <div
          className="flex justify-end gap-3 border-t
          border-slate-100 pt-4"
        >
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-lg border border-slate-200
              px-4 py-2.5 text-sm font-medium
              hover:bg-slate-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={submitting || categories.length === 0}
            className="inline-flex items-center gap-2
              rounded-lg bg-emerald-600 px-4 py-2.5
              text-sm font-medium text-white
              hover:bg-emerald-700 disabled:opacity-50"
          >
            {submitting && <LoaderCircle size={16} className="animate-spin" />}

            {submitting ? "Saving..." : `Save ${type}`}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default TransactionForm;
