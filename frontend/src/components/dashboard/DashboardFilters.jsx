import { CalendarDays } from "lucide-react";

const periods = [
  { label: "All time", value: "all" },
  { label: "This month", value: "thisMonth" },
  { label: "Last month", value: "lastMonth" },
  { label: "This year", value: "thisYear" },
  { label: "Custom range", value: "custom" },
];

const DashboardFilters = ({
  period,
  onPeriodChange,
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
}) => {
  const invalidRange = startDate && endDate && startDate > endDate;

  return (
    <div
      className="space-y-4 rounded-xl border
      border-slate-200 bg-white p-4"
    >
      <div className="flex flex-wrap items-center gap-3">
        <div
          className="flex items-center gap-2
          text-sm font-medium text-slate-600"
        >
          <CalendarDays size={18} />
          Period
        </div>

        <div className="flex flex-wrap gap-2">
          {periods.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => onPeriodChange(item.value)}
              aria-pressed={period === item.value}
              className={`rounded-lg px-3 py-2
                text-sm font-medium transition-colors
                ${
                  period === item.value
                    ? "bg-emerald-600 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {period === "custom" && (
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="dashboard-start"
              className="mb-1 block text-sm font-medium"
            >
              Start date
            </label>

            <input
              id="dashboard-start"
              type="date"
              value={startDate}
              onChange={(e) => onStartDateChange(e.target.value)}
              className="w-full rounded-lg border
                border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="dashboard-end"
              className="mb-1 block text-sm font-medium"
            >
              End date
            </label>

            <input
              id="dashboard-end"
              type="date"
              value={endDate}
              onChange={(e) => onEndDateChange(e.target.value)}
              className="w-full rounded-lg border
                border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          {invalidRange && (
            <p className="text-sm text-red-600 sm:col-span-2">
              Start date cannot be after end date.
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default DashboardFilters;
