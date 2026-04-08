import {
  BarChart3,
  Building2,
  Megaphone,
  Settings,
  Sparkles,
  X,
} from "lucide-react";

const NAV_ITEMS = [
  { key: "clients", label: "Clients", icon: Building2 },
  { key: "campaigns", label: "Campaigns", icon: Megaphone },
  { key: "brief", label: "Creative Brief AI", icon: Sparkles },
  { key: "settings", label: "Settings", icon: Settings },
];

function Sidebar({
  clients,
  selectedClient,
  onSelectClient,
  activeNav,
  onSelectNav,
  isOpen,
  onClose,
}) {
  const SidebarContent = ({ mobile = false }) => (
    <>
      <div className="mb-8 flex items-center justify-between lg:mt-2">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-cyan-500/20 p-2 text-cyan-300">
            <BarChart3 size={18} />
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Agency</p>
            <p className="text-lg font-semibold">Campaign Hub</p>
          </div>
        </div>
        {mobile && (
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-300 transition hover:bg-slate-800"
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        )}
      </div>

      <nav className="mb-8 space-y-2 rounded-2xl border border-slate-700/70 bg-slate-950/50 p-2">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeNav === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => {
                onSelectNav(item.key);
                if (mobile) onClose();
              }}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                isActive
                  ? "bg-cyan-500/20 text-cyan-200"
                  : "text-slate-300 hover:bg-slate-800 hover:text-white"
              }`}
            >
              <Icon size={16} />
              {item.label}
            </button>
          );
        })}
      </nav>

      <div className="rounded-2xl border border-slate-700/70 bg-slate-950/50 p-3">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
          Clients
        </p>
        <div className="max-h-[48vh] space-y-1.5 overflow-auto pr-1">
          <button
            type="button"
            onClick={() => {
              onSelectClient("All Clients");
              if (mobile) onClose();
            }}
            className={`w-full rounded-lg px-3 py-2 text-left text-sm transition ${
              selectedClient === "All Clients"
                ? "bg-white/10 text-white"
                : "text-slate-300 hover:bg-slate-800"
            }`}
          >
            All Clients
          </button>
          {clients.map((client) => (
            <button
              key={client}
              type="button"
              onClick={() => {
                onSelectClient(client);
                if (mobile) onClose();
              }}
              className={`w-full rounded-lg px-3 py-2 text-left text-sm transition ${
                selectedClient === client
                  ? "bg-white/10 text-white"
                  : "text-slate-300 hover:bg-slate-800"
              }`}
            >
              {client}
            </button>
          ))}
        </div>
      </div>
    </>
  );

  return (
    <>
      <div
        className={`fixed inset-0 z-30 bg-slate-950/60 transition-opacity duration-300 md:hidden ${
          isOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        onClick={onClose}
      />

      <aside
        className={`fixed inset-y-0 left-0 z-40 w-72 transform bg-gray-900 p-5 text-slate-100 shadow-2xl transition-transform duration-300 md:hidden ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <SidebarContent mobile />
      </aside>

      <aside className="sticky top-0 hidden h-screen w-full bg-gray-900 p-5 text-slate-100 md:block">
        <SidebarContent />
      </aside>
    </>
  );
}

export default Sidebar;
