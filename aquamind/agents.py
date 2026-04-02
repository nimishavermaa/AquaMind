from __future__ import annotations

from dataclasses import dataclass


@dataclass(frozen=True)
class PollutionResult:
    score: float
    severity: str
    pollution_type: str
    breakdown: dict[str, float]
    metrics: dict[str, float]
    raw_metrics: dict[str, float]
    explanation: str


@dataclass(frozen=True)
class BiodiversityResult:
    status: str
    baseline_species_count: int
    current_species_count: int
    calculated_decline_rate: float
    biodiversity_ratio: float
    confidence_score: float
    biodiversity_index: float
    species_health_distribution: list[dict[str, float | int | str]]
    observed_species: list[dict[str, float | int | str]]
    trend_graph_data: list[dict[str, float | int | str]]
    explanation: str


@dataclass(frozen=True)
class PolicyDecision:
    priority: str
    actions: list[str]
    reasoning: str


class PollutionAgent:
    def analyze(
        self,
        pollution_score: float,
        image_description: str | None = None,
        image_analysis: dict[str, object] | None = None,
        api_data_score: float | None = None,
        user_reports_score: float | None = None,
        inference_signals_score: float | None = None,
        pollution_metrics: dict[str, float] | None = None,
        raw_pollution_metrics: dict[str, float] | None = None,
    ) -> PollutionResult:
        if pollution_score >= 70:
            severity = "HIGH"
        elif pollution_score >= 40:
            severity = "MEDIUM"
        else:
            severity = "LOW"

        source = (image_description or "").lower()
        if "oil" in source or "slick" in source:
            pollution_type = "oil"
        elif any(token in source for token in ["plastic", "waste", "trash", "debris"]):
            pollution_type = "plastic"
        elif any(token in source for token in ["chemical", "foam", "discoloration"]):
            pollution_type = "chemical"
        elif pollution_score >= 70:
            pollution_type = "chemical"
        elif pollution_score >= 40:
            pollution_type = "plastic"
        else:
            pollution_type = "plastic"

        image_score = _safe_metric(
            image_analysis.get("image_analysis_score") if image_analysis else None,
            default=0.0,
        )
        breakdown = {
            "api_data": round(api_data_score or 0.0, 1),
            "image_analysis": round(image_score, 1),
            "user_reports": round(user_reports_score or 0.0, 1),
            "inference_signals": round(inference_signals_score or 0.0, 1),
        }
        explanation = (
            f"Pollution score of {pollution_score:.1f} indicates {severity.lower()} "
            f"{pollution_type} pollution pressure in the region."
        )
        if image_description:
            explanation += f" Observed imagery notes: {image_description}."

        return PollutionResult(
            score=round(pollution_score, 1),
            severity=severity,
            pollution_type=pollution_type,
            breakdown=breakdown,
            metrics=pollution_metrics or {},
            raw_metrics=raw_pollution_metrics or {},
            explanation=explanation,
        )


class BiodiversityAgent:
    def analyze(
        self,
        baseline_species_count: int,
        species_count: int,
        species_decline_rate: float,
        biodiversity_ratio: float,
        confidence_score: float,
        biodiversity_index: float,
        species_health_distribution: list[dict[str, float | int | str]],
        observed_species: list[dict[str, float | int | str]],
        historical_data: list[int] | None = None,
    ) -> BiodiversityResult:
        if species_decline_rate >= 30 or species_count < 80:
            status = "CRITICAL"
        elif species_decline_rate >= 10 or species_count < 150:
            status = "DECLINING"
        else:
            status = "STABLE"

        trend_graph_data = self._build_trend_graph(
            historical_data=historical_data or [],
            current_species_count=species_count,
        )
        explanation = (
            f"Baseline species count is {baseline_species_count} and current estimated species count "
            f"is {species_count}, producing a decline rate of {species_decline_rate:.1f}% and a "
            f"{status.lower()} ecosystem state."
        )
        return BiodiversityResult(
            status=status,
            baseline_species_count=baseline_species_count,
            current_species_count=species_count,
            calculated_decline_rate=species_decline_rate,
            biodiversity_ratio=biodiversity_ratio,
            confidence_score=confidence_score,
            biodiversity_index=biodiversity_index,
            species_health_distribution=species_health_distribution,
            observed_species=observed_species,
            trend_graph_data=trend_graph_data,
            explanation=explanation,
        )

    @staticmethod
    def _build_trend_graph(
        historical_data: list[int],
        current_species_count: int,
    ) -> list[dict[str, float | int | str]]:
        points: list[dict[str, float | int | str]] = []
        for index, value in enumerate(historical_data[-5:], start=1):
            points.append({"label": f"T-{len(historical_data[-5:]) - index + 1}", "value": value})
        points.append({"label": "Now", "value": current_species_count})
        return points


class PolicyAgent:
    def decide(
        self,
        pollution_severity: str,
        biodiversity_status: str,
        fishing_activity_level: str,
    ) -> PolicyDecision:
        actions: list[str] = []
        reasons: list[str] = []

        if pollution_severity == "HIGH":
            actions.extend(["cleanup deployment", "pollution alert"])
            reasons.append(
                "Pollution severity is HIGH, so immediate cleanup and public alerting are required"
            )

        if biodiversity_status == "CRITICAL":
            actions.extend(["fishing ban", "protected zone"])
            reasons.append(
                "Biodiversity status is CRITICAL, so habitat protection and fishing suspension are necessary"
            )

        if fishing_activity_level == "HIGH" and biodiversity_status == "DECLINING":
            actions.append("restrict fishing")
            reasons.append(
                "Fishing activity is HIGH while biodiversity is DECLINING, so fishing pressure should be reduced"
            )

        if not actions and pollution_severity == "LOW" and biodiversity_status == "STABLE":
            actions.append("monitoring only")
            reasons.append("Pollution and biodiversity indicators are stable, so monitoring is sufficient")

        priority = self._derive_priority(
            pollution_severity=pollution_severity,
            biodiversity_status=biodiversity_status,
            fishing_activity_level=fishing_activity_level,
        )

        reasoning = ". ".join(reasons) if reasons else "Conditions are mixed; continue monitoring and adaptive management"
        deduped_actions = list(dict.fromkeys(actions))
        return PolicyDecision(priority=priority, actions=deduped_actions, reasoning=reasoning)

    @staticmethod
    def _derive_priority(
        pollution_severity: str,
        biodiversity_status: str,
        fishing_activity_level: str,
    ) -> str:
        if pollution_severity == "HIGH" or biodiversity_status == "CRITICAL":
            return "HIGH"
        if biodiversity_status == "DECLINING" or fishing_activity_level == "HIGH":
            return "MEDIUM"
        return "LOW"


def _safe_metric(value: object, default: float = 0.0) -> float:
    try:
        return float(value)
    except (TypeError, ValueError):
        return default
