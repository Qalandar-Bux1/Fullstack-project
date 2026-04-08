import { ArrowDownUp, Search, Trash2 } from "lucide-react";
import { useState } from "react";

const STATUS_BADGE = {
  active: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300",
  paused: "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300",
  ended: "bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300",
  draft: "bg-slate-100 text-slate-700 dark:bg-slate-700/30 dark:text-slate-300",
};

const COLUMNS = [
  ["name", "Campaign"],
  ["client", "Client"],
  ["status", "Status"],
  ["impressions", "Impressions"],
  ["clicks", "Clicks"],
  ["conversions", "Conversions"],
  ["spend", "Spend"],
  ["revenue", "Revenue"],
];

const numberFormatter = new Intl.NumberFormat("en-US");
const moneyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

function CampaignTable({
  campaigns,
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  sortConfig,
  onSort,
  loading,
  onDelete,
}) {
  const [deletingId, setDeletingId] = useState(null);

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this campaign?")) {
      setDeletingId(id);
      try {
        await onDelete(id);
      } finally {
        setDeletingId(null);
      }
    }
  };

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-md dark:border-slate-800 dark:bg-slate-900 md:p-5">
      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <h2 className="text-base font-semibold md:text-lg">Campaign Table</h2>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800">
            <Search size={15} className="text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Search campaign"
              className="w-48 bg-transparent outline-none placeholder:text-slate-400"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(event) => onStatusFilterChange(event.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
          >
            <option value="all">All status</option>
            <option value="active">Active</option>
            <option value="paused">Paused</option>
            <option value="ended">Ended</option>
            <option value="draft">Draft</option>
          </select>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-100 dark:bg-slate-800/70">
              <tr>
                {COLUMNS.map(([key, label]) => (
                  <th key={key} className="px-4 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-slate-600 dark:text-slate-300">
                    <button
                      type="button"
                      onClick={() => onSort(key)}
                      className="inline-flex items-center gap-1"
                    >
                      {label}
                      <ArrowDownUp size={13} className={sortConfig.key === key ? "text-sky-500" : "text-slate-400"} />
                    </button>
                  </th>
                ))}
                <th className="px-4 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-slate-600 dark:text-slate-300">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {loading &&
                Array.from({ length: 4 }).map((_, index) => (
                  <tr key={`loading-${index}`} className="animate-pulse">
                    <td colSpan={9} className="px-4 py-5">
                      <div className="h-4 w-full rounded bg-slate-200 dark:bg-slate-700" />
                    </td>
                  </tr>
                ))}

              {!loading &&
                campaigns.map((campaign) => (
                  <tr key={campaign.id} className="transition hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <td className="px-4 py-3">
                      <p className="font-semibold">{campaign.name}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{campaign.id}</p>
                    </td>
                    <td className="px-4 py-3">{campaign.client}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${STATUS_BADGE[campaign.status]}`}
                      >
                        {campaign.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">{numberFormatter.format(campaign.impressions)}</td>
                    <td className="px-4 py-3">{numberFormatter.format(campaign.clicks)}</td>
                    <td className="px-4 py-3">{numberFormatter.format(campaign.conversions)}</td>
                    <td className="px-4 py-3">{moneyFormatter.format(campaign.spend)}</td>
                    <td className="px-4 py-3">{moneyFormatter.format(campaign.revenue)}</td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => handleDelete(campaign.id)}
                        disabled={deletingId === campaign.id}
                        className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-500/20 disabled:opacity-50 disabled:cursor-not-allowed transition"
                        title="Delete campaign"
                      >
                        <Trash2 size={14} />
                        {deletingId === campaign.id ? "Deleting..." : "Delete"}
                      </button>
                    </td>
                  </tr>
                ))}

              {!loading && campaigns.length === 0 && (
                <tr>
                  <td colSpan={9} className="px-4 py-12 text-center">
                    <p className="text-base font-semibold text-slate-600 dark:text-slate-200">
                      No campaigns found
                    </p>
                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                      Try changing the search query or status filter.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

export default CampaignTable;
