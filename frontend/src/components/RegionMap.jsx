import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Circle, CircleMarker, MapContainer, Popup, TileLayer, useMap } from "react-leaflet";
import { mapRiskTone } from "../lib/analysis";

export default function RegionMap({
  analysis,
  regions,
  selectedRegionId,
  onSelectRegion,
}) {
  const selectedRegion =
    regions.find((region) => region.id === selectedRegionId) || regions[0];
  const heatRegions = regions.map((region) => {
    const isSelected = region.id === selectedRegionId;
    const pollutionScore = isSelected
      ? Number(analysis.pollution.score ?? region.default_inputs?.pollution_score ?? 0)
      : Number(region.default_inputs?.pollution_score ?? 0);

    return {
      ...region,
      pollutionScore,
    };
  });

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
          <p className="mt-2 text-sm text-slate-300">
            Heat overlay highlights pollution hotspots from lower-risk green bands to critical red zones.
          </p>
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
            {heatRegions.map((region) => {
              const hotspotColor = getHeatColor(region.pollutionScore);
              const hotspotRings = getHotspotRings(region.pollutionScore);

              return hotspotRings.map((ring, index) => (
                <Circle
                  key={`${region.id}-heat-${index}`}
                  center={region.coordinates}
                  radius={ring.radius}
                  pathOptions={{
                    stroke: false,
                    fillColor: hotspotColor,
                    fillOpacity: ring.opacity,
                    interactive: false,
                  }}
                />
              ));
            })}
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
                  <Popup
                    className="map-tooltip"
                  >
                    <div className="min-w-44">
                      <p className="text-sm font-semibold">{region.name}</p>
                      <p className="mt-1 text-xs text-slate-300">Risk: {region.risk}</p>
                      <p className="mt-1 text-xs text-slate-300">
                        Pollution hotspot: {Number(region.default_inputs?.pollution_score ?? 0)}/100
                      </p>
                    </div>
                  </Popup>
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
                  Heat Overlay
                </p>
                <div className="mt-3 h-3 rounded-full bg-[linear-gradient(90deg,#4dd7d1_0%,#ffb357_55%,#ff5f5f_100%)]" />
                <div className="mt-2 flex justify-between text-[11px] uppercase tracking-[0.18em] text-slate-500">
                  <span>Low</span>
                  <span>Moderate</span>
                  <span>Hotspot</span>
                </div>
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

function getHeatColor(score) {
  const normalized = Math.max(0, Math.min(Number(score) / 100, 1));
  if (normalized >= 0.7) {
    return "#ff5f5f";
  }
  if (normalized >= 0.4) {
    return "#ffb357";
  }
  return "#4dd7d1";
}

function getHotspotRings(score) {
  const normalized = Math.max(0, Math.min(Number(score) / 100, 1));
  const baseRadius = 65000 + normalized * 150000;
  return [
    { radius: baseRadius * 1.85, opacity: 0.08 + normalized * 0.04 },
    { radius: baseRadius * 1.2, opacity: 0.14 + normalized * 0.05 },
    { radius: baseRadius * 0.72, opacity: 0.2 + normalized * 0.08 },
  ];
}
