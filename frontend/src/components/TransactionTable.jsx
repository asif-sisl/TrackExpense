import {
  Pencil,
  Trash2,
  ArrowDownLeft,
  ArrowUpRight,
  ReceiptText,
} from "lucide-react";

import { formatCurrency, formatDate } from "../utils/formatters";

const TransactionTable = ({
  transactions = [],
  onEdit,
  onDelete,
  type = "expense",
}) => {
  const isIncome = type === "income";

  const TransactionIcon = isIncome ? ArrowDownLeft : ArrowUpRight;

  if (transactions.length === 0) {
    return (
      <div
        className="rounded-xl border border-slate-200
        bg-white px-6 py-16 text-center"
      >
        <ReceiptText size={44} className="mx-auto text-slate-300" />

        <h3 className="mt-4 font-semibold text-slate-700">
          No {type} records found
        </h3>

        <p className="mt-2 text-sm text-slate-500">
          Add a new {type} or change your filters.
        </p>
      </div>
    );
  }

  return (
    <div
      className="overflow-hidden rounded-xl
      border border-slate-200 bg-white"
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-[750px] text-left">
          <thead
            className="border-b border-slate-200
            bg-slate-50 text-xs uppercase text-slate-500"
          >
            <tr>
              <th className="px-5 py-4">Title</th>
              <th className="px-5 py-4">Category</th>
              <th className="px-5 py-4">Date</th>
              <th className="px-5 py-4 text-right">Amount</th>
              <th className="px-5 py-4 text-right">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {transactions.map((transaction) => (
              <tr key={transaction._id} className="hover:bg-slate-50">
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <div
                      className={`rounded-lg p-2.5 ${
                        isIncome
                          ? "bg-emerald-50 text-emerald-600"
                          : "bg-red-50 text-red-500"
                      }`}
                    >
                      <TransactionIcon size={19} />
                    </div>

                    <div>
                      <p className="font-medium text-slate-800">
                        {transaction.title}
                      </p>

                      {transaction.description && (
                        <p
                          className="mt-1 max-w-[220px]
                          truncate text-xs text-slate-500"
                          title={transaction.description}
                        >
                          {transaction.description}
                        </p>
                      )}
                    </div>
                  </div>
                </td>

                <td className="px-5 py-4 text-sm text-slate-600">
                  {transaction.categoryPath || "Unknown category"}
                </td>

                <td
                  className="whitespace-nowrap
                  px-5 py-4 text-sm text-slate-600"
                >
                  {formatDate(transaction.date)}
                </td>

                <td
                  className={`whitespace-nowrap
                  px-5 py-4 text-right font-semibold ${
                    isIncome ? "text-emerald-600" : "text-red-600"
                  }`}
                >
                  {isIncome ? "+" : "-"}
                  {formatCurrency(transaction.amount)}
                </td>

                <td className="px-5 py-4">
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => onEdit(transaction)}
                      title={`Edit ${type}`}
                      aria-label={`Edit ${transaction.title}`}
                      className="rounded-lg p-2 text-slate-500
                        hover:bg-slate-100 hover:text-slate-800"
                    >
                      <Pencil size={17} />
                    </button>

                    <button
                      type="button"
                      onClick={() => onDelete(transaction)}
                      title={`Delete ${type}`}
                      aria-label={`Delete ${transaction.title}`}
                      className="rounded-lg p-2 text-slate-500
                        hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TransactionTable;
