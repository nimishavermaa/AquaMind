import { AnimatePresence, motion } from "framer-motion";

const toneClasses = {
  danger: "border-danger-400/20 bg-danger-400/15 text-rose-100",
  warning: "border-warning-400/20 bg-warning-400/15 text-amber-100",
  info: "border-aqua-400/20 bg-aqua-400/15 text-cyan-100",
};

export default function AlertCenter({ alerts, open, onToggle, onDismiss }) {
  return (
    <div className="relative z-40 w-full max-w-[180px]">
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-center justify-between rounded-2xl border border-white/10 bg-white/[0.04] px-3.5 py-3 text-left transition hover:border-aqua-300/25 hover:bg-white/[0.07]"
      >
        <div className="min-w-0">
          <p className="text-[11px] uppercase tracking-[0.24em] text-slate-400">Alerts</p>
          <p className="mt-1 text-sm font-medium text-white">Open center</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex h-8 min-w-8 items-center justify-center rounded-full bg-aqua-300/15 px-2 text-xs font-semibold text-cyan-100">
            {alerts.length}
          </span>
          <span className="text-xs text-slate-400">{open ? "Close" : "View"}</span>
        </div>
      </button>

      <AnimatePresence>
        {open ? (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="absolute right-0 top-[calc(100%+0.75rem)] z-[80] w-[min(360px,calc(100vw-2rem))] max-w-[calc(100vw-2rem)] rounded-[28px] border border-white/10 bg-slate-950/95 p-4 shadow-[0_24px_80px_rgba(0,0,0,0.35)] backdrop-blur-xl"
          >
            <div className="mb-3 flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.28em] text-aqua-300/80">
                  Alert Center
                </p>
                <h3 className="mt-2 text-lg font-semibold text-white">
                  Active notifications
                </h3>
              </div>
              <button
                type="button"
                onClick={onToggle}
                className="rounded-full border border-white/10 px-3 py-1 text-xs text-slate-300 transition hover:bg-white/[0.06]"
              >
                Close
              </button>
            </div>

            <div className="max-h-[360px] space-y-3 overflow-y-auto pr-1">
              {alerts.length === 0 ? (
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-5 text-sm text-slate-400">
                  No active alerts.
                </div>
              ) : (
                alerts.map((alert) => (
                  <div
                    key={alert.id}
                    className={`rounded-2xl border px-4 py-4 ${toneClasses[alert.tone] || toneClasses.info}`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-xs uppercase tracking-[0.24em] opacity-70">
                          Alert
                        </p>
                        <p className="mt-2 text-sm leading-6">{alert.message}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onDismiss(alert.id)}
                        className="rounded-full border border-white/10 px-2.5 py-1 text-xs text-white/80 transition hover:bg-white/10"
                      >
                        Dismiss
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
