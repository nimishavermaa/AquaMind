import { motion } from "framer-motion";

export default function Header({
  analysis,
  selectedRegion,
  dashboardMeta,
  alertControl,
}) {
  const effectiveSourceMode = analysis?.source_mode || dashboardMeta.sourceMode || "mock";

  return (
    <div className="relative z-30 grid gap-5 xl:grid-cols-[minmax(0,1fr),300px]">
      <motion.section
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.05 }}
        className="glass-panel overflow-hidden p-6"
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-aqua-300/80">
              Real-time Marine Decision Intelligence
            </p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white lg:text-5xl">
              AquaMind Autonomous Ocean Decision Engine
            </h1>
            <p className="mt-4 max-w-3xl text-sm leading-7 text-slate-300 lg:text-base">
              A deployable command interface for marine regulators to assess pollution,
              biodiversity decline, and fishing pressure with confidence-backed response logic.
            </p>
          </div>

          <div className="rounded-[24px] border border-aqua-300/15 bg-white/[0.06] px-5 py-4 text-right">
            <p className="text-xs uppercase tracking-[0.28em] text-aqua-300/80">
              Focus Region
            </p>
            <p className="mt-2 text-lg font-semibold text-white">{selectedRegion.name}</p>
            <p className="mt-1 text-sm text-slate-300">
              Priority: {analysis?.decision?.priority || "Pending"}
            </p>
          </div>
        </div>
      </motion.section>

      <motion.section
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.12 }}
        className="glass-panel relative z-30 p-6"
      >
        <div className="flex items-start justify-between gap-3">
          <p className="text-xs uppercase tracking-[0.3em] text-aqua-300/80">System Status</p>
          {alertControl}
        </div>
        <div className="mt-5 grid gap-4">
          <div className="rounded-2xl border border-white/10 bg-slate-950/30 p-4">
            <p className="text-sm text-slate-400">Ocean telemetry</p>
            <p className="mt-2 text-2xl font-semibold text-white">
              {dashboardMeta.loading ? "Syncing" : "Live"}
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-slate-950/30 p-4">
            <p className="text-sm text-slate-400">Data mode</p>
            <p className="mt-2 text-2xl font-semibold text-white">
              {effectiveSourceMode.toUpperCase()}
            </p>
          </div>
        </div>
      </motion.section>
    </div>
  );
}
