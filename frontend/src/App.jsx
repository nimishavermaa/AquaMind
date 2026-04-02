import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import ControlPanel from "./components/ControlPanel";
import DecisionPanel from "./components/DecisionPanel";
import AlertCenter from "./components/AlertCenter";
import {
  bootstrapRegions,
  createDefaultFormState,
  initialAlerts,
  initialAnalysis,
} from "./data/bootstrap";
import { mapPriorityTone, riskFromAnalysis } from "./lib/analysis";
import { analyzeRegion, getDashboardData, uploadImageSignal } from "./lib/api";

const RegionMap = lazy(() => import("./components/RegionMap"));
const AnalyticsPanel = lazy(() => import("./components/AnalyticsPanel"));
const EcosystemPanel = lazy(() => import("./components/EcosystemPanel"));

export default function App() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [regions, setRegions] = useState(bootstrapRegions);
  const [selectedRegionId, setSelectedRegionId] = useState(bootstrapRegions[0].id);
  const [formState, setFormState] = useState(createDefaultFormState(bootstrapRegions[0]));
  const [analysis, setAnalysis] = useState(initialAnalysis);
  const [regionAnalyses, setRegionAnalyses] = useState({
    [bootstrapRegions[0].id]: initialAnalysis.result,
  });
  const [alerts, setAlerts] = useState(initialAlerts);
  const [uploadState, setUploadState] = useState({
    file: null,
    preview: "",
    description: "",
    processing: false,
    detection: null,
  });
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [activeNav, setActiveNav] = useState("Dashboard");
  const [dashboardMeta, setDashboardMeta] = useState({
    sourceMode: "mock",
    loading: true,
  });
  const [alertsOpen, setAlertsOpen] = useState(false);
  const controlsRef = useRef(null);
  const mapRef = useRef(null);
  const analyticsRef = useRef(null);
  const ecosystemRef = useRef(null);
  const uploadRef = useRef(null);

  const selectedRegion =
    regions.find((region) => region.id === selectedRegionId) || regions[0];
  const activeResult =
    analysis.result?.region === selectedRegion?.name
      ? analysis.result
      : regionAnalyses[selectedRegionId] || analysis.result;
  const selectedAnalysis = normalizeAnalysis(activeResult);

  useEffect(() => {
    let ignore = false;

    async function loadData() {
      try {
        const data = await getDashboardData();
        if (ignore) {
          return;
        }
        setRegions(data.regions);
        setSelectedRegionId(data.regions[0]?.id || bootstrapRegions[0].id);
        setRegionAnalyses((current) => {
          const next = { ...current };
          for (const region of data.regions) {
            if (!next[region.id] && region.name === initialAnalysis.result.region) {
              next[region.id] = normalizeAnalysis(initialAnalysis.result);
            }
          }
          return next;
        });
        setDashboardMeta({
          sourceMode: data.source_mode,
          loading: false,
        });
      } catch (error) {
        if (ignore) {
          return;
        }
        setDashboardMeta({
          sourceMode: "mock",
          loading: false,
        });
        pushAlert("Using fallback mock ocean datasets", "warning");
      }
    }

    loadData();
    return () => {
      ignore = true;
    };
  }, []);

  useEffect(() => {
    if (!selectedRegion) {
      return;
    }
    setFormState(createDefaultFormState(selectedRegion));
  }, [selectedRegion]);

  useEffect(() => {
    if (!selectedRegion || regionAnalyses[selectedRegion.id]) {
      return;
    }

    let ignore = false;
    async function hydrateRegionAnalysis() {
      const hydratedDefaults = createDefaultFormState(selectedRegion);
      try {
        const result = await analyzeRegion({
          region: selectedRegion.name,
          pollution_score: Number(selectedRegion.default_inputs?.pollution_score ?? 0),
          species_count: Number(selectedRegion.default_inputs?.species_count ?? 0),
          species_decline_rate: 0,
          fishing_activity_level: selectedRegion.default_inputs?.fishing_activity_level ?? "LOW",
          pollution_metrics: {
            nitrogen_level: Number(hydratedDefaults.pollution_metrics.nitrogen_level),
            phosphorus_level: Number(hydratedDefaults.pollution_metrics.phosphorus_level),
            microplastics: Number(hydratedDefaults.pollution_metrics.microplastics),
            heavy_metals: Number(hydratedDefaults.pollution_metrics.heavy_metals),
            turbidity: Number(hydratedDefaults.pollution_metrics.turbidity),
            ph: Number(hydratedDefaults.pollution_metrics.ph),
          },
          user_reports: Number(selectedRegion.default_inputs?.pollution_score ?? 0),
          historical_data: selectedRegion.historical_species_counts,
        });
        if (ignore) {
          return;
        }
        setRegionAnalyses((current) => ({
          ...current,
          [selectedRegion.id]: normalizeAnalysis(result),
        }));
        setDashboardMeta((current) => ({
          ...current,
          sourceMode: result.source_mode || current.sourceMode,
          loading: false,
        }));
      } catch {
        if (ignore) {
          return;
        }
      }
    }

    hydrateRegionAnalysis();
    return () => {
      ignore = true;
    };
  }, [selectedRegion, regionAnalyses]);

  const handleFieldChange = (field, value) => {
    setFormState((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const handleMetricChange = (field, value) => {
    setFormState((current) => ({
      ...current,
      pollution_metrics: {
        ...current.pollution_metrics,
        [field]: value,
      },
    }));
  };

  const handleRegionSelect = (regionId) => {
    setSelectedRegionId(regionId);
    setActiveNav("Dashboard");
  };

  const handleSidebarNavigate = (target) => {
    setActiveNav(target);

    if (target === "Alerts") {
      setAlertsOpen(true);
      return;
    }

    if (target === "Dashboard") {
      controlsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }

    if (target === "Analytics") {
      analyticsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }

    if (target === "Ecosystem") {
      ecosystemRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }

    if (target === "Upload Data") {
      uploadRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };

  const handleImageUpload = (file, description) => {
    const preview = file ? URL.createObjectURL(file) : "";
    setUploadState((current) => {
      if (current.preview) {
        URL.revokeObjectURL(current.preview);
      }
      return {
        ...current,
        file,
        preview,
        description,
        processing: true,
        detection: null,
      };
    });

    uploadImageSignal({
      filename: file?.name,
      description,
    })
      .then((detection) => {
        setUploadState((current) => ({
          ...current,
          processing: false,
          description,
          detection,
        }));
      })
      .catch(() => {
        setUploadState((current) => ({
          ...current,
          processing: false,
          description,
          detection: {
            pollution_detected: true,
            pollution_type: "plastic",
            severity: "MEDIUM",
            fish_visibility: "MEDIUM",
            fish_visibility_factor: 0.84,
            image_analysis_score: 62,
            estimated_biodiversity_impact: "Fallback processing result",
          },
        }));
        pushAlert("Image processing fallback engaged", "warning");
      });
  };

  const pushAlert = (message, tone) => {
    const alert = {
      id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      message,
      tone,
    };
    setAlerts((current) => [alert, ...current].slice(0, 4));
    setAlertsOpen(true);
  };

  const dismissAlert = (alertId) => {
    setAlerts((current) => current.filter((alert) => alert.id !== alertId));
  };

  const ensureRegionOnMap = (regionName, result, payload) => {
    const normalized = regionName.trim().toLowerCase();
    const existing = regions.find((region) => region.name.trim().toLowerCase() === normalized);
    if (existing) {
      if (existing.id !== selectedRegionId) {
        setSelectedRegionId(existing.id);
      }
      return existing.id;
    }

    const nextCoordinates = generateCoordinatesFromName(regionName, regions.length);
    const newRegionId = slugifyRegion(regionName);
    const newRegion = {
      id: newRegionId,
      name: regionName,
      coordinates: nextCoordinates,
      risk: riskFromAnalysis(result),
      historical_species_counts: payload.historical_data || [
        Math.max(Math.round(result.biodiversity.baseline_species_count * 0.96), 1),
        Math.max(Math.round(result.biodiversity.baseline_species_count * 0.92), 1),
        Math.max(Math.round(result.biodiversity.baseline_species_count * 0.89), 1),
      ],
      pollution_trend: (result.pollution.trend_graph_data || []).map((point) => point.value),
      temperature_trend: [result.environment.ocean.temperature_c || 27],
      weather: result.environment.weather,
      ecosystem_indicator: result.environment.ocean.ecosystem_indicator,
      default_inputs: {
        pollution_score: payload.pollution_score,
        species_count: payload.species_count,
        decline_rate: payload.species_decline_rate,
        fishing_activity_level: payload.fishing_activity_level,
        pollution_metrics: payload.pollution_metrics,
      },
    };

    setRegions((current) => [...current, newRegion]);
    setSelectedRegionId(newRegionId);
    pushAlert(`${regionName} added to the marine map`, "info");
    return newRegionId;
  };

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    setAnalysis((current) => ({
      ...current,
      loading: true,
    }));

    const payload = {
      ...formState,
      pollution_score: Number(formState.pollution_score),
      species_count: Number(formState.species_count),
      species_decline_rate: 0,
      pollution_metrics: {
        nitrogen_level: Number(formState.pollution_metrics.nitrogen_level),
        phosphorus_level: Number(formState.pollution_metrics.phosphorus_level),
        microplastics: Number(formState.pollution_metrics.microplastics),
        heavy_metals: Number(formState.pollution_metrics.heavy_metals),
        turbidity: Number(formState.pollution_metrics.turbidity),
        ph: Number(formState.pollution_metrics.ph),
      },
      user_reports: Number(formState.pollution_score),
      image_description: [
        uploadState.description.trim(),
        uploadState.detection
          ? `Detected ${uploadState.detection.pollution_type} with ${uploadState.detection.severity} severity`
          : "",
      ]
        .filter(Boolean)
        .join(". "),
      image_analysis: uploadState.detection,
      historical_data: selectedRegion?.historical_species_counts,
    };

    try {
      const result = await analyzeRegion(payload);
      const targetRegionId = ensureRegionOnMap(payload.region, result, payload);

      setAnalysis({
        loading: false,
        result: normalizeAnalysis(result),
      });
      setRegionAnalyses((current) => ({
        ...current,
        [targetRegionId]: normalizeAnalysis(result),
      }));
      setDashboardMeta((current) => ({
        ...current,
        sourceMode: result.source_mode || current.sourceMode,
        loading: false,
      }));

      setRegions((current) =>
        current.map((region) =>
          region.id === targetRegionId
            ? {
                ...region,
                risk: riskFromAnalysis(result),
                default_inputs: {
                  pollution_score: payload.pollution_score,
                  species_count: payload.species_count,
                  decline_rate: result.biodiversity.decline_rate,
                  fishing_activity_level: payload.fishing_activity_level,
                  pollution_metrics: payload.pollution_metrics,
                },
              }
            : region,
        ),
      );

      const tone = mapPriorityTone(result.decision.priority);
      pushAlert(
        `${result.region}: ${result.decision.priority} priority intervention issued`,
        tone,
      );

      if (result.decision.actions.includes("restrict fishing")) {
        pushAlert("Overfishing detected in a declining ecosystem", "warning");
      }
      if (result.pollution.severity === "HIGH") {
        pushAlert("Pollution spike detected. Cleanup deployment recommended", "danger");
      }
    } catch (error) {
      setAnalysis((current) => ({
        ...current,
        loading: false,
      }));
      pushAlert(error.message || "Unable to complete analysis", "danger");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen bg-ocean-gradient text-slate-100">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_top,rgba(49,196,190,0.12),transparent_30%),radial-gradient(circle_at_right,rgba(30,144,255,0.18),transparent_28%)]" />
      <div className="relative flex min-h-screen">
        <Sidebar
          activeNav={activeNav}
          onNavigate={handleSidebarNavigate}
          selectedRegion={selectedRegion}
          open={sidebarOpen}
          onToggle={() => setSidebarOpen((current) => !current)}
        />

        <main className="flex-1 px-4 py-4 lg:px-6 lg:py-6">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: "easeOut" }}
            className="mx-auto flex w-full max-w-[1600px] flex-col gap-5"
          >
            <Header
              analysis={selectedAnalysis}
              selectedRegion={selectedRegion}
              dashboardMeta={dashboardMeta}
              alertControl={
                <AlertCenter
                  alerts={alerts}
                  open={alertsOpen}
                  onToggle={() => setAlertsOpen((current) => !current)}
                  onDismiss={dismissAlert}
                />
              }
            />

            <div className="flex flex-col gap-5">
              <section className="flex flex-col gap-5 xl:flex-row">
                <div ref={controlsRef} className="xl:w-[420px] xl:min-w-[420px]">
                  <ControlPanel
                    formState={formState}
                    uploadState={uploadState}
                    isAnalyzing={isAnalyzing}
                    onFieldChange={handleFieldChange}
                    onMetricChange={handleMetricChange}
                    onAnalyze={handleAnalyze}
                    onImageUpload={handleImageUpload}
                    uploadRef={uploadRef}
                  />
                </div>
                <div ref={mapRef} className="min-w-0 flex-1">
                  <Suspense fallback={<PanelSkeleton title="Loading map intelligence" tall />}>
                    <RegionMap
                      analysis={selectedAnalysis}
                      regions={regions}
                      selectedRegionId={selectedRegionId}
                      onSelectRegion={handleRegionSelect}
                    />
                  </Suspense>
                </div>
              </section>

              <section className="flex flex-col gap-5 xl:flex-row">
                <div ref={analyticsRef} className="min-w-0 flex-1">
                  <Suspense fallback={<PanelSkeleton title="Loading analytics" />}>
                    <AnalyticsPanel
                      analysis={selectedAnalysis}
                      selectedRegion={selectedRegion}
                    />
                  </Suspense>
                </div>
                <div className="xl:w-[420px] xl:min-w-[420px]">
                  <DecisionPanel
                    analysis={{ ...analysis, result: selectedAnalysis }}
                    selectedRegion={selectedRegion}
                    detection={uploadState.detection}
                  />
                </div>
              </section>

              <section ref={ecosystemRef}>
                <Suspense fallback={<PanelSkeleton title="Loading ecosystem intelligence" />}>
                  <EcosystemPanel analysis={selectedAnalysis} selectedRegion={selectedRegion} />
                </Suspense>
              </section>
            </div>
          </motion.div>
        </main>
      </div>
    </div>
  );
}

function slugifyRegion(value) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function generateCoordinatesFromName(name, offsetSeed) {
  let hash = 0;
  for (let index = 0; index < name.length; index += 1) {
    hash = (hash << 5) - hash + name.charCodeAt(index);
    hash |= 0;
  }

  const latitude = 8 + (Math.abs(hash) % 1500) / 100;
  const longitude = 68 + (Math.abs(hash * 7 + offsetSeed * 31) % 2200) / 100;
  return [Number(latitude.toFixed(4)), Number(longitude.toFixed(4))];
}

function PanelSkeleton({ title, tall = false }) {
  return (
    <div
      className={`glass-panel flex animate-pulse flex-col justify-between p-5 ${
        tall ? "min-h-[520px]" : "min-h-[420px]"
      }`}
    >
      <div>
        <p className="text-xs uppercase tracking-[0.3em] text-aqua-300/70">{title}</p>
        <div className="mt-4 h-7 w-60 rounded-full bg-white/10" />
        <div className="mt-3 h-4 w-full rounded-full bg-white/8" />
        <div className="mt-2 h-4 w-4/5 rounded-full bg-white/8" />
      </div>
      <div className="mt-6 h-64 rounded-[24px] border border-white/10 bg-white/[0.04]" />
    </div>
  );
}

function normalizeAnalysis(result) {
  if (!result) {
    return initialAnalysis.result;
  }

  return {
    ...result,
    pollution: {
      ...initialAnalysis.result.pollution,
      ...result.pollution,
      breakdown: {
        ...initialAnalysis.result.pollution.breakdown,
        ...(result.pollution?.breakdown || {}),
      },
      metrics: {
        ...initialAnalysis.result.pollution.metrics,
        ...(result.pollution?.metrics || {}),
      },
    },
    biodiversity: {
      ...initialAnalysis.result.biodiversity,
      ...result.biodiversity,
      species_health_distribution:
        result.biodiversity?.species_health_distribution ||
        initialAnalysis.result.biodiversity.species_health_distribution,
      observed_species:
        result.biodiversity?.observed_species ||
        initialAnalysis.result.biodiversity.observed_species,
      trend_graph_data:
        result.biodiversity?.trend_graph_data ||
        initialAnalysis.result.biodiversity.trend_graph_data,
    },
    decision: {
      ...initialAnalysis.result.decision,
      ...result.decision,
      actions: result.decision?.actions || initialAnalysis.result.decision.actions,
    },
    environment: {
      ...initialAnalysis.result.environment,
      ...result.environment,
      ocean: {
        ...initialAnalysis.result.environment.ocean,
        ...(result.environment?.ocean || {}),
      },
      weather: {
        ...initialAnalysis.result.environment.weather,
        ...(result.environment?.weather || {}),
      },
      gbif: {
        ...initialAnalysis.result.environment.gbif,
        ...(result.environment?.gbif || {}),
      },
      marine_api: {
        ...initialAnalysis.result.environment.marine_api,
        ...(result.environment?.marine_api || {}),
      },
      noaa_wave: {
        ...initialAnalysis.result.environment.noaa_wave,
        ...(result.environment?.noaa_wave || {}),
      },
      openmeteo_wave: {
        ...initialAnalysis.result.environment.openmeteo_wave,
        ...(result.environment?.openmeteo_wave || {}),
      },
      live_sources:
        result.environment?.live_sources || initialAnalysis.result.environment.live_sources,
    },
  };
}
