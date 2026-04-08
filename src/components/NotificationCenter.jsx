import { Bell, CircleAlert } from "lucide-react";
import { useEffect, useRef, useState } from "react";

function NotificationCenter({ notifications, unreadCount, onMarkRead }) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    const handler = (event) => {
      if (!containerRef.current?.contains(event.target)) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="relative rounded-xl border border-slate-200 bg-white p-2 text-slate-600 shadow-sm transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
        aria-label="Toggle notifications"
      >
        <Bell size={17} />
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 inline-flex min-h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1.5 text-[11px] font-semibold text-white">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 z-30 mt-2 w-[22rem] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl dark:border-slate-700 dark:bg-slate-900">
          <div className="flex items-center justify-between border-b border-slate-200 px-3 py-2 dark:border-slate-700">
            <p className="text-sm font-semibold">Notifications</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">{unreadCount} unread</p>
          </div>

          <div className="max-h-80 overflow-y-auto">
            {notifications.length === 0 && (
              <div className="px-3 py-6 text-center text-sm text-slate-500 dark:text-slate-400">
                No alerts yet.
              </div>
            )}

            {notifications.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onMarkRead(item.id)}
                className={`w-full border-b border-slate-100 px-3 py-3 text-left transition hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/60 ${
                  item.is_read ? "opacity-80" : ""
                }`}
              >
                <div className="flex items-start gap-2">
                  <CircleAlert className="mt-0.5 h-4 w-4 text-amber-500" />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">
                      {item.campaign_name || "Campaign Alert"}
                    </p>
                    <p className="mt-0.5 text-sm text-slate-700 dark:text-slate-200">{item.message}</p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      {new Date(item.created_at).toLocaleString()}
                    </p>
                  </div>
                  {!item.is_read && (
                    <span className="mt-1 h-2.5 w-2.5 rounded-full bg-rose-500" aria-hidden="true" />
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default NotificationCenter;
