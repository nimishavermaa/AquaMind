from __future__ import annotations

from .agents import BiodiversityAgent, PolicyAgent, PollutionAgent
from .api_clients import GBIFClient, OpenMeteoClient
from .data import get_region_context, simulate_environment_snapshot
from .models import RegionInput


class AquaMindSystem:
    def __init__(
        self,
        pollution_agent: PollutionAgent | None = None,
        biodiversity_agent: BiodiversityAgent | None = None,
        policy_agent: PolicyAgent | None = None,
        gbif_client: GBIFClient | None = None,
        weather_client: OpenMeteoClient | None = None,
    ) -> None:
        self.pollution_agent = pollution_agent or PollutionAgent()
        self.biodiversity_agent = biodiversity_agent or BiodiversityAgent()
        self.policy_agent = policy_agent or PolicyAgent()
        self.gbif_client = gbif_client or GBIFClient()
        self.weather_client = weather_client or OpenMeteoClient()

    def analyze(self, region_input: RegionInput) -> dict[str, object]:
        region_context = get_region_context(region_input.region)
        historical_data = (
            region_input.historical_data
            if region_input.historical_data is not None
            else (
                list(region_context["historical_species_counts"])
                if region_context
                else None
            )
        )

        environment = simulate_environment_snapshot(region_input.region)
        gbif_summary = None
        marine_summary = None
        if region_context:
            latitude, longitude = region_context["coordinates"]
            gbif_summary = self.gbif_client.get_species_baseline(latitude, longitude)
            marine_summary = self.weather_client.get_marine_conditions(latitude, longitude)

        baseline_species_count = (
            gbif_summary.baseline_species_count
            if gbif_summary and gbif_summary.baseline_species_count
            else round(
                sum(historical_data or [region_input.species_count])
                / len(historical_data or [region_input.species_count])
            )
        )

        current_species_count, calculated_decline_rate, past_average = self._calculate_species_metrics(
            baseline_species_count=baseline_species_count,
            sightings=region_input.species_count,
            fishing_activity_level=region_input.fishing_activity_level,
            historical_data=historical_data or [region_input.species_count],
            image_analysis=region_input.image_analysis,
            marine_conditions=marine_summary,
        )
        effective_decline_rate = max(region_input.species_decline_rate, calculated_decline_rate)
        biodiversity_ratio = (
            current_species_count / baseline_species_count if baseline_species_count else 0.0
        )

        pollution_inputs = self._calculate_pollution_inputs(
            user_report_score=(
                float(region_input.user_reports)
                if region_input.user_reports is not None
                else float(region_input.pollution_score)
            ),
            image_analysis=region_input.image_analysis,
            environment=environment,
            marine_conditions=marine_summary,
        )
        computed_pollution_score = (
            pollution_inputs["api_data"] * 0.5
            + pollution_inputs["image_analysis"] * 0.3
            + pollution_inputs["user_reports"] * 0.1
            + pollution_inputs["inference_signals"] * 0.1
        )

        pollution = self.pollution_agent.analyze(
            pollution_score=computed_pollution_score,
            image_description=region_input.image_description,
            image_analysis=region_input.image_analysis,
            api_data_score=pollution_inputs["api_data"],
            user_reports_score=pollution_inputs["user_reports"],
            inference_signals_score=pollution_inputs["inference_signals"],
        )
        confidence_score = self._calculate_confidence_score(
            historical_data=historical_data or [],
            biodiversity_ratio=biodiversity_ratio,
            decline_rate=effective_decline_rate,
            gbif_summary=gbif_summary,
            marine_summary=marine_summary,
            temperature_c=environment["ocean"]["temperature_c"],
            image_analysis=region_input.image_analysis,
        )
        biodiversity = self.biodiversity_agent.analyze(
            baseline_species_count=baseline_species_count,
            species_count=current_species_count,
            species_decline_rate=effective_decline_rate,
            biodiversity_ratio=biodiversity_ratio,
            confidence_score=confidence_score,
            historical_data=historical_data,
        )
        decision = self.policy_agent.decide(
            pollution_severity=pollution.severity,
            biodiversity_status=biodiversity.status,
            fishing_activity_level=region_input.fishing_activity_level,
        )

        pollution_trend = (
            list(region_context["pollution_trend"])
            if region_context
            else [max(round(computed_pollution_score) - 10, 0), round(computed_pollution_score)]
        )
        pollution_trend[-1] = round(computed_pollution_score, 1)
        environment = self._merge_environment(environment, gbif_summary, marine_summary)

        return {
            "region": region_input.region,
            "source_mode": environment["source_mode"],
            "pollution": {
                "score": pollution.score,
                "severity": pollution.severity,
                "pollution_type": pollution.pollution_type,
                "breakdown": pollution.breakdown,
                "trend_graph_data": [
                    {"label": f"P-{len(pollution_trend) - index - 1}", "value": value}
                    for index, value in enumerate(pollution_trend[:-1])
                ]
                + [{"label": "Now", "value": pollution_trend[-1]}],
                "explanation": pollution.explanation,
            },
            "biodiversity": {
                "status": biodiversity.status,
                "baseline_species_count": biodiversity.baseline_species_count,
                "current_species_count": biodiversity.current_species_count,
                "decline_rate": round(biodiversity.calculated_decline_rate, 1),
                "biodiversity_ratio": round(biodiversity.biodiversity_ratio, 2),
                "confidence_score": round(biodiversity.confidence_score, 2),
                "past_average": round(past_average, 1),
                "trend_graph_data": biodiversity.trend_graph_data,
                "explanation": biodiversity.explanation,
            },
            "decision": {
                "priority": decision.priority,
                "actions": decision.actions,
                "reasoning": decision.reasoning,
            },
            "environment": environment,
        }

    @staticmethod
    def _calculate_species_metrics(
        baseline_species_count: int,
        sightings: int,
        fishing_activity_level: str,
        historical_data: list[int],
        image_analysis: dict[str, object] | None,
        marine_conditions: OpenMeteoClient | None,
    ) -> tuple[int, float, float]:
        past_average = float(baseline_species_count)
        fishing_penalty = {"LOW": 0.0, "MEDIUM": 0.06, "HIGH": 0.12}[fishing_activity_level]
        image_factor = 1.0
        if image_analysis:
            try:
                image_factor = float(image_analysis.get("fish_visibility_factor", 1.0))
            except (TypeError, ValueError):
                image_factor = 1.0

        marine_factor = 1.0
        if marine_conditions and marine_conditions.wave_height is not None:
            marine_factor -= min(max(float(marine_conditions.wave_height) - 1.5, 0.0) * 0.05, 0.18)

        api_current_proxy = past_average * marine_factor
        history_average = sum(historical_data) / len(historical_data)
        blended_current = round((sightings * 0.45) + (history_average * 0.2) + (api_current_proxy * 0.35))
        adjusted_current = max(int(round(blended_current * image_factor * (1 - fishing_penalty))), 0)
        decline_rate = (
            ((past_average - adjusted_current) / past_average) * 100 if past_average else 0.0
        )
        return adjusted_current, max(decline_rate, 0.0), past_average

    @staticmethod
    def _calculate_pollution_inputs(
        user_report_score: float,
        image_analysis: dict[str, object] | None,
        environment: dict[str, object],
        marine_conditions: OpenMeteoClient | None,
    ) -> dict[str, float]:
        image_score = 0.0
        if image_analysis:
            try:
                image_score = float(image_analysis.get("image_analysis_score", 0.0))
            except (TypeError, ValueError):
                image_score = 0.0

        if marine_conditions and marine_conditions.sea_surface_temperature is not None:
            temperature = float(marine_conditions.sea_surface_temperature)
            wave_height = float(marine_conditions.wave_height or 0.0)
            api_data_score = min(max((temperature - 24.0) * 9.0 + (wave_height * 8.0), 0.0), 100.0)
        else:
            weather = environment.get("weather", {})
            api_data_score = min(
                max(
                    float(weather.get("wind_kph", 0.0)) * 1.4
                    + float(weather.get("wave_height_m", 0.0)) * 10.0,
                    0.0,
                ),
                100.0,
            )

        inference_signals = min(max((api_data_score * 0.55) + (image_score * 0.45), 0.0), 100.0)
        return {
            "api_data": round(api_data_score, 1),
            "image_analysis": round(image_score, 1),
            "user_reports": round(float(user_report_score), 1),
            "inference_signals": round(inference_signals, 1),
        }

    @staticmethod
    def _merge_environment(
        fallback_environment: dict[str, object],
        gbif_summary: GBIFClient | None,
        marine_summary: OpenMeteoClient | None,
    ) -> dict[str, object]:
        environment = dict(fallback_environment)
        ocean = dict(environment["ocean"])
        weather = dict(environment["weather"])
        live_sources: list[str] = []

        if marine_summary and getattr(marine_summary, "source_mode", "fallback") == "live":
            ocean["temperature_c"] = marine_summary.sea_surface_temperature
            weather["wave_height_m"] = marine_summary.wave_height
            weather["ocean_current_velocity_kph"] = marine_summary.ocean_current_velocity
            live_sources.append("Open-Meteo")

        if gbif_summary and getattr(gbif_summary, "source_mode", "fallback") == "live":
            live_sources.append("GBIF")

        environment["source_mode"] = "live" if live_sources else "mock"
        environment["live_sources"] = live_sources
        environment["ocean"] = ocean
        environment["weather"] = weather
        environment["gbif"] = {
            "baseline_species_count": getattr(gbif_summary, "baseline_species_count", None),
            "source_mode": getattr(gbif_summary, "source_mode", "fallback"),
            "source_url": getattr(gbif_summary, "source_url", None),
        }
        environment["marine_api"] = {
            "source_mode": getattr(marine_summary, "source_mode", "fallback"),
            "source_url": getattr(marine_summary, "source_url", None),
        }
        return environment

    @staticmethod
    def _calculate_confidence_score(
        historical_data: list[int],
        biodiversity_ratio: float,
        decline_rate: float,
        gbif_summary: GBIFClient | None,
        marine_summary: OpenMeteoClient | None,
        temperature_c: float | int | None,
        image_analysis: dict[str, object] | None,
    ) -> float:
        score = 0.55

        if historical_data:
            score += min(len(historical_data), 6) * 0.03
            variability = max(historical_data) - min(historical_data)
            score += max(0.0, 0.12 - (variability / max(max(historical_data), 1)) * 0.2)

        if gbif_summary and getattr(gbif_summary, "source_mode", "fallback") == "live":
            score += 0.08
        if marine_summary and getattr(marine_summary, "source_mode", "fallback") == "live":
            score += 0.06
        if image_analysis:
            score += 0.05

        try:
            temp = float(temperature_c)
        except (TypeError, ValueError):
            temp = 26.0
        if temp > 26.0:
            score -= min((temp - 26.0) * 0.03, 0.14)

        if decline_rate > 30:
            score -= 0.03
        elif decline_rate < 10:
            score += 0.03

        if biodiversity_ratio < 0.5:
            score -= 0.03
        elif biodiversity_ratio > 0.8:
            score += 0.03

        return min(max(score, 0.35), 0.96)
