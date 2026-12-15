import { useEffect, useState } from "react";

import { Folder, LoaderCircle, AlertCircle } from "lucide-react";

import Modal from "./Modal";

const CategoryForm = ({
  isOpen,
  onClose,
  onSubmit,
  category = null,
  parent = null,
  type = "expense",
}) => {
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const isEditing = Boolean(category);

  useEffect(() => {
    if (isOpen) {
      setName(category?.name || "");
      setError("");
      setSubmitting(false);
    }
  }, [isOpen, category]);

  const handleSubmit = async (event) => {
    event.preventDefault();

    const trimmedName = name.trim();

    if (!trimmedName) {
      setError("Category name is required.");
      return;
    }

    setError("");
    setSubmitting(true);

    try {
      const categoryData = isEditing
        ? { name: trimmedName }
        : {
            name: trimmedName,
            parentId: parent?._id || null,
          };

      await onSubmit(
        isEditing
          ? {
              name: trimmedName,
            }
          : {
              name: trimmedName,
              parentId: parent?._id || null,
              type: parent?.type || type,
            },
      );

      onClose();
    } catch (error) {
      setError(error.response?.data?.message || "Unable to save category.");
    } finally {
      setSubmitting(false);
    }
  };

  const title = isEditing
    ? "Rename category"
    : parent
      ? "Add subcategory"
      : "Add category";

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      disabled={submitting}
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {!isEditing && (
          <div
            className="rounded-lg border
            border-slate-200 bg-slate-50 p-3"
          >
            <p
              className="mb-1 text-xs
              text-slate-500"
            >
              Parent category
            </p>

            <div
              className="flex items-center
              gap-2 text-sm font-medium
              text-slate-700"
            >
              <Folder size={18} className="shrink-0 text-primary-600" />

              <span className="break-all">
                {parent?.path || parent?.name || "None (Root category)"}
              </span>
            </div>

            <div className="rounded-lg bg-slate-50 p-3 text-sm">
              <span className="text-slate-500">Category type:</span>

              <span className="ml-2 font-medium capitalize">
                {category?.type || parent?.type || type}
              </span>
            </div>
          </div>
        )}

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

        <div>
          <label
            htmlFor="category-name"
            className="mb-2 block text-sm
              font-medium text-slate-700"
          >
            Category name
          </label>

          <input
            id="category-name"
            type="text"
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              setError("");
            }}
            placeholder="e.g. Food, Rent, Lunch"
            maxLength={100}
            required
            autoFocus
            disabled={submitting}
            className="w-full rounded-lg border
              border-slate-300 px-4 py-3
              outline-none focus:border-primary-500
              focus:ring-2 focus:ring-primary-100"
          />

          <p
            className="mt-1 text-right
            text-xs text-slate-400"
          >
            {name.length}/100
          </p>
        </div>

        <div
          className="flex justify-end
          gap-3 border-t border-slate-100 pt-4"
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
            disabled={submitting || !name.trim()}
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
                : "Create category"}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default CategoryForm;
