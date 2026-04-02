from __future__ import annotations

import json
import os
from dataclasses import dataclass
from typing import Any
from urllib.error import HTTPError, URLError
from urllib.parse import urlencode
from urllib.request import Request, urlopen
from xml.etree import ElementTree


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


def fetch_text(url: str, timeout: float = 8.0) -> str | None:
    request = Request(url, headers={"User-Agent": DEFAULT_USER_AGENT})
    try:
        with urlopen(request, timeout=timeout) as response:
            return response.read().decode("utf-8")
    except (HTTPError, URLError, TimeoutError, UnicodeDecodeError):
        return None


@dataclass(frozen=True)
class GBIFSpeciesSummary:
    baseline_species_count: int | None
    source_mode: str
    source_url: str | None


@dataclass(frozen=True)
class GBIFObservedSpeciesSummary:
    species_names: list[str]
    source_mode: str
    source_url: str | None


@dataclass(frozen=True)
class MarineWeatherSummary:
    sea_surface_temperature: float | None
    wave_height: float | None
    wave_direction: float | None
    ocean_current_velocity: float | None
    source_mode: str
    source_url: str | None


@dataclass(frozen=True)
class NOAAWaveSummary:
    wave_direction_deg: float | None
    wave_direction_label: str | None
    station_id: str | None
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

    def get_observed_species(
        self,
        latitude: float,
        longitude: float,
        region_span: float = 1.5,
        limit: int = 30,
    ) -> GBIFObservedSpeciesSummary:
        geometry = _bbox_to_wkt(
            min_lat=latitude - region_span,
            max_lat=latitude + region_span,
            min_lon=longitude - region_span,
            max_lon=longitude + region_span,
        )
        params = urlencode(
            {
                "geometry": geometry,
                "limit": limit,
                "has_coordinate": "true",
                "occurrence_status": "PRESENT",
                "year": "2022,2026",
            }
        )
        url = f"{self.base_url}?{params}"
        payload = fetch_json(url)
        if not payload:
            return GBIFObservedSpeciesSummary(
                species_names=[],
                source_mode="fallback",
                source_url=url,
            )

        species_names: list[str] = []
        for result in payload.get("results") or []:
            name = result.get("species") or result.get("scientificName") or result.get("genericName")
            if not name:
                continue
            normalized = str(name).strip()
            if not normalized or normalized in species_names:
                continue
            species_names.append(normalized)
            if len(species_names) >= 12:
                break

        return GBIFObservedSpeciesSummary(
            species_names=species_names,
            source_mode="live" if species_names else "fallback",
            source_url=url,
        )


class OpenMeteoClient:
    base_url = "https://marine-api.open-meteo.com/v1/marine"
    weather_base_url = "https://api.open-meteo.com/v1/forecast"

    def get_marine_conditions(self, latitude: float, longitude: float) -> MarineWeatherSummary:
        params = urlencode(
            {
                "latitude": latitude,
                "longitude": longitude,
                "current": "sea_surface_temperature,wave_height,wave_direction,ocean_current_velocity",
                "timezone": "auto",
            }
        )
        url = f"{self.base_url}?{params}"
        payload = fetch_json(url)
        if not payload:
            return MarineWeatherSummary(
                sea_surface_temperature=None,
                wave_height=None,
                wave_direction=None,
                ocean_current_velocity=None,
                source_mode="fallback",
                source_url=url,
            )

        current = payload.get("current") or {}
        return MarineWeatherSummary(
            sea_surface_temperature=_safe_float(current.get("sea_surface_temperature")),
            wave_height=_safe_float(current.get("wave_height")),
            wave_direction=_safe_float(current.get("wave_direction")),
            ocean_current_velocity=_safe_float(current.get("ocean_current_velocity")),
            source_mode="live",
            source_url=url,
        )

    def get_weather_direction(self, latitude: float, longitude: float) -> MarineWeatherSummary:
        params = urlencode(
            {
                "latitude": latitude,
                "longitude": longitude,
                "current": "wind_direction_10m",
                "timezone": "auto",
            }
        )
        url = f"{self.weather_base_url}?{params}"
        payload = fetch_json(url)
        if not payload:
            return MarineWeatherSummary(
                sea_surface_temperature=None,
                wave_height=None,
                wave_direction=None,
                ocean_current_velocity=None,
                source_mode="fallback",
                source_url=url,
            )

        current = payload.get("current") or {}
        return MarineWeatherSummary(
            sea_surface_temperature=None,
            wave_height=None,
            wave_direction=_safe_float(current.get("wind_direction_10m")),
            ocean_current_velocity=None,
            source_mode="live" if current.get("wind_direction_10m") is not None else "fallback",
            source_url=url,
        )


class NOAAClient:
    station_index_url = "https://www.ndbc.noaa.gov/activestations.xml"
    realtime_base_url = "https://www.ndbc.noaa.gov/data/realtime2"

    def get_wave_direction(self, latitude: float, longitude: float) -> NOAAWaveSummary:
        station_index = fetch_text(self.station_index_url)
        if not station_index:
            return NOAAWaveSummary(
                wave_direction_deg=None,
                wave_direction_label=None,
                station_id=None,
                source_mode="fallback",
                source_url=self.station_index_url,
            )

        try:
            root = ElementTree.fromstring(station_index)
        except ElementTree.ParseError:
            return NOAAWaveSummary(
                wave_direction_deg=None,
                wave_direction_label=None,
                station_id=None,
                source_mode="fallback",
                source_url=self.station_index_url,
            )

        candidates: list[tuple[float, str]] = []
        for station in root.findall(".//station"):
            station_id = station.attrib.get("id")
            lat = _safe_float(station.attrib.get("lat"))
            lon = _safe_float(station.attrib.get("lon"))
            if not station_id or lat is None or lon is None:
                continue
            distance = ((lat - latitude) ** 2) + ((lon - longitude) ** 2)
            candidates.append((distance, station_id))

        for _, station_id in sorted(candidates, key=lambda item: item[0])[:120]:
            station_url = f"{self.realtime_base_url}/{station_id}.txt"
            payload = fetch_text(station_url)
            if not payload:
                continue

            direction = _parse_ndbc_wave_direction(payload)
            if direction is None:
                continue

            return NOAAWaveSummary(
                wave_direction_deg=direction,
                wave_direction_label=_degrees_to_compass(direction),
                station_id=station_id,
                source_mode="live",
                source_url=station_url,
            )

        return NOAAWaveSummary(
            wave_direction_deg=None,
            wave_direction_label=None,
            station_id=None,
            source_mode="fallback",
            source_url=self.station_index_url,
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


def _parse_ndbc_wave_direction(payload: str) -> float | None:
    lines = [line.strip() for line in payload.splitlines() if line.strip()]
    if len(lines) < 3:
        return None

    headers = lines[0].lstrip("#").split()
    values = lines[2].split()
    for field in ("MWD", "WDIR"):
        if field not in headers:
            continue
        index = headers.index(field)
        if index >= len(values):
            continue
        direction = _safe_float(values[index])
        if direction is None:
            continue
        return direction % 360.0
    return None


def _degrees_to_compass(degrees: float) -> str:
    directions = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"]
    index = int((degrees + 22.5) // 45) % len(directions)
    return directions[index]
