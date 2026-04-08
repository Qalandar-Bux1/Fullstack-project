import { Menu, Search } from "lucide-react";
import DarkModeToggle from "./DarkModeToggle";
import NotificationCenter from "./NotificationCenter";

const TITLES = {
  campaigns: "Campaign Dashboard",
  brief: "AI Creative Brief Builder",
  clients: "Client Overview",
  settings: "Workspace Settings",
};

function Header({
  isDark,
  onToggleTheme,
  onOpenSidebar,
  activeNav,
  notifications,
  unreadCount,
  onMarkNotificationRead,
}) {
  const title = TITLES[activeNav] || "Campaign Dashboard";

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200/70 bg-white/80 backdrop-blur dark:border-slate-800 dark:bg-slate-950/75">
      <div className="flex h-16 items-center justify-between px-4 md:h-18 md:px-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenSidebar}
            className="rounded-lg p-2 text-slate-600 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 lg:hidden"
            aria-label="Open sidebar"
          >
            <Menu size={18} />
          </button>
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Performance</p>
            <h1 className="text-base font-semibold md:text-lg">{title}</h1>
          </div>
        </div>

        <div className="flex items-center gap-2 md:gap-3">
          <div className="hidden items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-500 shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400 md:flex">
            <Search size={15} />
            <span>Search campaigns</span>
          </div>
          <NotificationCenter
            notifications={notifications}
            unreadCount={unreadCount}
            onMarkRead={onMarkNotificationRead}
          />
          <DarkModeToggle isDark={isDark} onToggle={onToggleTheme} />
        </div>
      </div>
    </header>
  );
}

export default Header;
