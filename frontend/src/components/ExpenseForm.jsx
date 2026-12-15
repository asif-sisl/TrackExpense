import { useEffect, useState } from "react";

import { LoaderCircle, AlertCircle } from "lucide-react";

import Modal from "./Modal";
import CategorySelector from "./CategorySelector";

import { getTodayDate, toInputDate, getCategoryId } from "../utils/formatters";

const getInitialForm = () => ({
  title: "",
  amount: "",
  categoryId: "",
  date: getTodayDate(),
  description: "",
});

const inputClass = `
  w-full rounded-lg border border-slate-300
  px-4 py-3 text-sm text-slate-700
  outline-none focus:border-primary-500
  focus:ring-2 focus:ring-primary-100
  disabled:bg-slate-100
`;

const labelClass = `
  mb-2 block text-sm font-medium
  text-slate-700
`;

const ExpenseForm = ({
  isOpen,
  onClose,
  onSubmit,
  categories = [],
  expense = null,
}) => {
  const [formData, setFormData] = useState(getInitialForm);

  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const isEditing = Boolean(expense);

  useEffect(() => {
    if (!isOpen) return;

    setError("");
    setSubmitting(false);

    if (expense) {
      setFormData({
        title: expense.title || "",
        amount: String(expense.amount ?? ""),
        categoryId: getCategoryId(expense),
        date: toInputDate(expense.date),
        description: expense.description || "",
      });
    } else {
      setFormData(getInitialForm());
    }
  }, [isOpen, expense]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
  };

  const handleCategoryChange = (categoryId) => {
    setFormData((previous) => ({
      ...previous,
      categoryId,
    }));

    setError("");
  };

  const validateForm = () => {
    if (!formData.title.trim()) {
      return "Expense title is required.";
    }

    const amount = Number(formData.amount);

    if (!Number.isFinite(amount) || amount < 0.01) {
      return "Amount must be at least ₹0.01.";
    }

    if (!/^\d+(\.\d{1,2})?$/.test(formData.amount)) {
      return "Enter an amount with up to two decimal places.";
    }

    if (!formData.categoryId) {
      return "Please select a category.";
    }

    const categoryExists = categories.some(
      (category) => category._id === formData.categoryId,
    );

    if (!categoryExists) {
      return "The selected category is unavailable.";
    }

    if (!formData.date) {
      return "Expense date is required.";
    }

    return "";
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const expenseData = {
        title: formData.title.trim(),
        amount: Number(formData.amount),
        categoryId: formData.categoryId,
        date: formData.date,
        description: formData.description.trim(),
      };

      await onSubmit(expenseData);

      onClose();
    } catch (error) {
      setError(error.response?.data?.message || "Unable to save expense.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? "Edit expense" : "Add expense"}
      disabled={submitting}
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {error && (
          <div
            role="alert"
            className="flex items-center gap-2
              rounded-lg border border-red-200
              bg-red-50 p-3 text-sm text-red-700"
          >
            <AlertCircle size={18} className="shrink-0" />

            {error}
          </div>
        )}

        {/* Expense title */}
        <div>
          <label htmlFor="expense-title" className={labelClass}>
            Expense title
            <span className="ml-1 text-red-500">*</span>
          </label>

          <input
            id="expense-title"
            name="title"
            type="text"
            value={formData.title}
            onChange={handleChange}
            placeholder="e.g. Office lunch"
            maxLength={150}
            required
            autoFocus
            disabled={submitting}
            className={inputClass}
          />
        </div>

        {/* Amount */}
        <div>
          <label htmlFor="expense-amount" className={labelClass}>
            Amount
            <span className="ml-1 text-red-500">*</span>
          </label>

          <div className="relative">
            <span
              className="absolute left-4 top-1/2
              -translate-y-1/2 text-slate-500"
            >
              ₹
            </span>

            <input
              id="expense-amount"
              name="amount"
              type="number"
              value={formData.amount}
              onChange={handleChange}
              placeholder="0.00"
              min="0.01"
              step="0.01"
              required
              disabled={submitting}
              className={`${inputClass} pl-9`}
            />
          </div>
        </div>

        {/* Nested category selector */}
        <CategorySelector
          categories={categories}
          value={formData.categoryId}
          onChange={handleCategoryChange}
          disabled={submitting}
        />

        {/* Expense date */}
        <div>
          <label htmlFor="expense-date" className={labelClass}>
            Date
            <span className="ml-1 text-red-500">*</span>
          </label>

          <input
            id="expense-date"
            name="date"
            type="date"
            value={formData.date}
            onChange={handleChange}
            required
            disabled={submitting}
            className={inputClass}
          />
        </div>

        {/* Description */}
        <div>
          <label htmlFor="expense-description" className={labelClass}>
            Description
            <span
              className="ml-1 font-normal
              text-slate-400"
            >
              (Optional)
            </span>
          </label>

          <textarea
            id="expense-description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Add a note about this expense..."
            rows={3}
            maxLength={500}
            disabled={submitting}
            className={`${inputClass} resize-y`}
          />

          <p
            className="mt-1 text-right
            text-xs text-slate-400"
          >
            {formData.description.length}/500
          </p>
        </div>

        {/* Form actions */}
        <div
          className="flex justify-end gap-3
          border-t border-slate-100 pt-4"
        >
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-lg border
              border-slate-300 px-4 py-2.5
              text-sm font-medium text-slate-600
              hover:bg-slate-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={submitting || categories.length === 0}
            className="flex items-center gap-2
              rounded-lg bg-primary-600
              px-4 py-2.5 text-sm font-medium
              text-white hover:bg-primary-700
              disabled:opacity-50"
          >
            {submitting && <LoaderCircle size={16} className="animate-spin" />}

            {submitting
              ? "Saving..."
              : isEditing
                ? "Save changes"
                : "Add expense"}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default ExpenseForm;
