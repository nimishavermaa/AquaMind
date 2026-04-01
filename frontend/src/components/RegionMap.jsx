import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CircleMarker, MapContainer, TileLayer, Tooltip, useMap } from "react-leaflet";
import { mapRiskTone } from "../lib/analysis";

export default function RegionMap({
  analysis,
  regions,
  selectedRegionId,
  onSelectRegion,
}) {
  const selectedRegion =
    regions.find((region) => region.id === selectedRegionId) || regions[0];

  return (
    <motion.section
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.14 }}
      className="glass-panel p-4"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 px-2 pt-2">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-aqua-300/80">
            Regional Risk Map
          </p>
          <h2 className="mt-2 text-2xl font-semibold text-white">Interactive marine zones</h2>
        </div>
        <div className="flex items-center gap-3 text-xs text-slate-400">
          <span className="inline-flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-danger-400" />
            High Risk
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-warning-400" />
            Medium
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-aqua-400" />
            Healthy
          </span>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr),320px]">
        <div className="h-[420px] overflow-hidden rounded-[24px] border border-white/10">
          <MapContainer
            center={[18, 78]}
            zoom={3}
            scrollWheelZoom
            className="z-0"
          >
            <FitMapToRegions regions={regions} />
            <TileLayer
              url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager_nolabels/{z}/{x}/{y}{r}.png"
              attribution="&copy; OpenStreetMap contributors &copy; CARTO"
            />
            {regions.map((region) => {
              const selected = region.id === selectedRegionId;
              const color = mapRiskTone(region.risk);
              return (
                <CircleMarker
                  key={region.id}
                  center={region.coordinates}
                  radius={selected ? 18 : 13}
                  pathOptions={{
                    color,
                    fillColor: color,
                    fillOpacity: selected ? 0.45 : 0.28,
                    weight: selected ? 2 : 1,
                  }}
                  eventHandlers={{
                    click: () => onSelectRegion(region.id),
                  }}
                >
                  <Tooltip
                    className="map-tooltip"
                    direction="top"
                    offset={[0, -8]}
                    opacity={1}
                  >
                    <div className="min-w-44">
                      <p className="text-sm font-semibold">{region.name}</p>
                      <p className="mt-1 text-xs text-slate-300">Risk: {region.risk}</p>
                    </div>
                  </Tooltip>
                </CircleMarker>
              );
            })}
          </MapContainer>
        </div>

        <div className="rounded-[24px] border border-white/10 bg-slate-950/30 p-4">
          <p className="text-xs uppercase tracking-[0.3em] text-aqua-300/80">Region Intelligence</p>
          <AnimatePresence mode="wait">
            <motion.div
              key={selectedRegion.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.24 }}
              className="mt-4"
            >
              <h3 className="text-xl font-semibold text-white">{selectedRegion.name}</h3>
              <p className="mt-3 text-sm leading-6 text-slate-300">
                {selectedRegion.ecosystem_indicator || "Marine intelligence available."}
              </p>

              <div className="mt-5 space-y-3">
                <MetricRow
                  label="Pollution Score"
                  value={analysis.pollution.score ?? selectedRegion.default_inputs?.pollution_score ?? "-"}
                />
                <MetricRow
                  label="Current Species"
                  value={analysis.biodiversity.current_species_count ?? selectedRegion.default_inputs?.species_count ?? "-"}
                />
                <MetricRow
                  label="Decline Rate"
                  value={`${analysis.biodiversity.decline_rate ?? selectedRegion.default_inputs?.decline_rate ?? "-"}%`}
                />
                <MetricRow
                  label="Fishing Activity"
                  value={selectedRegion.default_inputs?.fishing_activity_level ?? "-"}
                />
              </div>

              <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                <p className="text-xs uppercase tracking-[0.28em] text-slate-500">
                  Current recommendation
                </p>
                <p className="mt-2 text-sm leading-6 text-white">
                  {analysis.decision.reasoning}
                </p>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </motion.section>
  );
}

function MetricRow({ label, value }) {
  return (
    <div className="flex items-center justify-between rounded-2xl border border-white/8 bg-white/[0.03] px-4 py-3">
      <span className="text-sm text-slate-400">{label}</span>
      <span className="text-sm font-medium text-white">{value}</span>
    </div>
  );
}

function FitMapToRegions({ regions }) {
  const map = useMap();

  useEffect(() => {
    if (regions.length === 0) {
      return;
    }

    const bounds = regions.map((region) => region.coordinates);
    map.fitBounds(bounds, {
      padding: [32, 32],
      maxZoom: 4,
    });
  }, [map, regions]);

  return null;
}
