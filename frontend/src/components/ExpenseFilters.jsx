import { Search, Filter, RotateCcw } from "lucide-react";

import CategorySelector from "./CategorySelector";

export const initialFilters = {
  search: "",
  categoryId: "",
  startDate: "",
  endDate: "",
  sortBy: "newest",
};

const inputClass = `
  w-full rounded-lg border border-slate-300
  bg-white px-4 py-3 text-sm text-slate-700
  outline-none focus:border-primary-500
  focus:ring-2 focus:ring-primary-100
`;

const labelClass = `
  mb-2 block text-sm font-medium
  text-slate-700
`;

const ExpenseFilters = ({ filters, onChange, categories = [] }) => {
  const handleChange = (event) => {
    const { name, value } = event.target;

    onChange({
      ...filters,
      [name]: value,
    });
  };

  const hasFilters = Object.keys(initialFilters).some(
    (key) => filters[key] !== initialFilters[key],
  );

  const invalidDateRange =
    filters.startDate && filters.endDate && filters.startDate > filters.endDate;

  return (
    <section
      className="rounded-xl border
      border-slate-200 bg-white p-5"
    >
      <div
        className="mb-4 flex items-center
        justify-between gap-3"
      >
        <div className="flex items-center gap-2">
          <Filter size={18} className="text-slate-500" />

          <h2
            className="font-semibold
            text-slate-800"
          >
            Filters
          </h2>
        </div>

        {hasFilters && (
          <button
            onClick={() => onChange({ ...initialFilters })}
            className="flex items-center gap-2
              text-sm font-medium text-primary-600
              hover:underline"
          >
            <RotateCcw size={15} />
            Reset filters
          </button>
        )}
      </div>

      {/* Search */}
      <div className="relative mb-4">
        <Search
          size={18}
          className="absolute left-3 top-1/2
            -translate-y-1/2 text-slate-400"
        />

        <input
          type="search"
          name="search"
          value={filters.search}
          onChange={handleChange}
          placeholder="Search expenses..."
          aria-label="Search expenses"
          className={`${inputClass} pl-10`}
        />
      </div>

      <div
        className="grid gap-4
        sm:grid-cols-2 xl:grid-cols-4"
      >
        {/* Category filter */}
        <CategorySelector
          id="filter-category"
          label="Category"
          categories={categories}
          value={filters.categoryId}
          onChange={(categoryId) =>
            onChange({
              ...filters,
              categoryId,
            })
          }
          placeholder="All categories"
          required={false}
        />

        {/* Start date */}
        <div>
          <label htmlFor="start-date" className={labelClass}>
            Start date
          </label>

          <input
            id="start-date"
            name="startDate"
            type="date"
            value={filters.startDate}
            onChange={handleChange}
            max={filters.endDate || undefined}
            className={inputClass}
          />
        </div>

        {/* End date */}
        <div>
          <label htmlFor="end-date" className={labelClass}>
            End date
          </label>

          <input
            id="end-date"
            name="endDate"
            type="date"
            value={filters.endDate}
            onChange={handleChange}
            min={filters.startDate || undefined}
            className={inputClass}
          />
        </div>

        {/* Sorting */}
        <div>
          <label htmlFor="sort-by" className={labelClass}>
            Sort by
          </label>

          <select
            id="sort-by"
            name="sortBy"
            value={filters.sortBy}
            onChange={handleChange}
            className={inputClass}
          >
            <option value="newest">Newest first</option>

            <option value="oldest">Oldest first</option>

            <option value="highest">Highest amount</option>

            <option value="lowest">Lowest amount</option>
          </select>
        </div>
      </div>

      {filters.categoryId && (
        <p className="mt-3 text-xs text-slate-500">
          Includes expenses from the selected category and all its
          subcategories.
        </p>
      )}

      {invalidDateRange && (
        <p role="alert" className="mt-3 text-sm text-red-600">
          Start date cannot be after end date.
        </p>
      )}
    </section>
  );
};

export default ExpenseFilters;
