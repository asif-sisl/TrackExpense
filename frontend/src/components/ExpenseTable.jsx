import { Pencil, Trash2, ReceiptText } from "lucide-react";

import { formatCurrency, formatDate, getCategoryId } from "../utils/formatters";

const ExpenseTable = ({
  expenses = [],
  categoryPaths = {},
  onEdit,
  onDelete,
}) => {
  if (expenses.length === 0) {
    return (
      <div className="px-6 py-16 text-center">
        <div
          className="mx-auto flex h-16 w-16
          items-center justify-center
          rounded-full bg-slate-100"
        >
          <ReceiptText size={30} className="text-slate-400" />
        </div>

        <h3
          className="mt-4 font-semibold
          text-slate-800"
        >
          No expenses found
        </h3>

        <p className="mt-2 text-sm text-slate-500">
          Add an expense or adjust your filters.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table
        className="w-full min-w-[760px]
        text-left text-sm"
      >
        <thead
          className="border-b
          border-slate-200 bg-slate-50"
        >
          <tr
            className="text-xs font-semibold
            uppercase tracking-wide text-slate-500"
          >
            <th className="px-5 py-4">Expense</th>

            <th className="px-5 py-4">Category</th>

            <th className="px-5 py-4">Date</th>

            <th className="px-5 py-4 text-right">Amount</th>

            <th className="px-5 py-4 text-right">Actions</th>
          </tr>
        </thead>

        <tbody
          className="divide-y
          divide-slate-100"
        >
          {expenses.map((expense) => {
            const categoryId = getCategoryId(expense);

            const categoryPath =
              categoryPaths[categoryId] ||
              expense.categoryId?.name ||
              "Unknown category";

            return (
              <tr
                key={expense._id}
                className="transition-colors
                  hover:bg-slate-50"
              >
                {/* Expense title and description */}
                <td className="px-5 py-4">
                  <div
                    className="flex
                    items-center gap-3"
                  >
                    <div
                      className="rounded-lg
                      bg-primary-50 p-2.5
                      text-primary-600"
                    >
                      <ReceiptText size={19} />
                    </div>

                    <div className="min-w-0">
                      <p
                        className="max-w-xs
                        break-words font-medium
                        text-slate-900"
                      >
                        {expense.title}
                      </p>

                      {expense.description && (
                        <p
                          title={expense.description}
                          className="mt-1 max-w-48
                            truncate text-xs
                            text-slate-400"
                        >
                          {expense.description}
                        </p>
                      )}
                    </div>
                  </div>
                </td>

                {/* Category path */}
                <td className="px-5 py-4">
                  <span
                    title={categoryPath}
                    className="inline-block
                      max-w-64 break-words
                      rounded-md bg-slate-100
                      px-2.5 py-1.5 text-xs
                      text-slate-600"
                  >
                    {categoryPath}
                  </span>
                </td>

                {/* Date */}
                <td
                  className="whitespace-nowrap
                  px-5 py-4 text-slate-600"
                >
                  {formatDate(expense.date)}
                </td>

                {/* Amount */}
                <td
                  className="whitespace-nowrap
                  px-5 py-4 text-right font-semibold
                  tabular-nums text-slate-900"
                >
                  {formatCurrency(expense.amount)}
                </td>

                {/* Actions */}
                <td className="px-5 py-4">
                  <div
                    className="flex
                    justify-end gap-1"
                  >
                    <button
                      type="button"
                      title="Edit expense"
                      aria-label={`Edit ${expense.title}`}
                      onClick={() => onEdit(expense)}
                      className="rounded-lg p-2
                        text-slate-500 hover:bg-blue-50
                        hover:text-blue-600"
                    >
                      <Pencil size={17} />
                    </button>

                    <button
                      type="button"
                      title="Delete expense"
                      aria-label={`Delete ${expense.title}`}
                      onClick={() => onDelete(expense)}
                      className="rounded-lg p-2
                        text-slate-500 hover:bg-red-50
                        hover:text-red-600"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default ExpenseTable;
