import { motion } from "framer-motion";

const navItems = ["Dashboard", "Analytics", "Ecosystem", "Alerts", "Upload Data"];

export default function Sidebar({
  activeNav,
  onNavigate,
  selectedRegion,
  open,
  onToggle,
}) {
  return (
    <motion.aside
      animate={{ width: open ? 288 : 88 }}
      transition={{ duration: 0.28, ease: "easeOut" }}
      className="hidden min-h-screen border-r border-white/10 bg-slate-950/50 px-4 py-5 backdrop-blur-xl lg:block"
    >
      <div className="flex h-full flex-col">
        <div className="mb-8 flex items-center justify-between">
          <div className={`${open ? "opacity-100" : "opacity-0"} transition-opacity`}>
            <p className="text-xs uppercase tracking-[0.32em] text-aqua-300/80">
              AquaMind
            </p>
            <h1 className="text-xl font-semibold text-white">
              Autonomous Ocean Decision Engine
            </h1>
          </div>
          <button
            type="button"
            onClick={onToggle}
            className="rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-200 transition hover:scale-105 hover:bg-white/10"
          >
            {open ? "Hide" : "Show"}
          </button>
        </div>

        <nav className="space-y-2">
          {navItems.map((item) => {
            const isActive = item === activeNav;
            return (
              <button
                key={item}
                type="button"
                onClick={() => onNavigate(item)}
                className={`flex w-full items-center rounded-2xl px-4 py-3 text-left transition ${
                  isActive
                    ? "bg-aqua-400/15 text-white ocean-ring"
                    : "text-slate-300 hover:bg-white/[0.06] hover:text-white"
                }`}
              >
                <span className="mr-3 text-aqua-300">{isActive ? "●" : "○"}</span>
                {open ? <span>{item}</span> : null}
              </button>
            );
          })}
        </nav>

        <div className="mt-auto glass-panel p-4">
          <p className="text-xs uppercase tracking-[0.3em] text-aqua-300/80">
            Active Region
          </p>
          <h2 className="mt-3 text-lg font-semibold text-white">{selectedRegion.name}</h2>
          <p className="mt-2 text-sm leading-6 text-slate-300">
            {selectedRegion.ecosystem_indicator || "Regional baseline intelligence loaded."}
          </p>
        </div>
      </div>
    </motion.aside>
  );
}
