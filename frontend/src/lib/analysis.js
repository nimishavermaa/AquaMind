export function detectPollutionFromImage(file, description) {
  const source = `${file?.name || ""} ${description || ""}`.toLowerCase();

  if (source.includes("oil") || source.includes("slick")) {
    return {
      type: "oil spill residue",
      severity: "HIGH",
    };
  }

  if (source.includes("plastic") || source.includes("waste") || source.includes("trash")) {
    return {
      type: "plastic accumulation",
      severity: "MEDIUM",
    };
  }

  return {
    type: "surface anomaly",
    severity: "LOW",
  };
}

export function riskFromAnalysis(result) {
  if (result.decision.priority === "HIGH") {
    return "HIGH";
  }
  if (result.decision.priority === "MEDIUM") {
    return "MEDIUM";
  }
  return "LOW";
}

export function mapRiskTone(risk) {
  if (risk === "HIGH") {
    return "#ff5f5f";
  }
  if (risk === "MEDIUM") {
    return "#ffb357";
  }
  return "#4dd7d1";
}

export function mapPriorityTone(priority) {
  if (priority === "HIGH") {
    return "danger";
  }
  if (priority === "MEDIUM") {
    return "warning";
  }
  return "info";
}

export function badgeClasses(value) {
  if (value === "HIGH" || value === "CRITICAL") {
    return "border-danger-400/30 bg-danger-400/15 text-rose-100 shadow-[0_0_28px_rgba(255,95,95,0.28)]";
  }
  if (value === "MEDIUM" || value === "DECLINING" || value === "STRESSED") {
    return "border-warning-400/30 bg-warning-400/15 text-amber-100";
  }
  return "border-aqua-400/30 bg-aqua-400/15 text-cyan-100";
}
