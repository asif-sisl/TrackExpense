const StatCard = ({
  title,
  value,
  icon: Icon,
  description,
  color = "bg-primary-50 text-primary-600",
}) => {
  return (
    <div
      className="rounded-xl border
      border-slate-200 bg-white p-5"
    >
      <div
        className="flex items-center
        justify-between gap-3"
      >
        <p
          className="text-sm font-medium
          text-slate-500"
        >
          {title}
        </p>

        {Icon && (
          <div className={`rounded-lg p-3 ${color}`}>
            <Icon size={22} />
          </div>
        )}
      </div>

      <h2
        className="mt-4 text-2xl font-bold
        tracking-tight text-slate-900"
      >
        {value}
      </h2>

      {description && (
        <p className="mt-2 text-xs text-slate-400">{description}</p>
      )}
    </div>
  );
};

export default StatCard;
