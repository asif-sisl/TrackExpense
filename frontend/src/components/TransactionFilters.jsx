import { Search, Filter, RotateCcw } from "lucide-react";
import CategorySelector from "./CategorySelector";

export const initialFilters = {
  search: "",
  categoryId: "",
  startDate: "",
  endDate: "",
  includeDescendants: true,
};

const inputClass =
  "w-full rounded-lg border border-slate-300 px-3 py-2.5 " +
  "text-sm outline-none focus:border-emerald-500";

const TransactionFilters = ({
  filters,
  onChange,
  onApply,
  onReset,
  categories = [],
  type = "expense",
}) => {
  const updateFilter = (field, value) => {
    onChange({
      ...filters,
      [field]: value,
    });
  };

  const invalidDateRange =
    filters.startDate && filters.endDate && filters.startDate > filters.endDate;

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();

        if (!invalidDateRange) {
          onApply();
        }
      }}
      className="space-y-4 rounded-xl border
        border-slate-200 bg-white p-5"
    >
      <div className="flex items-center gap-2">
        <Filter size={18} className="text-slate-500" />

        <h2 className="font-semibold">Search and filters</h2>
      </div>

      <div
        className="grid grid-cols-1 gap-4
        sm:grid-cols-2 xl:grid-cols-4"
      >
        <div>
          <label
            htmlFor="transaction-search"
            className="mb-1.5 block text-sm font-medium"
          >
            Search
          </label>

          <div className="relative">
            <Search
              size={17}
              className="absolute left-3 top-3 text-slate-400"
            />

            <input
              id="transaction-search"
              type="search"
              value={filters.search}
              onChange={(e) => updateFilter("search", e.target.value)}
              placeholder={`Search ${type}...`}
              maxLength={150}
              className={`${inputClass} pl-9`}
            />
          </div>
        </div>

        <CategorySelector
          id="filter-category"
          categories={categories}
          value={filters.categoryId}
          onChange={(value) => updateFilter("categoryId", value)}
          label="Category"
          placeholder="All categories"
          required={false}
          type={type}
        />

        <div>
          <label
            htmlFor="filter-start-date"
            className="mb-1.5 block text-sm font-medium"
          >
            Start date
          </label>

          <input
            id="filter-start-date"
            type="date"
            value={filters.startDate}
            onChange={(e) => updateFilter("startDate", e.target.value)}
            className={inputClass}
          />
        </div>

        <div>
          <label
            htmlFor="filter-end-date"
            className="mb-1.5 block text-sm font-medium"
          >
            End date
          </label>

          <input
            id="filter-end-date"
            type="date"
            value={filters.endDate}
            onChange={(e) => updateFilter("endDate", e.target.value)}
            className={inputClass}
          />
        </div>
      </div>

      {invalidDateRange && (
        <p className="text-sm text-red-600">
          Start date cannot be after end date.
        </p>
      )}

      <div
        className="flex flex-wrap items-center
        justify-between gap-4"
      >
        <label
          className="flex items-center gap-2
          text-sm text-slate-600"
        >
          <input
            type="checkbox"
            checked={filters.includeDescendants}
            disabled={!filters.categoryId}
            onChange={(e) =>
              updateFilter("includeDescendants", e.target.checked)
            }
            className="h-4 w-4 accent-emerald-600"
          />
          Include subcategories
        </label>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-2
              rounded-lg border border-slate-200
              px-4 py-2 text-sm hover:bg-slate-50"
          >
            <RotateCcw size={15} />
            Reset
          </button>

          <button
            type="submit"
            disabled={invalidDateRange}
            className="rounded-lg bg-emerald-600
              px-4 py-2 text-sm font-medium text-white
              hover:bg-emerald-700 disabled:opacity-50"
          >
            Apply filters
          </button>
        </div>
      </div>
    </form>
  );
};

export default TransactionFilters;
