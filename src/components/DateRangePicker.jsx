const PRESET_OPTIONS = [
  { key: "7d", label: "Last 7d" },
  { key: "30d", label: "30d" },
  { key: "90d", label: "90d" },
  { key: "custom", label: "Custom" },
];

function DateRangePicker({
  preset,
  onPresetChange,
  customStartDate,
  customEndDate,
  onCustomStartChange,
  onCustomEndChange,
  minDate,
  maxDate,
}) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 md:p-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-base font-semibold md:text-lg">Date Range</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Filter campaign and trend metrics by range
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {PRESET_OPTIONS.map((option) => (
            <button
              key={option.key}
              type="button"
              onClick={() => onPresetChange(option.key)}
              className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
                preset === option.key
                  ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {preset === "custom" && (
        <div className="mt-4 grid gap-3 md:grid-cols-2 lg:max-w-xl">
          <label className="text-sm">
            <span className="mb-1 block text-slate-600 dark:text-slate-300">Start date</span>
            <input
              type="date"
              value={customStartDate}
              min={minDate}
              max={customEndDate}
              onChange={(event) => onCustomStartChange(event.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
            />
          </label>
          <label className="text-sm">
            <span className="mb-1 block text-slate-600 dark:text-slate-300">End date</span>
            <input
              type="date"
              value={customEndDate}
              min={customStartDate}
              max={maxDate}
              onChange={(event) => onCustomEndChange(event.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
            />
          </label>
        </div>
      )}
    </section>
  );
}

export default DateRangePicker;
