from __future__ import annotations

import json
import os
from dataclasses import dataclass
from typing import Any
from urllib.error import HTTPError, URLError
from urllib.parse import urlencode
from urllib.request import Request, urlopen


DEFAULT_USER_AGENT = os.getenv(
    "AQUAMIND_USER_AGENT",
    "AquaMind/0.1 (contact: local-demo)",
)


def fetch_json(url: str, timeout: float = 8.0) -> dict[str, Any] | None:
    request = Request(url, headers={"User-Agent": DEFAULT_USER_AGENT})
    try:
        with urlopen(request, timeout=timeout) as response:
            return json.loads(response.read().decode("utf-8"))
    except (HTTPError, URLError, TimeoutError, json.JSONDecodeError):
        return None


@dataclass(frozen=True)
class GBIFSpeciesSummary:
    baseline_species_count: int | None
    source_mode: str
    source_url: str | None


@dataclass(frozen=True)
class MarineWeatherSummary:
    sea_surface_temperature: float | None
    wave_height: float | None
    ocean_current_velocity: float | None
    source_mode: str
    source_url: str | None


class GBIFClient:
    base_url = "https://api.gbif.org/v1/occurrence/search"

    def get_species_baseline(
        self,
        latitude: float,
        longitude: float,
        region_span: float = 1.5,
    ) -> GBIFSpeciesSummary:
        geometry = _bbox_to_wkt(
            min_lat=latitude - region_span,
            max_lat=latitude + region_span,
            min_lon=longitude - region_span,
            max_lon=longitude + region_span,
        )
        params = urlencode(
            {
                "geometry": geometry,
                "limit": 0,
                "facet": "speciesKey",
                "facetLimit": 200,
                "year": "2019,2026",
                "has_coordinate": "true",
                "occurrence_status": "PRESENT",
            }
        )
        url = f"{self.base_url}?{params}"
        payload = fetch_json(url)
        if not payload:
            return GBIFSpeciesSummary(
                baseline_species_count=None,
                source_mode="fallback",
                source_url=url,
            )

        facets = payload.get("facets") or []
        species_count = 0
        for facet in facets:
            if facet.get("field") == "speciesKey":
                species_count = len(facet.get("counts") or [])
                break

        if species_count <= 0:
            return GBIFSpeciesSummary(
                baseline_species_count=None,
                source_mode="fallback",
                source_url=url,
            )

        return GBIFSpeciesSummary(
            baseline_species_count=species_count,
            source_mode="live",
            source_url=url,
        )


class OpenMeteoClient:
    base_url = "https://marine-api.open-meteo.com/v1/marine"

    def get_marine_conditions(self, latitude: float, longitude: float) -> MarineWeatherSummary:
        params = urlencode(
            {
                "latitude": latitude,
                "longitude": longitude,
                "current": "sea_surface_temperature,wave_height,ocean_current_velocity",
                "timezone": "auto",
            }
        )
        url = f"{self.base_url}?{params}"
        payload = fetch_json(url)
        if not payload:
            return MarineWeatherSummary(
                sea_surface_temperature=None,
                wave_height=None,
                ocean_current_velocity=None,
                source_mode="fallback",
                source_url=url,
            )

        current = payload.get("current") or {}
        return MarineWeatherSummary(
            sea_surface_temperature=_safe_float(current.get("sea_surface_temperature")),
            wave_height=_safe_float(current.get("wave_height")),
            ocean_current_velocity=_safe_float(current.get("ocean_current_velocity")),
            source_mode="live",
            source_url=url,
        )


def _bbox_to_wkt(min_lat: float, max_lat: float, min_lon: float, max_lon: float) -> str:
    return (
        "POLYGON(("
        f"{min_lon} {min_lat},"
        f"{max_lon} {min_lat},"
        f"{max_lon} {max_lat},"
        f"{min_lon} {max_lat},"
        f"{min_lon} {min_lat}"
        "))"
    )


def _safe_float(value: Any) -> float | None:
    try:
        return float(value)
    except (TypeError, ValueError):
        return None
