import { motion } from "framer-motion";
import { badgeClasses } from "../lib/analysis";

const piePalette = {
  HEALTHY: "#4dd7d1",
  STRESSED: "#ffb357",
  DECLINING: "#ff8f6b",
  CRITICAL: "#ff5f5f",
};

export default function EcosystemPanel({ analysis, selectedRegion }) {
  const observedSpecies = analysis.biodiversity.observed_species || [];
  const distribution = analysis.biodiversity.species_health_distribution || [];
  const biodiversityIndex = analysis.biodiversity.biodiversity_index ?? 0;

  return (
    <motion.section
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.2 }}
      className="glass-panel p-4"
    >
      <div className="mb-4 px-2 pt-2">
        <p className="text-xs uppercase tracking-[0.3em] text-aqua-300/80">Ecosystem</p>
        <h2 className="mt-2 text-2xl font-semibold text-white">Observed species intelligence</h2>
        <p className="mt-2 max-w-4xl text-sm leading-6 text-slate-300">
          GBIF observations enriched with marine stress from Open-Meteo for {selectedRegion.name},
          categorized into healthy, stressed, declining, and critical species states.
        </p>
      </div>

      <div className="grid gap-4 xl:grid-cols-[340px,minmax(0,1fr)]">
        <div className="rounded-[24px] border border-white/10 bg-slate-950/35 p-5">
          <p className="text-xs uppercase tracking-[0.28em] text-slate-400">
            Species Health Distribution
          </p>
          <div className="mt-4 flex items-center justify-center">
            <PieChart data={distribution} />
          </div>
          <div className="mt-5 space-y-2">
            {distribution.map((item) => (
              <div
                key={item.label}
                className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3"
              >
                <span className="inline-flex items-center gap-2 text-sm text-slate-300">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: piePalette[item.label] || "#4dd7d1" }}
                  />
                  {item.label}
                </span>
                <span className="text-sm font-medium text-white">
                  {item.count} | {item.percentage}%
                </span>
              </div>
            ))}
          </div>
          <div className="mt-5 rounded-[20px] border border-aqua-300/20 bg-aqua-300/10 p-4">
            <p className="text-xs uppercase tracking-[0.22em] text-aqua-100/75">
              Final Biodiversity Index
            </p>
            <p className="mt-2 text-3xl font-semibold text-white">{biodiversityIndex.toFixed(1)}</p>
            <p className="mt-2 text-sm text-slate-300">
              Synthesized from biodiversity ratio, confidence, decline severity, and observed
              species health distribution.
            </p>
          </div>
        </div>

        <div className="rounded-[24px] border border-white/10 bg-slate-950/35 p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-[0.28em] text-slate-400">Observed Species</p>
              <h3 className="mt-2 text-lg font-semibold text-white">
                {observedSpecies.length} species classified for operational review
              </h3>
            </div>
            <div className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-sm text-slate-100">
              GBIF + Open-Meteo
            </div>
          </div>

          <div className="mt-5 grid gap-3 md:grid-cols-2">
            {observedSpecies.map((species) => (
              <div
                key={species.name}
                className="rounded-[20px] border border-white/10 bg-white/[0.03] p-4"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-semibold text-white">{species.name}</p>
                  <span
                    className={`rounded-full border px-3 py-1 text-[11px] font-semibold ${badgeClasses(
                      species.health,
                    )}`}
                  >
                    {species.health}
                  </span>
                </div>
                <p className="mt-3 text-sm text-slate-300">
                  Estimated decline rate:{" "}
                  <span className="font-medium text-white">
                    {Number(species.estimated_decline_rate).toFixed(1)}%
                  </span>
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </motion.section>
  );
}

function PieChart({ data }) {
  const size = 220;
  const radius = 74;
  const center = size / 2;
  const total = data.reduce((sum, item) => sum + Number(item.count || 0), 0);
  const chartData =
    total > 0
      ? data
      : [
          { label: "HEALTHY", count: 1, percentage: 25 },
          { label: "STRESSED", count: 1, percentage: 25 },
          { label: "DECLINING", count: 1, percentage: 25 },
          { label: "CRITICAL", count: 1, percentage: 25 },
        ];
  let currentAngle = -Math.PI / 2;

  const slices = chartData.map((item) => {
    const fraction = Math.max(Number(item.percentage) / 100, 0);
    const angle = fraction * Math.PI * 2;
    const startAngle = currentAngle;
    const endAngle = currentAngle + angle;
    currentAngle = endAngle;
    return {
      ...item,
      path: describeArc(center, center, radius, startAngle, endAngle),
      color: piePalette[item.label] || "#4dd7d1",
    };
  });

  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="h-56 w-56">
      <circle cx={center} cy={center} r={radius} fill="rgba(255,255,255,0.04)" />
      {slices.map((slice) => (
        <path
          key={slice.label}
          d={slice.path}
          fill={slice.color}
          fillOpacity={total > 0 ? 1 : 0.45}
          stroke="#06101a"
          strokeWidth="2"
        />
      ))}
      <circle cx={center} cy={center} r="34" fill="#081423" />
      <text x={center} y={center - 4} textAnchor="middle" className="fill-white text-[18px] font-semibold">
        {total}
      </text>
      <text x={center} y={center + 16} textAnchor="middle" className="fill-slate-400 text-[10px] uppercase tracking-[0.2em]">
        {total > 0 ? "species" : "syncing"}
      </text>
    </svg>
  );
}

function describeArc(cx, cy, radius, startAngle, endAngle) {
  const fullCircle = Math.abs(endAngle - startAngle) >= Math.PI * 2 - 0.0001;
  if (fullCircle) {
    const leftX = cx - radius;
    const rightX = cx + radius;
    return [
      `M ${cx} ${cy}`,
      `L ${rightX} ${cy}`,
      `A ${radius} ${radius} 0 1 0 ${leftX} ${cy}`,
      `A ${radius} ${radius} 0 1 0 ${rightX} ${cy}`,
      "Z",
    ].join(" ");
  }

  const start = polarToCartesian(cx, cy, radius, endAngle);
  const end = polarToCartesian(cx, cy, radius, startAngle);
  const largeArcFlag = endAngle - startAngle <= Math.PI ? "0" : "1";

  return [
    `M ${cx} ${cy}`,
    `L ${start.x} ${start.y}`,
    `A ${radius} ${radius} 0 ${largeArcFlag} 0 ${end.x} ${end.y}`,
    "Z",
  ].join(" ");
}

function polarToCartesian(cx, cy, radius, angle) {
  return {
    x: cx + radius * Math.cos(angle),
    y: cy + radius * Math.sin(angle),
  };
}
