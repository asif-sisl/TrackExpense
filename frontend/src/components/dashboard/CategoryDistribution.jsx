import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from "recharts";

import { formatCurrency } from "../../utils/formatters";

const incomeColors = [
  "#059669",
  "#3b82f6",
  "#8b5cf6",
  "#14b8a6",
  "#f59e0b",
  "#6366f1",
];

const expenseColors = [
  "#ef4444",
  "#f59e0b",
  "#3b82f6",
  "#8b5cf6",
  "#ec4899",
  "#14b8a6",
];

const CategoryDistribution = ({ data = [], type = "expense" }) => {
  const isIncome = type === "income";

  const colors = isIncome ? incomeColors : expenseColors;

  const total =
    data.reduce((sum, item) => sum + Math.round(item.value * 100), 0) / 100;

  return (
    <div
      className="min-w-0 rounded-xl border
      border-slate-200 bg-white p-5"
    >
      <h2 className="font-semibold text-slate-800">
        {isIncome ? "Income sources" : "Expense distribution"}
      </h2>

      <p className="mt-1 text-sm text-slate-500">Breakdown by root category</p>

      {total === 0 ? (
        <div
          className="flex h-[280px] items-center
          justify-center text-sm text-slate-400"
        >
          No {type} data for this period.
        </div>
      ) : (
        <>
          <div className="relative mt-4 h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius="60%"
                  outerRadius="85%"
                  paddingAngle={2}
                  stroke="none"
                >
                  {data.map((item, index) => (
                    <Cell key={item.id} fill={colors[index % colors.length]} />
                  ))}
                </Pie>

                <Tooltip formatter={(value) => formatCurrency(Number(value))} />
              </PieChart>
            </ResponsiveContainer>

            <div
              className="pointer-events-none absolute
              inset-0 flex flex-col items-center justify-center"
            >
              <p className="text-xs text-slate-500">Total</p>

              <p className="text-lg font-bold text-slate-800">
                {formatCurrency(total)}
              </p>
            </div>
          </div>

          <div className="max-h-60 space-y-3 overflow-y-auto">
            {data.map((item, index) => (
              <div key={item.id} className="flex items-center gap-3">
                <span
                  className="h-3 w-3 shrink-0 rounded-full"
                  style={{
                    backgroundColor: colors[index % colors.length],
                  }}
                />

                <span
                  className="min-w-0 flex-1
                  break-words text-sm text-slate-600"
                >
                  {item.name}
                </span>

                <div className="text-right">
                  <p className="text-sm font-medium">
                    {formatCurrency(item.value)}
                  </p>

                  <p className="text-xs text-slate-400">
                    {((item.value / total) * 100).toFixed(1)}%
                  </p>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default CategoryDistribution;
