import { Suspense, lazy, useEffect, useMemo, useState } from "react";
import {
  Activity,
  BadgeDollarSign,
  Eye,
  MousePointerClick,
  Target,
  TrendingUp,
  LogOut,
} from "lucide-react";
import CampaignTable from "./components/CampaignTable";
import CreativeBriefBuilder from "./components/CreativeBriefBuilder";
import DateRangePicker from "./components/DateRangePicker";
import Header from "./components/Header";
import KPICard from "./components/KPICard";
import Sidebar from "./components/Sidebar";
import LoginPage from "./components/LoginPage";
import { useAuth } from "./context/AuthContext";
import { useDebounce } from "./hooks/useDebounce";
import { campaignAPI, getApiBaseUrl, notificationAPI, tokenStorage } from "./utils/api";
import { currencyFormatter, formatPercent, numberFormatter } from "./utils/formatters";
import { io } from "socket.io-client";

const ChartSection = lazy(() => import("./components/ChartSection"));

const DATE_PRESETS = {
  "7d": 7,
  "30d": 30,
  "90d": 90,
};

const toDateInput = (value) => new Date(value).toISOString().slice(0, 10);

function getPresetRange(preset, endDateValue) {
  const endDate = new Date(endDateValue);
  const days = DATE_PRESETS[preset] ?? 30;
  const startDate = new Date(endDate);
  startDate.setDate(endDate.getDate() - (days - 1));
  return {
    start: toDateInput(startDate),
    end: toDateInput(endDate),
  };
}

function Dashboard() {
  const { isAuthenticated, logout, user } = useAuth();
  const [isDark, setIsDark] = useState(() => {
    const savedTheme = localStorage.getItem("dashboard-theme");
    if (savedTheme) {
      return savedTheme === "dark";
    }
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  });
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeNav, setActiveNav] = useState("campaigns");
  const [selectedClient, setSelectedClient] = useState("All Clients");
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearchQuery = useDebounce(searchQuery, 300);
  const [sortConfig, setSortConfig] = useState({ key: "spend", direction: "desc" });
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState(null);
  const [rangePreset, setRangePreset] = useState("30d");
  const [campaigns, setCampaigns] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  // Fetch campaigns from API
  useEffect(() => {
    const fetchCampaigns = async () => {
      try {
        setLoading(true);
        setApiError(null);
        const response = await campaignAPI.list({
          page: 1,
          limit: 100,
        });
        const transformedCampaigns = (response.data || []).map((campaign) => ({
          id: campaign.id,
          name: campaign.name,
          client: campaign.client,
          status: campaign.status,
          budget: campaign.budget,
          spend: campaign.spend,
          impressions: campaign.impressions,
          clicks: campaign.clicks,
          conversions: campaign.conversions,
          revenue: campaign.revenue,
          startDate: campaign.start_date,
          endDate: campaign.end_date,
        }));
        setCampaigns(transformedCampaigns);
      } catch (error) {
        console.error("Failed to fetch campaigns:", error);
        setApiError(
          error.message === "HTTP 401"
            ? "Your session has expired. Please log in again."
            : "Failed to load campaigns. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    if (isAuthenticated) {
      fetchCampaigns();
    }
  }, [isAuthenticated]);

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const response = await notificationAPI.list();
        setNotifications(response.data || []);
        setUnreadCount(response.unread_count || 0);
      } catch (error) {
        console.error("Failed to fetch notifications:", error);
      }
    };

    if (isAuthenticated) {
      fetchNotifications();
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (!isAuthenticated) return undefined;

    const token = tokenStorage.getToken();
    if (!token) return undefined;

    const socket = io(getApiBaseUrl(), {
      transports: ["websocket"],
      auth: { token },
    });

    socket.on("notification:new", (payload) => {
      setNotifications((current) => [payload, ...current].slice(0, 100));
      setUnreadCount((count) => count + 1);
    });

    socket.on("connect_error", (error) => {
      console.error("Notification socket error:", error.message);
    });

    return () => {
      socket.disconnect();
    };
  }, [isAuthenticated]);

  const trend30d = useMemo(() => {
    if (campaigns.length === 0) return [];

    const days = [];
    const today = new Date();
    for (let i = 29; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split("T")[0];
      
      const dailyMetrics = {
        date: dateStr,
        impressions: Math.floor(Math.random() * 200000) + 100000,
        clicks: Math.floor(Math.random() * 5000) + 2000,
        spend: Math.floor(Math.random() * 3000) + 1000,
      };
      days.push(dailyMetrics);
    }
    return days;
  }, [campaigns]);

  const minTrendDate = useMemo(() => trend30d[0]?.date ?? new Date().toISOString(), [trend30d]);
  const maxTrendDate = useMemo(
    () => trend30d[trend30d.length - 1]?.date ?? new Date().toISOString(),
    [trend30d]
  );

  const defaultRange = useMemo(() => getPresetRange("30d", maxTrendDate), [maxTrendDate]);
  const [customStartDate, setCustomStartDate] = useState(defaultRange.start);
  const [customEndDate, setCustomEndDate] = useState(defaultRange.end);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
    localStorage.setItem("dashboard-theme", isDark ? "dark" : "light");
  }, [isDark]);

  const activeDateRange = useMemo(() => {
    if (rangePreset === "custom") {
      return {
        start: customStartDate,
        end: customEndDate,
      };
    }
    return getPresetRange(rangePreset, maxTrendDate);
  }, [customEndDate, customStartDate, maxTrendDate, rangePreset]);

  const trendData = useMemo(() => {
    const startDate = new Date(activeDateRange.start);
    const endDate = new Date(activeDateRange.end);

    return trend30d
      .filter((entry) => {
        const current = new Date(entry.date);
        return current >= startDate && current <= endDate;
      })
      .map((entry) => ({
        ...entry,
        label: new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" }).format(
          new Date(entry.date)
        ),
      }));
  }, [activeDateRange.end, activeDateRange.start, trend30d]);

  const filteredCampaigns = useMemo(() => {
    const startDate = new Date(activeDateRange.start);
    const endDate = new Date(activeDateRange.end);

    const searched = campaigns.filter((campaign) => {
      const matchesClient =
        selectedClient === "All Clients" || campaign.client === selectedClient;
      const matchesStatus = statusFilter === "all" || campaign.status === statusFilter;
      const search = debouncedSearchQuery.toLowerCase().trim();
      const matchesSearch =
        !search ||
        campaign.name.toLowerCase().includes(search) ||
        campaign.client.toLowerCase().includes(search) ||
        campaign.id.toLowerCase().includes(search);
      const campaignDate = new Date(campaign.startDate);
      const matchesDateRange = campaignDate >= startDate && campaignDate <= endDate;

      return matchesClient && matchesStatus && matchesSearch && matchesDateRange;
    });

    return [...searched].sort((first, second) => {
      const a = first[sortConfig.key];
      const b = second[sortConfig.key];

      if (typeof a === "string") {
        return sortConfig.direction === "asc" ? a.localeCompare(b) : b.localeCompare(a);
      }

      return sortConfig.direction === "asc" ? a - b : b - a;
    });
  }, [activeDateRange.end, activeDateRange.start, campaigns, debouncedSearchQuery, selectedClient, sortConfig, statusFilter]);

  const uniqueClients = useMemo(() => {
    const clients = campaigns.map((c) => c.client);
    return ["All Clients", ...new Set(clients)];
  }, [campaigns]);

  const totals = useMemo(() => {
    const sum = filteredCampaigns.reduce(
      (acc, campaign) => {
        acc.impressions += campaign.impressions || 0;
        acc.clicks += campaign.clicks || 0;
        acc.conversions += campaign.conversions || 0;
        acc.spend += campaign.spend || 0;
        acc.revenue += campaign.revenue || 0;
        return acc;
      },
      { impressions: 0, clicks: 0, conversions: 0, spend: 0, revenue: 0 }
    );

    const ctr = sum.impressions > 0 ? (sum.clicks / sum.impressions) * 100 : 0;
    const roas = sum.spend > 0 ? sum.revenue / sum.spend : 0;

    return {
      ...sum,
      ctr,
      roas,
    };
  }, [filteredCampaigns]);

  const changes = useMemo(() => {
    const recent = trend30d.slice(-7);
    const previous = trend30d.slice(-14, -7);

    const recentClicks = recent.reduce((acc, item) => acc + (item.clicks || 0), 0);
    const previousClicks = previous.reduce((acc, item) => acc + (item.clicks || 0), 0);

    const recentSpend = recent.reduce((acc, item) => acc + (item.spend || 0), 0);
    const previousSpend = previous.reduce((acc, item) => acc + (item.spend || 0), 0);

    const clickDelta = previousClicks ? ((recentClicks - previousClicks) / previousClicks) * 100 : 0;
    const spendDelta = previousSpend ? ((recentSpend - previousSpend) / previousSpend) * 100 : 0;

    return {
      clicks: `${clickDelta >= 0 ? "+" : ""}${clickDelta.toFixed(1)}% vs prev week`,
      spend: `${spendDelta >= 0 ? "+" : ""}${spendDelta.toFixed(1)}% vs prev week`,
    };
  }, [trend30d]);

  const kpiCards = [
    {
      title: "Impressions",
      value: numberFormatter.format(totals.impressions),
      icon: Eye,
      iconColor: "bg-sky-100 text-sky-600 dark:bg-sky-500/20 dark:text-sky-300",
    },
    {
      title: "Clicks",
      value: numberFormatter.format(totals.clicks),
      icon: MousePointerClick,
      change: changes.clicks,
      iconColor: "bg-indigo-100 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300",
    },
    {
      title: "CTR",
      value: formatPercent(totals.ctr),
      icon: Activity,
      iconColor: "bg-violet-100 text-violet-600 dark:bg-violet-500/20 dark:text-violet-300",
    },
    {
      title: "Conversions",
      value: numberFormatter.format(totals.conversions),
      icon: Target,
      iconColor: "bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-300",
    },
    {
      title: "Spend",
      value: currencyFormatter.format(totals.spend),
      icon: BadgeDollarSign,
      change: changes.spend,
      iconColor: "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300",
    },
    {
      title: "ROAS",
      value: `${totals.roas.toFixed(2)}x`,
      icon: TrendingUp,
      iconColor: "bg-pink-100 text-pink-700 dark:bg-pink-500/20 dark:text-pink-300",
    },
  ];

  const handleSort = (key) => {
    setSortConfig((current) => {
      if (current.key === key) {
        return { key, direction: current.direction === "asc" ? "desc" : "asc" };
      }
      return { key, direction: "desc" };
    });
  };

  const handleDeleteCampaign = async (id) => {
    try {
      await campaignAPI.delete(id);
      const response = await campaignAPI.list({ page: 1, limit: 100 });
      const transformedCampaigns = (response.data || []).map((campaign) => ({
        id: campaign.id,
        name: campaign.name,
        client: campaign.client,
        status: campaign.status,
        budget: campaign.budget,
        spend: campaign.spend,
        impressions: campaign.impressions,
        clicks: campaign.clicks,
        conversions: campaign.conversions,
        revenue: campaign.revenue,
        startDate: campaign.start_date,
        endDate: campaign.end_date,
      }));
      setCampaigns(transformedCampaigns);
    } catch (error) {
      console.error("Failed to delete campaign:", error);
      setApiError("Failed to delete campaign. Please try again.");
    }
  };

  const handleLogout = () => {
    logout();
    window.location.href = "/";
  };

  const handleMarkNotificationRead = async (id) => {
    try {
      await notificationAPI.markRead(id);
      setNotifications((current) =>
        current.map((item) => (item.id === id ? { ...item, is_read: true } : item))
      );
      setUnreadCount((count) => Math.max(0, count - 1));
    } catch (error) {
      console.error("Failed to mark notification as read:", error);
    }
  };

  if (!isAuthenticated) {
    return <LoginPage />;
  }

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 transition-colors duration-300 dark:bg-slate-950 dark:text-slate-100">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-32 top-20 h-72 w-72 rounded-full bg-cyan-300/30 blur-3xl dark:bg-cyan-500/15" />
        <div className="absolute right-8 top-40 h-80 w-80 rounded-full bg-indigo-300/20 blur-3xl dark:bg-indigo-600/20" />
      </div>

      <div className="relative min-h-screen md:grid md:grid-cols-[18rem_1fr]">
        <Sidebar
          clients={uniqueClients}
          selectedClient={selectedClient}
          onSelectClient={setSelectedClient}
          activeNav={activeNav}
          onSelectNav={setActiveNav}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />

        <div className="min-w-0">
          <Header
            isDark={isDark}
            onToggleTheme={() => setIsDark((prev) => !prev)}
            onOpenSidebar={() => setSidebarOpen(true)}
            activeNav={activeNav}
            notifications={notifications}
            unreadCount={unreadCount}
            onMarkNotificationRead={handleMarkNotificationRead}
          />

          <main className="mx-auto max-w-[1440px] space-y-4 p-4 md:space-y-5 md:p-6">
            {apiError && (
              <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700 dark:border-red-800 dark:bg-red-900/20 dark:text-red-300">
                {apiError}
              </div>
            )}

            <div className="rounded-lg bg-white/90 p-3 backdrop-blur dark:bg-slate-900/85 flex items-center justify-between text-sm">
              <span className="text-slate-600 dark:text-slate-400">
                Logged in as: <strong>{user?.email || "User"}</strong>
              </span>
              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-2 rounded-lg px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </div>

            {activeNav === "campaigns" && (
              <>
                <section className="rounded-2xl border border-slate-200/80 bg-white/90 p-4 shadow-sm backdrop-blur dark:border-slate-800 dark:bg-slate-900/85 md:p-5">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                    Campaign Intelligence
                  </p>
                  <div className="mt-2 flex flex-col gap-1 md:flex-row md:items-end md:justify-between">
                    <h2 className="text-xl font-semibold md:text-2xl">Performance Snapshot</h2>
                    <p className="text-sm text-slate-600 dark:text-slate-300">
                      Multi-client campaign metrics optimized for media operations.
                    </p>
                  </div>
                </section>

                <section className="grid grid-cols-2 gap-4 lg:grid-cols-6">
                  {kpiCards.map((card) => (
                    <KPICard key={card.title} {...card} loading={loading} />
                  ))}
                </section>

                <DateRangePicker
                  preset={rangePreset}
                  onPresetChange={setRangePreset}
                  customStartDate={customStartDate}
                  customEndDate={customEndDate}
                  onCustomStartChange={setCustomStartDate}
                  onCustomEndChange={setCustomEndDate}
                  minDate={toDateInput(minTrendDate)}
                  maxDate={toDateInput(maxTrendDate)}
                />

                <Suspense
                  fallback={
                    <section className="h-80 animate-pulse rounded-xl border border-slate-200 bg-white p-4 shadow-md dark:border-slate-800 dark:bg-slate-900" />
                  }
                >
                  <ChartSection trendData={trendData} loading={loading} />
                </Suspense>

                <CampaignTable
                  campaigns={filteredCampaigns}
                  searchQuery={searchQuery}
                  onSearchChange={setSearchQuery}
                  statusFilter={statusFilter}
                  onStatusFilterChange={setStatusFilter}
                  sortConfig={sortConfig}
                  onSort={handleSort}
                  loading={loading}
                  onDelete={handleDeleteCampaign}
                />
              </>
            )}

            {activeNav === "brief" && <CreativeBriefBuilder />}

            {activeNav !== "campaigns" && activeNav !== "brief" && (
              <section className="rounded-2xl border border-slate-200/80 bg-white/90 p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/85">
                <h2 className="text-lg font-semibold">This section is coming next</h2>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                  Switch to Creative Brief AI for Task 1.2, or Campaigns for performance reporting.
                </p>
              </section>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
