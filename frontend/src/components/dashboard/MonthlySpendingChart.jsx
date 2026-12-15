import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import { BarChart3 } from "lucide-react";

import { formatCurrency } from "../../utils/formatters";

const MonthlySpendingChart = ({ data = [], months, onMonthsChange }) => {
  return (
    <section
      className="rounded-xl border
      border-slate-200 bg-white p-5"
    >
      <div
        className="mb-6 flex flex-wrap
        items-center justify-between gap-3"
      >
        <div>
          <div className="flex items-center gap-2">
            <BarChart3 size={20} className="text-primary-600" />

            <h2
              className="font-semibold
              text-slate-800"
            >
              Monthly spending
            </h2>
          </div>

          <p className="mt-1 text-sm text-slate-500">Spending over time</p>
        </div>

        <select
          value={months}
          onChange={(event) => onMonthsChange(Number(event.target.value))}
          aria-label="Monthly chart period"
          className="rounded-lg border
            border-slate-300 px-3 py-2
            text-sm text-slate-600 outline-none"
        >
          <option value={6}>Last 6 months</option>
          <option value={12}>Last 12 months</option>
        </select>
      </div>

      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{
              top: 10,
              right: 10,
              left: 0,
              bottom: 5,
            }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#e2e8f0"
            />

            <XAxis
              dataKey="month"
              tick={{ fontSize: 12, fill: "#64748b" }}
              axisLine={false}
              tickLine={false}
            />

            <YAxis
              tick={{ fontSize: 12, fill: "#64748b" }}
              axisLine={false}
              tickLine={false}
              width={65}
              tickFormatter={(value) =>
                `₹${new Intl.NumberFormat("en-IN", {
                  notation: "compact",
                }).format(value)}`
              }
            />

            <Tooltip
              formatter={(value) => [formatCurrency(value), "Spending"]}
              cursor={{ fill: "#f1f5f9" }}
              contentStyle={{
                borderRadius: "10px",
                border: "1px solid #e2e8f0",
              }}
            />

            <Bar
              dataKey="amount"
              fill="#059669"
              radius={[6, 6, 0, 0]}
              maxBarSize={45}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
};

export default MonthlySpendingChart;
