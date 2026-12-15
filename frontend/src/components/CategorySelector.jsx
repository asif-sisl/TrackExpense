import { useMemo } from "react";
import { Link } from "react-router-dom";

import { buildCategoryTree, flattenCategories } from "../utils/categoryUtils";

const CategorySelector = ({
  categories = [],
  value = "",
  onChange,
  label = "Category",
  id = "expense-category",
  required = true,
  disabled = false,
  placeholder = "Select a category",
  type = "expense",
}) => {
  const options = useMemo(() => {
    const tree = buildCategoryTree(categories);

    return flattenCategories(tree);
  }, [categories]);

  return (
    <div>
      <label
        htmlFor={id}
        className="mb-2 block text-sm
          font-medium text-slate-700"
      >
        {label}

        {required && <span className="ml-1 text-red-500">*</span>}
      </label>

      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        required={required}
        disabled={disabled || options.length === 0}
        className="w-full rounded-lg border
          border-slate-300 bg-white px-4 py-3
          text-sm text-slate-700 outline-none
          focus:border-primary-500
          focus:ring-2 focus:ring-primary-100
          disabled:bg-slate-100"
      >
        <option value="">
          {options.length === 0 ? "No categories available" : placeholder}
        </option>

        {options.map((category) => (
          <option key={category._id} value={category._id}>
            {category.path}
          </option>
        ))}
      </select>

      {options.length === 0 && (
        <p className="mt-2 text-sm text-amber-600">
          No {type} categories available.{" "}
          <Link to="/categories" className="font-medium underline">
            Create a category
          </Link>{" "}
          first.
        </p>
      )}
    </div>
  );
};

export default CategorySelector;
