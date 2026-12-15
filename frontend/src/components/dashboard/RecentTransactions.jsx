import { Link } from "react-router-dom";

import { ArrowDownLeft, ArrowUpRight, ReceiptText } from "lucide-react";

import { formatCurrency, formatDate } from "../../utils/formatters";

const RecentTransactions = ({ transactions = [] }) => {
  return (
    <div
      className="overflow-hidden rounded-xl
      border border-slate-200 bg-white"
    >
      <div
        className="flex flex-wrap items-center
        justify-between gap-3 border-b
        border-slate-100 p-5"
      >
        <div>
          <h2 className="font-semibold text-slate-800">Recent transactions</h2>

          <p className="mt-1 text-sm text-slate-500">
            Latest income and expense records
          </p>
        </div>

        <div className="flex gap-3 text-sm font-medium">
          <Link to="/income" className="text-emerald-600 hover:underline">
            View income
          </Link>

          <Link to="/expenses" className="text-emerald-600 hover:underline">
            View expenses
          </Link>
        </div>
      </div>

      {transactions.length === 0 ? (
        <div className="py-12 text-center">
          <ReceiptText size={40} className="mx-auto text-slate-300" />

          <p className="mt-3 text-sm text-slate-500">
            No transactions for this period.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[650px] text-left">
            <thead
              className="bg-slate-50 text-xs
              uppercase text-slate-500"
            >
              <tr>
                <th className="px-5 py-3">Transaction</th>
                <th className="px-5 py-3">Category</th>
                <th className="px-5 py-3">Date</th>
                <th className="px-5 py-3">Type</th>
                <th className="px-5 py-3 text-right">Amount</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {transactions.map((transaction) => {
                const isIncome = transaction.type === "income";

                const Icon = isIncome ? ArrowDownLeft : ArrowUpRight;

                return (
                  <tr
                    key={`${transaction.type}-${transaction._id}`}
                    className="hover:bg-slate-50"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div
                          className={`rounded-lg p-2.5 ${
                            isIncome
                              ? "bg-emerald-50 text-emerald-600"
                              : "bg-red-50 text-red-600"
                          }`}
                        >
                          <Icon size={18} />
                        </div>

                        <span className="text-sm font-medium">
                          {transaction.title}
                        </span>
                      </div>
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-500">
                      {transaction.categoryPath || "Uncategorized"}
                    </td>

                    <td
                      className="whitespace-nowrap
                      px-5 py-4 text-sm text-slate-500"
                    >
                      {formatDate(transaction.date)}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-2.5
                        py-1 text-xs font-medium capitalize ${
                          isIncome
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-red-50 text-red-700"
                        }`}
                      >
                        {transaction.type}
                      </span>
                    </td>

                    <td
                      className={`whitespace-nowrap
                      px-5 py-4 text-right text-sm font-semibold ${
                        isIncome ? "text-emerald-600" : "text-red-600"
                      }`}
                    >
                      {isIncome ? "+" : "-"}
                      {formatCurrency(transaction.amount)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default RecentTransactions;
