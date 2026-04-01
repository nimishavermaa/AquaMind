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
