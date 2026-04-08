function KPICard({ title, value, icon: Icon, change, iconColor, loading = false }) {
  if (loading) {
    return (
      <div className="animate-pulse rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-3 h-4 w-24 rounded bg-slate-200 dark:bg-slate-700" />
        <div className="h-7 w-28 rounded bg-slate-200 dark:bg-slate-700" />
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-3 flex items-center justify-between">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500 dark:text-slate-400">
          {title}
        </p>
        <div className={`rounded-lg p-2 ${iconColor}`}>
          <Icon size={16} />
        </div>
      </div>
      <p className="text-2xl font-bold text-slate-900 dark:text-white">{value}</p>
      {change ? (
        <p className="mt-2 text-xs text-emerald-600 dark:text-emerald-400">{change}</p>
      ) : (
        <p className="mt-2 text-xs text-transparent">no change</p>
      )}
    </div>
  );
}

export default KPICard;
