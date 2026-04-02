import { motion } from "framer-motion";
import ImageUploadCard from "./ImageUploadCard";

function FloatingNumberInput({ label, hint, value, onChange, type = "number" }) {
  return (
    <label className="relative block">
      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="peer h-16 w-full rounded-2xl border border-white/10 bg-slate-950/35 px-4 pb-3 pt-7 text-white outline-none transition focus:border-aqua-300/50 focus:bg-slate-950/60"
        placeholder=" "
      />
      <span className="pointer-events-none absolute left-4 top-3 text-xs uppercase tracking-[0.24em] text-slate-400 transition peer-focus:text-aqua-300">
        {label}
      </span>
      <span className="mt-2 block text-xs text-slate-500">{hint}</span>
    </label>
  );
}

export default function ControlPanel({
  formState,
  uploadState,
  isAnalyzing,
  onFieldChange,
  onMetricChange,
  onAnalyze,
  onImageUpload,
  uploadRef,
}) {
  return (
    <motion.section
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.45, delay: 0.08 }}
      className="glass-panel p-5"
    >
      <div className="mb-5">
        <p className="text-xs uppercase tracking-[0.32em] text-aqua-300/80">Mission Inputs</p>
        <h2 className="mt-3 text-2xl font-semibold text-white">Regional control panel</h2>
        <p className="mt-2 text-sm leading-6 text-slate-300">
          Adjust environmental indicators, enrich the AI context with an image, and
          trigger a coordinated marine response analysis.
        </p>
      </div>

      <div className="space-y-4">
        <FloatingNumberInput
          label="Region"
          hint="Authority reporting label"
          value={formState.region}
          type="text"
          onChange={(value) => onFieldChange("region", value)}
        />

        <div className="rounded-[24px] border border-white/10 bg-slate-950/35 p-4">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.28em] text-slate-400">
                User Pollution Reports
              </p>
              <p className="mt-1 text-sm text-slate-300">Report intensity used in weighted scoring</p>
            </div>
            <motion.div
              key={formState.pollution_score}
              initial={{ scale: 0.9, opacity: 0.6 }}
              animate={{ scale: 1, opacity: 1 }}
              className="rounded-full border border-aqua-300/25 bg-aqua-300/10 px-3 py-1 text-sm font-semibold text-aqua-200"
            >
              {formState.pollution_score}
            </motion.div>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            value={formState.pollution_score}
            onChange={(event) => onFieldChange("pollution_score", event.target.value)}
            className="h-2 w-full cursor-pointer appearance-none rounded-full bg-white/10 accent-[#4dd7d1]"
          />
        </div>

        <FloatingNumberInput
          label="Species Count"
          hint="Current species sightings observed in region"
          value={formState.species_count}
          onChange={(value) => onFieldChange("species_count", value)}
        />

        <div className="rounded-[24px] border border-white/10 bg-slate-950/35 p-4">
          <p className="text-xs uppercase tracking-[0.28em] text-slate-400">
            Decline Rate
          </p>
          <div className="mt-3 flex items-center justify-between gap-3">
            <div>
              <p className="text-lg font-semibold text-white">Calculated by AquaMind</p>
              <p className="mt-1 text-sm text-slate-300">
                Derived from GBIF baseline, historical trends, current sightings, and
                environmental stress.
              </p>
            </div>
            <div className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-sm font-medium text-cyan-100">
              Auto
            </div>
          </div>
        </div>

        <label className="block rounded-[24px] border border-white/10 bg-slate-950/35 p-4">
          <span className="text-xs uppercase tracking-[0.28em] text-slate-400">
            Fishing Activity
          </span>
          <select
            value={formState.fishing_activity_level}
            onChange={(event) =>
              onFieldChange("fishing_activity_level", event.target.value)
            }
            className="mt-3 h-14 w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 text-white outline-none transition focus:border-aqua-300/50"
          >
            <option value="LOW">LOW</option>
            <option value="MEDIUM">MEDIUM</option>
            <option value="HIGH">HIGH</option>
          </select>
        </label>

        <div className="rounded-[24px] border border-white/10 bg-slate-950/35 p-4">
          <p className="text-xs uppercase tracking-[0.28em] text-slate-400">
            Pollution Metrics
          </p>
          <p className="mt-2 text-sm leading-6 text-slate-300">
            Nutrient and contaminant indicators used to sharpen the pollution inference model.
          </p>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <FloatingNumberInput
              label="Nitrogen"
              hint="mg/L equivalent"
              value={formState.pollution_metrics.nitrogen_level}
              onChange={(value) => onMetricChange("nitrogen_level", value)}
            />
            <FloatingNumberInput
              label="Phosphorus"
              hint="mg/L equivalent"
              value={formState.pollution_metrics.phosphorus_level}
              onChange={(value) => onMetricChange("phosphorus_level", value)}
            />
            <FloatingNumberInput
              label="Microplastics"
              hint="particles per m3"
              value={formState.pollution_metrics.microplastics}
              onChange={(value) => onMetricChange("microplastics", value)}
            />
            <FloatingNumberInput
              label="Heavy Metals"
              hint="risk-weighted ppm"
              value={formState.pollution_metrics.heavy_metals}
              onChange={(value) => onMetricChange("heavy_metals", value)}
            />
            <FloatingNumberInput
              label="Turbidity"
              hint="NTU equivalent"
              value={formState.pollution_metrics.turbidity}
              onChange={(value) => onMetricChange("turbidity", value)}
            />
            <FloatingNumberInput
              label="pH"
              hint="Water acidity or alkalinity"
              value={formState.pollution_metrics.ph}
              onChange={(value) => onMetricChange("ph", value)}
            />
          </div>
        </div>

        <div ref={uploadRef}>
          <ImageUploadCard uploadState={uploadState} onUpload={onImageUpload} />
        </div>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.98 }}
          type="button"
          onClick={onAnalyze}
          disabled={isAnalyzing}
          className="relative flex h-14 w-full items-center justify-center overflow-hidden rounded-full bg-gradient-to-r from-aqua-400 via-cyan-300 to-aqua-300 font-semibold text-slate-950 shadow-[0_16px_40px_rgba(77,215,209,0.24)] transition disabled:cursor-wait disabled:opacity-80"
        >
          <span
            className={`absolute inset-0 bg-white/15 transition duration-300 ${
              isAnalyzing ? "translate-x-0 animate-pulse" : "-translate-x-full"
            }`}
          />
          <span className="relative z-10">
            {isAnalyzing ? "Analyzing marine conditions..." : "Analyze"}
          </span>
        </motion.button>
      </div>
    </motion.section>
  );
}
