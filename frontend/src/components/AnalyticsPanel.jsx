import { motion } from "framer-motion";
import { badgeClasses } from "../lib/analysis";

export default function AnalyticsPanel({ analysis, selectedRegion }) {
  const biodiversityPoints = analysis.biodiversity.trend_graph_data || [];
  const pollutionPoints = analysis.pollution.trend_graph_data || [];
  const sourceMode = analysis.source_mode || "mock";
  const confidencePercent =
    typeof analysis.biodiversity.confidence_score === "number"
      ? Math.round(analysis.biodiversity.confidence_score * 100)
      : null;
  const waveDirectionValue = analysis.environment.weather.wave_direction;
  const waveDirectionSource =
    analysis.environment.noaa_wave?.source_mode === "live"
      ? "NOAA"
      : analysis.environment.openmeteo_wave?.source_mode === "live"
        ? "Open-Meteo"
        : waveDirectionValue && waveDirectionValue !== "Unavailable"
          ? "Regional Model"
        : "Unavailable";

  return (
    <motion.section
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.16 }}
      className="glass-panel self-start p-4"
    >
      <div className="mb-4 px-2 pt-2">
        <p className="text-xs uppercase tracking-[0.3em] text-aqua-300/80">Analytics</p>
        <h2 className="mt-2 text-2xl font-semibold text-white">Trend intelligence</h2>
        <p className="mt-2 text-sm leading-6 text-slate-300">
          Historical signals, decline-rate visibility, and operational context for{" "}
          {selectedRegion.name}.
        </p>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <ChartCard
          title="Biodiversity trend"
          subtitle="Species count over time"
          metric={`${analysis.biodiversity.current_species_count} now`}
        >
          <LineChart
            data={biodiversityPoints}
            stroke="#4dd7d1"
            fill="rgba(77, 215, 209, 0.18)"
          />
        </ChartCard>

        <ChartCard
          title="Pollution trend"
          subtitle="Pollution score trajectory"
          metric={`${analysis.pollution.score ?? pollutionPoints[pollutionPoints.length - 1]?.value ?? 0}/100`}
        >
          <LineChart
            data={pollutionPoints}
            stroke="#ff8f6b"
            fill="rgba(255, 143, 107, 0.18)"
          />
        </ChartCard>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[minmax(0,1fr),220px]">
        <div className="rounded-[24px] border border-white/10 bg-slate-950/35 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-[0.28em] text-slate-400">
                Environmental snapshot
              </p>
              <h3 className="mt-2 text-lg font-semibold text-white">
                {sourceMode === "live" ? "Live marine and biodiversity feeds" : "Fallback marine dataset"}
              </h3>
            </div>
            <div className="rounded-full border border-aqua-300/20 bg-aqua-300/10 px-3 py-1 text-xs font-medium text-cyan-100">
              {sourceMode.toUpperCase()} DATA
            </div>
          </div>

          <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-5">
            <MetricTile
              label="Ocean Temp"
              value={`${analysis.environment.ocean.temperature_c}°C`}
            />
            <MetricTile
              label="Weather"
              value={analysis.environment.weather.condition}
            />
            <MetricTile
              label="Wind"
              value={`${analysis.environment.weather.wind_kph} kph`}
            />
            <MetricTile
              label="Wave Height"
              value={`${analysis.environment.weather.wave_height_m} m`}
            />
            <MetricTile
              label="Wave Direction"
              value={
                waveDirectionValue && waveDirectionValue !== "Unavailable"
                  ? `${waveDirectionValue} • ${waveDirectionSource}`
                  : "Unavailable"
              }
            />
          </div>
        </div>

        <div className="rounded-[24px] border border-white/10 bg-slate-950/35 p-5">
          <p className="text-xs uppercase tracking-[0.28em] text-slate-400">Decline Indicator</p>
          <div className="mt-4 flex items-center justify-center">
            <Gauge value={analysis.biodiversity.decline_rate} />
          </div>
          <div
            className={`mx-auto mt-4 inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${badgeClasses(
              analysis.biodiversity.status,
            )}`}
          >
            {analysis.biodiversity.status}
          </div>
          <div className="mt-4 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-center">
            <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Confidence</p>
            <p className="mt-2 text-lg font-semibold text-white">
              {confidencePercent === null ? "Syncing" : `${confidencePercent}%`}
            </p>
          </div>
          <div className="mt-3 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-center">
            <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Biodiversity Index</p>
            <p className="mt-2 text-lg font-semibold text-white">
              {Number(analysis.biodiversity.biodiversity_index ?? 0).toFixed(1)}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-4 rounded-[24px] border border-white/10 bg-slate-950/35 p-5">
        <p className="text-xs uppercase tracking-[0.28em] text-slate-400">
          Pollution Formula Breakdown
        </p>
        <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          <MetricTile
            label="API Data x 0.5"
            value={`${analysis.pollution.breakdown.api_data}`}
          />
          <MetricTile
            label="Image x 0.3"
            value={`${analysis.pollution.breakdown.image_analysis}`}
          />
          <MetricTile
            label="User Reports x 0.1"
            value={`${analysis.pollution.breakdown.user_reports}`}
          />
          <MetricTile
            label="Inference x 0.1"
            value={`${analysis.pollution.breakdown.inference_signals}`}
          />
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          <MetricTile
            label="Nitrogen"
            value={`${analysis.pollution.metrics?.nitrogen_level ?? 0}`}
          />
          <MetricTile
            label="Phosphorus"
            value={`${analysis.pollution.metrics?.phosphorus_level ?? 0}`}
          />
          <MetricTile
            label="Microplastics"
            value={`${analysis.pollution.metrics?.microplastics ?? 0}`}
          />
          <MetricTile
            label="Heavy Metals"
            value={`${analysis.pollution.metrics?.heavy_metals ?? 0}`}
          />
        </div>
      </div>
    </motion.section>
  );
}

function ChartCard({ title, subtitle, metric, children }) {
  return (
    <div className="rounded-[24px] border border-white/10 bg-slate-950/35 p-5">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.28em] text-slate-400">{title}</p>
          <h3 className="mt-2 text-lg font-semibold text-white">{subtitle}</h3>
        </div>
        <div className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-sm text-slate-200">
          {metric}
        </div>
      </div>
      {children}
    </div>
  );
}

function MetricTile({ label, value }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3">
      <p className="text-xs uppercase tracking-[0.2em] text-slate-500">{label}</p>
      <p className="mt-2 text-sm font-medium text-white">{value}</p>
    </div>
  );
}

function LineChart({ data, stroke, fill }) {
  const width = 520;
  const height = 220;
  const padding = 18;
  const values = data.map((point) => Number(point.value));
  const maxValue = Math.max(...values, 1);
  const minValue = Math.min(...values, 0);
  const range = Math.max(maxValue - minValue, 1);

  const points = data.map((point, index) => {
    const x = padding + (index * (width - padding * 2)) / Math.max(data.length - 1, 1);
    const y =
      height -
      padding -
      ((Number(point.value) - minValue) / range) * (height - padding * 2);
    return [x, y];
  });

  const linePath = points
    .map(([x, y], index) => `${index === 0 ? "M" : "L"} ${x} ${y}`)
    .join(" ");
  const areaPath = `${linePath} L ${points[points.length - 1]?.[0] ?? width - padding} ${
    height - padding
  } L ${points[0]?.[0] ?? padding} ${height - padding} Z`;

  return (
    <div>
      <svg viewBox={`0 0 ${width} ${height}`} className="h-56 w-full">
        <defs>
          <linearGradient id={`gradient-${stroke.replace(/[^a-z0-9]/gi, "")}`} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor={stroke} stopOpacity="0.55" />
            <stop offset="100%" stopColor={stroke} stopOpacity="0.02" />
          </linearGradient>
        </defs>
        {[0, 1, 2, 3].map((line) => (
          <line
            key={line}
            x1={padding}
            x2={width - padding}
            y1={padding + ((height - padding * 2) / 3) * line}
            y2={padding + ((height - padding * 2) / 3) * line}
            stroke="rgba(255,255,255,0.08)"
            strokeDasharray="4 6"
          />
        ))}
        <path d={areaPath} fill={fill} />
        <path d={linePath} fill="none" stroke={stroke} strokeWidth="3" strokeLinecap="round" />
        {points.map(([x, y], index) => (
          <circle key={`${x}-${y}-${index}`} cx={x} cy={y} r="4.5" fill={stroke} />
        ))}
      </svg>
      <div className="mt-2 flex justify-between gap-2 text-[11px] uppercase tracking-[0.2em] text-slate-500">
        {data.map((point) => (
          <span key={point.label}>{point.label}</span>
        ))}
      </div>
    </div>
  );
}

function Gauge({ value }) {
  const clamped = Math.max(0, Math.min(100, Number(value)));
  const angle = -90 + (clamped / 100) * 180;
  return (
    <div className="relative h-36 w-44">
      <svg viewBox="0 0 220 140" className="h-full w-full">
        <path
          d="M 30 110 A 80 80 0 0 1 190 110"
          fill="none"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth="18"
          strokeLinecap="round"
        />
        <path
          d="M 30 110 A 80 80 0 0 1 190 110"
          fill="none"
          stroke="url(#gauge-gradient)"
          strokeWidth="18"
          strokeLinecap="round"
          strokeDasharray={`${(clamped / 100) * 252} 252`}
        />
        <defs>
          <linearGradient id="gauge-gradient" x1="0" x2="1">
            <stop offset="0%" stopColor="#4dd7d1" />
            <stop offset="65%" stopColor="#ffb357" />
            <stop offset="100%" stopColor="#ff5f5f" />
          </linearGradient>
        </defs>
        <line
          x1="110"
          y1="110"
          x2={110 + Math.cos((angle * Math.PI) / 180) * 62}
          y2={110 + Math.sin((angle * Math.PI) / 180) * 62}
          stroke="#eafcff"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <circle cx="110" cy="110" r="7" fill="#eafcff" />
      </svg>
      <div className="absolute inset-x-0 bottom-1 text-center">
        <p className="text-3xl font-semibold text-white">{clamped.toFixed(1)}%</p>
        <p className="mt-1 text-xs uppercase tracking-[0.24em] text-slate-500">Decline Rate</p>
      </div>
    </div>
  );
}
