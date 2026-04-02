import { motion } from "framer-motion";
import { badgeClasses } from "../lib/analysis";

const cardVariants = {
  hidden: { opacity: 0, y: 18 },
  visible: (index) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.35,
      delay: 0.08 * index,
    },
  }),
};

export default function DecisionPanel({ analysis, selectedRegion, detection }) {
  const result = analysis.result;
  const confidencePercent =
    typeof result.biodiversity.confidence_score === "number"
      ? Math.round(result.biodiversity.confidence_score * 100)
      : null;
  const pollutionResponse = getPollutionResponsePlan(
    result.pollution.pollution_type,
    result.pollution.severity,
    result.pollution.raw_metrics || {},
  );
  const cards = [
    {
      label: "Pollution Status",
      value: result.pollution.severity,
      description: result.pollution.explanation,
    },
    {
      label: "Biodiversity Status",
      value: result.biodiversity.status,
      description: result.biodiversity.explanation,
    },
    {
      label: "Final Decision",
      value: result.decision.priority,
      description: result.decision.reasoning,
      glow: true,
    },
  ];

  return (
    <motion.section
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.18 }}
      className="glass-panel p-4"
    >
      <div className="mb-4 px-2 pt-2">
        <p className="text-xs uppercase tracking-[0.3em] text-aqua-300/80">AI Decision Layer</p>
        <h2 className="mt-2 text-2xl font-semibold text-white">Response recommendation</h2>
        <p className="mt-2 text-sm leading-6 text-slate-300">
          Policy guidance for {selectedRegion.name}, rendered from live agent outputs with
          smooth state transitions and intervention-ready clarity.
        </p>
      </div>

      <div className="space-y-4">
        {cards.map((card, index) => (
          <motion.article
            key={card.label}
            custom={index + 1}
            variants={cardVariants}
            initial="hidden"
            animate="visible"
            className={`rounded-[24px] border border-white/10 bg-slate-950/35 p-5 ${
              card.glow && card.value === "HIGH"
                ? "shadow-[0_0_40px_rgba(255,95,95,0.18)]"
                : ""
            }`}
          >
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs uppercase tracking-[0.28em] text-slate-400">{card.label}</p>
              <div className={`rounded-full border px-3 py-1 text-xs font-semibold ${badgeClasses(card.value)}`}>
                {card.value}
              </div>
            </div>

            <motion.p
              key={card.description}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4, delay: 0.12 }}
              className="mt-4 text-sm leading-7 text-slate-200"
            >
              {card.description}
            </motion.p>
          </motion.article>
        ))}

        <div className="rounded-[24px] border border-white/10 bg-slate-950/35 p-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.28em] text-slate-400">
                Recommended Actions
              </p>
              <h3 className="mt-2 text-lg font-semibold text-white">Enforcement playbook</h3>
            </div>
            <div className="rounded-full border border-aqua-300/20 bg-aqua-300/10 px-3 py-1 text-xs font-medium text-cyan-100">
              {confidencePercent === null ? "Confidence syncing" : `Confidence ${confidencePercent}%`}
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {result.decision.actions.map((action) => (
              <motion.span
                key={action}
                whileHover={{ scale: 1.05 }}
                className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-2 text-sm text-slate-100"
              >
                {action}
              </motion.span>
            ))}
          </div>

          <div className="mt-5 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
            <p className="text-xs uppercase tracking-[0.24em] text-slate-500">
              How To Tackle Pollution
            </p>
            <p className="mt-2 text-sm leading-7 text-slate-300">{pollutionResponse}</p>
          </div>
        </div>

        <div className="rounded-[24px] border border-white/10 bg-slate-950/35 p-5">
          <p className="text-xs uppercase tracking-[0.28em] text-slate-400">Pollution Classification</p>
          <p className="mt-3 text-sm leading-7 text-slate-300">
            Pollution type is classified as{" "}
            <span className="font-medium text-white">{result.pollution.pollution_type}</span>.
          </p>
          <p className="mt-2 text-sm leading-7 text-slate-300">
            Weighted pollution score:{" "}
            <span className="font-medium text-white">{result.pollution.score}</span>
          </p>
          <p className="mt-2 text-sm leading-7 text-slate-300">
            {detection
              ? `Uploaded imagery indicates ${detection.pollution_type} pollution with ${detection.severity.toLowerCase()} severity and ${detection.estimated_biodiversity_impact.toLowerCase()}.`
              : "No image cue has been attached yet. Upload field imagery to enrich the decision context."}
          </p>
        </div>

        <div className="rounded-[24px] border border-white/10 bg-slate-950/35 p-5">
          <p className="text-xs uppercase tracking-[0.28em] text-slate-400">Operational Context</p>
          <div className="mt-4 grid gap-3">
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Dataset</p>
              <p className="mt-2 text-sm text-white">
                {result.environment.pollution_dataset}
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">GBIF Baseline</p>
              <p className="mt-2 text-sm text-white">
                {result.biodiversity.baseline_species_count} species
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Biodiversity Index</p>
              <p className="mt-2 text-sm text-white">
                {Number(result.biodiversity.biodiversity_index ?? 0).toFixed(1)}
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Ecosystem Indicator</p>
              <p className="mt-2 text-sm text-white">
                {result.environment.ocean.ecosystem_indicator}
              </p>
            </div>
          </div>
        </div>
      </div>
    </motion.section>
  );
}

function getPollutionResponsePlan(pollutionType, severity, rawMetrics) {
  const level = severity?.toUpperCase?.() || "LOW";
  const heavyMetals = Number(rawMetrics.heavy_metals ?? 0);
  const turbidity = Number(rawMetrics.turbidity ?? 0);
  const ph = Number(rawMetrics.ph ?? 8.1);

  const targetedActions = [];
  if (ph < 7.6) {
    targetedActions.push(
      "pH is below the preferred marine range, so the immediate response should include source tracing for acidic discharge, repeated water-quality sampling, and temporary restriction of nearby outfalls until pH stabilizes.",
    );
  } else if (ph > 8.5) {
    targetedActions.push(
      "pH is elevated, so regulators should inspect alkaline discharge sources, intensify shoreline and intake monitoring, and verify that effluent treatment systems are not overshooting neutralization targets.",
    );
  }

  if (turbidity >= 60) {
    targetedActions.push(
      "Turbidity is high, so deploy booms or silt barriers where feasible, reduce vessel disturbance in the affected corridor, and prioritize upstream sediment or runoff control to restore water clarity.",
    );
  } else if (turbidity >= 30) {
    targetedActions.push(
      "Turbidity is moderately elevated, so increase plume tracking, monitor fish-visibility loss, and inspect runoff pathways before suspended solids spread into breeding or reef zones.",
    );
  }

  if (heavyMetals >= 3) {
    targetedActions.push(
      "Heavy-metal particles are elevated, so isolate industrial or harbor discharge sources, start sediment and tissue sampling, and suspend harvesting from the affected area until contamination thresholds are reassessed.",
    );
  } else if (heavyMetals >= 1.5) {
    targetedActions.push(
      "Heavy-metal pressure is rising, so expand water and sediment surveillance and inspect industrial drainage, shipping activity, or stormwater inflows for contamination hotspots.",
    );
  }

  let basePlan;
  if (pollutionType === "oil") {
    basePlan = level === "HIGH"
      ? "Deploy containment booms immediately, isolate vessel or discharge sources, begin skimmer-based recovery, and issue navigation and coastal-use advisories until slick spread is controlled."
      : "Prioritize source tracing, localized boom placement, and shoreline monitoring to prevent the oil signature from expanding into sensitive habitats.";
  } else if (pollutionType === "chemical") {
    basePlan = level === "HIGH"
      ? "Restrict nearby discharge activity, sample water quality at multiple depths, isolate the contamination corridor, and launch rapid toxicology assessment before reopening fishing or transport access."
      : "Increase water sampling frequency, inspect upstream or industrial discharge points, and maintain targeted containment around the detected contamination zone.";
  } else {
    basePlan = level === "HIGH"
      ? "Deploy cleanup vessels and floating barriers, remove dense plastic accumulations near the surface, intensify waste-source enforcement, and protect nursery or reef zones from secondary spread."
      : "Schedule targeted debris removal, monitor accumulation hotspots, and strengthen local waste interception before plastic load intensifies.";
  }

  if (!targetedActions.length) {
    return basePlan;
  }

  return `${basePlan} ${targetedActions.join(" ")}`;
}
