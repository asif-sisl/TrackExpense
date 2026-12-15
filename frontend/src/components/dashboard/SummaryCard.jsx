const colors = {
  green: {
    icon: "bg-emerald-50 text-emerald-600",
    value: "text-emerald-600",
  },

  red: {
    icon: "bg-red-50 text-red-600",
    value: "text-red-600",
  },

  blue: {
    icon: "bg-blue-50 text-blue-600",
    value: "text-blue-600",
  },

  purple: {
    icon: "bg-violet-50 text-violet-600",
    value: "text-violet-600",
  },
};

const SummaryCard = ({
  title,
  value,
  subtitle,
  icon: Icon,
  color = "blue",
}) => {
  const theme = colors[color] || colors.blue;

  return (
    <div
      className="min-w-0 rounded-xl border
      border-slate-200 bg-white p-5 shadow-sm"
    >
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">{title}</p>

        <div className={`rounded-lg p-3 ${theme.icon}`}>
          <Icon size={22} />
        </div>
      </div>

      <h2
        className={`mt-4 break-words text-2xl
        font-bold ${theme.value}`}
      >
        {value}
      </h2>

      {subtitle && <p className="mt-2 text-xs text-slate-500">{subtitle}</p>}
    </div>
  );
};

export default SummaryCard;
