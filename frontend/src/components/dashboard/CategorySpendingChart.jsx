import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";

import { PieChart as PieChartIcon } from "lucide-react";

import { CHART_COLORS } from "../../utils/dashboardUtils";

import { formatCurrency } from "../../utils/formatters";

const CategorySpendingChart = ({ data = [] }) => {
  const total =
    data.reduce((sum, category) => sum + Math.round(category.amount * 100), 0) /
    100;

  return (
    <section
      className="rounded-xl border
      border-slate-200 bg-white p-5"
    >
      <div className="flex items-center gap-2">
        <PieChartIcon size={20} className="text-primary-600" />

        <h2 className="font-semibold text-slate-800">Spending by category</h2>
      </div>

      <p className="mt-1 text-sm text-slate-500">
        Distribution across root categories
      </p>

      {data.length === 0 ? (
        <div
          className="flex h-72 flex-col
          items-center justify-center"
        >
          <PieChartIcon size={48} className="text-slate-200" />

          <p className="mt-4 text-sm text-slate-500">
            No spending data available
          </p>
        </div>
      ) : (
        <>
          <div className="relative h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  dataKey="amount"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius="58%"
                  outerRadius="80%"
                  paddingAngle={2}
                  stroke="none"
                >
                  {data.map((category, index) => (
                    <Cell
                      key={category.id}
                      fill={CHART_COLORS[index % CHART_COLORS.length]}
                    />
                  ))}
                </Pie>

                <Tooltip formatter={(value) => formatCurrency(value)} />
              </PieChart>
            </ResponsiveContainer>

            <div
              className="pointer-events-none
              absolute inset-0 flex flex-col
              items-center justify-center"
            >
              <p className="text-xs text-slate-500">Total spending</p>

              <p
                className="mt-1 text-lg font-bold
                text-slate-900"
              >
                {formatCurrency(total)}
              </p>
            </div>
          </div>

          {/* Custom legend */}
          <div
            className="max-h-56 space-y-3
            overflow-y-auto"
          >
            {data.map((category, index) => {
              const percentage = total ? (category.amount / total) * 100 : 0;

              return (
                <div key={category.id} className="flex items-center gap-3">
                  <div
                    className="h-3 w-3 shrink-0
                      rounded-sm"
                    style={{
                      backgroundColor:
                        CHART_COLORS[index % CHART_COLORS.length],
                    }}
                  />

                  <div className="min-w-0 flex-1">
                    <p
                      className="truncate text-sm
                      font-medium text-slate-700"
                    >
                      {category.name}
                    </p>

                    <p
                      className="text-xs
                      text-slate-400"
                    >
                      {category.transactions} transactions
                    </p>
                  </div>

                  <div className="text-right">
                    <p
                      className="text-sm font-semibold
                      text-slate-800"
                    >
                      {formatCurrency(category.amount)}
                    </p>

                    <p className="text-xs text-slate-500">
                      {percentage.toFixed(1)}%
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
};

export default CategorySpendingChart;
