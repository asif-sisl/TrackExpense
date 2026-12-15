import { useState } from "react";

import { ChevronRight, ChevronDown, Folder, FolderOpen } from "lucide-react";

import { formatCurrency } from "../../utils/formatters";

const CategoryNode = ({ category, depth = 0, total, type }) => {
  const [expanded, setExpanded] = useState(false);

  const children = category.children || [];

  const hasChildren = children.length > 0;

  const percentage = total > 0 ? (category.totalAmount / total) * 100 : 0;

  const color = type === "income" ? "bg-emerald-500" : "bg-red-500";

  return (
    <div>
      <div
        className="border-b border-slate-100 py-3"
        style={{
          paddingLeft: Math.min(depth, 10) * 16,
        }}
      >
        <div className="flex items-center gap-2">
          {hasChildren ? (
            <button
              type="button"
              onClick={() => setExpanded(!expanded)}
              aria-expanded={expanded}
              aria-label={`Toggle ${category.name}`}
              className="rounded p-1 hover:bg-slate-100"
            >
              {expanded ? (
                <ChevronDown size={16} />
              ) : (
                <ChevronRight size={16} />
              )}
            </button>
          ) : (
            <span className="w-6 shrink-0" />
          )}

          {expanded ? (
            <FolderOpen size={18} className="shrink-0 text-amber-500" />
          ) : (
            <Folder size={18} className="shrink-0 text-amber-500" />
          )}

          <span
            className="min-w-0 flex-1
            break-words text-sm font-medium"
          >
            {category.name}
          </span>

          <span className="shrink-0 text-sm font-semibold">
            {formatCurrency(category.totalAmount)}
          </span>
        </div>

        <div className="ml-8 mt-2 flex items-center gap-3">
          <div
            className="h-1.5 flex-1 overflow-hidden
            rounded-full bg-slate-100"
          >
            <div
              className={`h-full rounded-full ${color}`}
              style={{
                width: `${Math.min(percentage, 100)}%`,
              }}
            />
          </div>

          <span className="text-xs text-slate-400">
            {percentage.toFixed(1)}%
          </span>
        </div>

        {hasChildren && category.directAmount > 0 && (
          <p className="ml-8 mt-1 text-xs text-slate-400">
            Direct transactions: {formatCurrency(category.directAmount)}
          </p>
        )}
      </div>

      {expanded &&
        children.map((child) => (
          <CategoryNode
            key={child._id}
            category={child}
            depth={depth + 1}
            total={total}
            type={type}
          />
        ))}
    </div>
  );
};

const CategoryBreakdown = ({
  categories = [],
  total = 0,
  type = "expense",
}) => {
  return (
    <div
      className="min-w-0 rounded-xl border
      border-slate-200 bg-white p-5"
    >
      <h2 className="font-semibold text-slate-800">
        {type === "income"
          ? "Income category breakdown"
          : "Expense category breakdown"}
      </h2>

      <p className="mt-1 text-sm text-slate-500">
        Expand categories to view nested totals.
      </p>

      {categories.length === 0 ? (
        <p className="py-12 text-center text-sm text-slate-400">
          No categories available.
        </p>
      ) : (
        <div className="mt-4 max-h-[450px] overflow-auto">
          {categories.map((category) => (
            <CategoryNode
              key={category._id}
              category={category}
              total={total}
              type={type}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default CategoryBreakdown;
