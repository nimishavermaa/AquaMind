from __future__ import annotations

from copy import deepcopy


MOCK_REGIONS: list[dict[str, object]] = [
    {
        "id": "arabian-sea-a",
        "name": "Arabian Sea Zone A",
        "coordinates": [17.6868, 66.9317],
        "risk": "HIGH",
        "historical_species_counts": [182, 176, 169, 158, 149, 141],
        "pollution_trend": [52, 59, 63, 68, 74, 78],
        "temperature_trend": [27.1, 27.4, 27.7, 28.0, 28.2, 28.5],
        "ecosystem_indicator": "Stress elevated",
        "weather": {
            "condition": "Monsoon drift",
            "wind_kph": 28,
            "wave_height_m": 2.4,
        },
        "pollution_dataset": "UNEP floating plastics proxy",
        "ocean_dataset": "NOAA ecosystem anomaly proxy",
        "default_inputs": {
            "pollution_score": 78,
            "species_count": 120,
            "decline_rate": 35.0,
            "fishing_activity_level": "HIGH",
        },
    },
    {
        "id": "bay-of-bengal-b",
        "name": "Bay of Bengal Sector B",
        "coordinates": [15.3173, 87.2665],
        "risk": "MEDIUM",
        "historical_species_counts": [191, 186, 182, 178, 171, 165],
        "pollution_trend": [31, 35, 39, 43, 45, 46],
        "temperature_trend": [28.2, 28.4, 28.5, 28.8, 29.0, 29.1],
        "ecosystem_indicator": "Pressure rising",
        "weather": {
            "condition": "Humid current shift",
            "wind_kph": 20,
            "wave_height_m": 1.7,
        },
        "pollution_dataset": "Coastal runoff proxy",
        "ocean_dataset": "NOAA chlorophyll proxy",
        "default_inputs": {
            "pollution_score": 46,
            "species_count": 158,
            "decline_rate": 14.0,
            "fishing_activity_level": "MEDIUM",
        },
    },
    {
        "id": "lakshadweep-c",
        "name": "Lakshadweep Conservation C",
        "coordinates": [10.5667, 72.6417],
        "risk": "LOW",
        "historical_species_counts": [224, 226, 229, 231, 228, 230],
        "pollution_trend": [16, 17, 18, 19, 18, 18],
        "temperature_trend": [26.4, 26.5, 26.7, 26.8, 26.8, 26.9],
        "ecosystem_indicator": "Stable reef activity",
        "weather": {
            "condition": "Clear waters",
            "wind_kph": 12,
            "wave_height_m": 1.1,
        },
        "pollution_dataset": "Marine debris watch proxy",
        "ocean_dataset": "Reef vitality proxy",
        "default_inputs": {
            "pollution_score": 18,
            "species_count": 228,
            "decline_rate": 5.0,
            "fishing_activity_level": "LOW",
        },
    },
    {
        "id": "andaman-d",
        "name": "Andaman Sea Sector D",
        "coordinates": [12.0000, 92.7000],
        "risk": "MEDIUM",
        "historical_species_counts": [214, 209, 205, 201, 195, 188],
        "pollution_trend": [24, 28, 31, 33, 36, 40],
        "temperature_trend": [27.4, 27.5, 27.6, 27.9, 28.1, 28.3],
        "ecosystem_indicator": "Reef stress rising",
        "weather": {
            "condition": "Warm equatorial flow",
            "wind_kph": 18,
            "wave_height_m": 1.5,
        },
        "pollution_dataset": "Tourism debris proxy",
        "ocean_dataset": "NOAA reef anomaly proxy",
        "default_inputs": {
            "pollution_score": 40,
            "species_count": 176,
            "decline_rate": 17.0,
            "fishing_activity_level": "MEDIUM",
        },
    },
    {
        "id": "gulf-of-mannar-e",
        "name": "Gulf of Mannar Reserve E",
        "coordinates": [8.9500, 79.2000],
        "risk": "HIGH",
        "historical_species_counts": [198, 193, 186, 179, 170, 162],
        "pollution_trend": [44, 49, 54, 60, 67, 71],
        "temperature_trend": [28.1, 28.4, 28.7, 29.0, 29.2, 29.4],
        "ecosystem_indicator": "Coral bleaching pressure",
        "weather": {
            "condition": "Hot shallow current",
            "wind_kph": 24,
            "wave_height_m": 1.9,
        },
        "pollution_dataset": "Industrial runoff proxy",
        "ocean_dataset": "Copernicus coral stress proxy",
        "default_inputs": {
            "pollution_score": 71,
            "species_count": 133,
            "decline_rate": 31.0,
            "fishing_activity_level": "HIGH",
        },
    },
    {
        "id": "sundarbans-f",
        "name": "Sundarbans Delta F",
        "coordinates": [21.9497, 88.9483],
        "risk": "MEDIUM",
        "historical_species_counts": [176, 172, 169, 166, 161, 157],
        "pollution_trend": [29, 30, 35, 38, 42, 47],
        "temperature_trend": [27.7, 27.9, 28.0, 28.3, 28.6, 28.8],
        "ecosystem_indicator": "Sediment and salinity stress",
        "weather": {
            "condition": "River plume mixing",
            "wind_kph": 22,
            "wave_height_m": 1.6,
        },
        "pollution_dataset": "Delta waste inflow proxy",
        "ocean_dataset": "Mangrove health proxy",
        "default_inputs": {
            "pollution_score": 47,
            "species_count": 144,
            "decline_rate": 18.0,
            "fishing_activity_level": "MEDIUM",
        },
    },
    {
        "id": "malacca-g",
        "name": "Malacca Passage G",
        "coordinates": [5.9000, 98.9000],
        "risk": "HIGH",
        "historical_species_counts": [188, 183, 177, 171, 164, 156],
        "pollution_trend": [48, 52, 57, 63, 70, 76],
        "temperature_trend": [28.5, 28.7, 28.9, 29.1, 29.3, 29.5],
        "ecosystem_indicator": "Shipping corridor contamination",
        "weather": {
            "condition": "Heavy vessel traffic waters",
            "wind_kph": 26,
            "wave_height_m": 2.1,
        },
        "pollution_dataset": "Shipping spill proxy",
        "ocean_dataset": "Transit stress indicator",
        "default_inputs": {
            "pollution_score": 76,
            "species_count": 128,
            "decline_rate": 34.0,
            "fishing_activity_level": "HIGH",
        },
    },
    {
        "id": "mozambique-h",
        "name": "Mozambique Channel H",
        "coordinates": [-18.5000, 41.8000],
        "risk": "LOW",
        "historical_species_counts": [236, 239, 241, 244, 242, 245],
        "pollution_trend": [14, 15, 17, 18, 19, 21],
        "temperature_trend": [25.9, 26.0, 26.2, 26.3, 26.5, 26.7],
        "ecosystem_indicator": "Pelagic corridor stable",
        "weather": {
            "condition": "Open channel current",
            "wind_kph": 14,
            "wave_height_m": 1.2,
        },
        "pollution_dataset": "Offshore watch proxy",
        "ocean_dataset": "Pelagic biomass proxy",
        "default_inputs": {
            "pollution_score": 21,
            "species_count": 226,
            "decline_rate": 6.0,
            "fishing_activity_level": "LOW",
        },
    },
    {
        "id": "great-barrier-i",
        "name": "Great Barrier Zone I",
        "coordinates": [-18.2871, 147.6992],
        "risk": "MEDIUM",
        "historical_species_counts": [247, 242, 238, 233, 226, 219],
        "pollution_trend": [20, 24, 27, 30, 34, 38],
        "temperature_trend": [27.0, 27.2, 27.5, 27.8, 28.1, 28.4],
        "ecosystem_indicator": "Thermal bleaching watch",
        "weather": {
            "condition": "Warm reef shelf waters",
            "wind_kph": 16,
            "wave_height_m": 1.4,
        },
        "pollution_dataset": "Reef runoff proxy",
        "ocean_dataset": "Coral bleaching watch proxy",
        "default_inputs": {
            "pollution_score": 38,
            "species_count": 194,
            "decline_rate": 16.0,
            "fishing_activity_level": "MEDIUM",
        },
    },
    {
        "id": "red-sea-j",
        "name": "Red Sea Corridor J",
        "coordinates": [20.5000, 38.8000],
        "risk": "MEDIUM",
        "historical_species_counts": [205, 201, 198, 194, 190, 184],
        "pollution_trend": [22, 26, 29, 33, 37, 41],
        "temperature_trend": [28.8, 29.0, 29.1, 29.3, 29.5, 29.7],
        "ecosystem_indicator": "Heat-stressed reef corridor",
        "weather": {
            "condition": "Warm saline current",
            "wind_kph": 19,
            "wave_height_m": 1.4,
        },
        "pollution_dataset": "Shipping lane runoff proxy",
        "ocean_dataset": "Red Sea thermal proxy",
        "default_inputs": {
            "pollution_score": 41,
            "species_count": 169,
            "decline_rate": 19.0,
            "fishing_activity_level": "MEDIUM",
        },
    },
    {
        "id": "persian-gulf-k",
        "name": "Persian Gulf Watch K",
        "coordinates": [26.6000, 52.2000],
        "risk": "HIGH",
        "historical_species_counts": [174, 170, 165, 159, 152, 146],
        "pollution_trend": [46, 51, 57, 62, 68, 74],
        "temperature_trend": [30.2, 30.5, 30.7, 31.1, 31.4, 31.7],
        "ecosystem_indicator": "Thermal and industrial stress",
        "weather": {
            "condition": "Hot enclosed gulf waters",
            "wind_kph": 21,
            "wave_height_m": 1.3,
        },
        "pollution_dataset": "Industrial harbor proxy",
        "ocean_dataset": "Extreme salinity proxy",
        "default_inputs": {
            "pollution_score": 74,
            "species_count": 121,
            "decline_rate": 33.0,
            "fishing_activity_level": "HIGH",
        },
    },
    {
        "id": "mediterranean-l",
        "name": "Mediterranean Basin L",
        "coordinates": [36.2000, 18.5000],
        "risk": "MEDIUM",
        "historical_species_counts": [192, 189, 185, 181, 176, 171],
        "pollution_trend": [27, 31, 33, 36, 40, 44],
        "temperature_trend": [24.8, 25.0, 25.3, 25.7, 26.0, 26.4],
        "ecosystem_indicator": "Shipping and warming pressure",
        "weather": {
            "condition": "Semi-enclosed basin circulation",
            "wind_kph": 17,
            "wave_height_m": 1.5,
        },
        "pollution_dataset": "Coastal urban runoff proxy",
        "ocean_dataset": "Mediterranean thermal watch proxy",
        "default_inputs": {
            "pollution_score": 44,
            "species_count": 152,
            "decline_rate": 15.0,
            "fishing_activity_level": "MEDIUM",
        },
    },
    {
        "id": "north-sea-m",
        "name": "North Sea Shelf M",
        "coordinates": [56.5000, 3.0000],
        "risk": "LOW",
        "historical_species_counts": [218, 221, 223, 220, 219, 217],
        "pollution_trend": [18, 20, 21, 23, 24, 26],
        "temperature_trend": [14.1, 14.4, 14.8, 15.0, 15.3, 15.6],
        "ecosystem_indicator": "Commercial but stable waters",
        "weather": {
            "condition": "Cold shelf turbulence",
            "wind_kph": 27,
            "wave_height_m": 2.2,
        },
        "pollution_dataset": "Shipping discharge proxy",
        "ocean_dataset": "Shelf productivity proxy",
        "default_inputs": {
            "pollution_score": 26,
            "species_count": 209,
            "decline_rate": 8.0,
            "fishing_activity_level": "LOW",
        },
    },
    {
        "id": "bering-sea-n",
        "name": "Bering Sea Frontier N",
        "coordinates": [58.8000, -176.2000],
        "risk": "LOW",
        "historical_species_counts": [241, 244, 246, 248, 245, 243],
        "pollution_trend": [12, 13, 14, 16, 17, 19],
        "temperature_trend": [6.4, 6.7, 7.0, 7.2, 7.4, 7.6],
        "ecosystem_indicator": "High productivity cold zone",
        "weather": {
            "condition": "Cold nutrient-rich frontier",
            "wind_kph": 31,
            "wave_height_m": 2.6,
        },
        "pollution_dataset": "Low industrial exposure proxy",
        "ocean_dataset": "Cold-water biomass proxy",
        "default_inputs": {
            "pollution_score": 19,
            "species_count": 232,
            "decline_rate": 5.0,
            "fishing_activity_level": "LOW",
        },
    },
    {
        "id": "south-china-sea-o",
        "name": "South China Sea Reach O",
        "coordinates": [14.8000, 114.2000],
        "risk": "HIGH",
        "historical_species_counts": [201, 196, 191, 185, 178, 170],
        "pollution_trend": [42, 48, 55, 61, 69, 73],
        "temperature_trend": [28.4, 28.7, 28.9, 29.2, 29.4, 29.6],
        "ecosystem_indicator": "Pressure from transit and runoff",
        "weather": {
            "condition": "Dense shipping and storm corridor",
            "wind_kph": 25,
            "wave_height_m": 2.0,
        },
        "pollution_dataset": "Transit corridor spill proxy",
        "ocean_dataset": "Regional anomaly proxy",
        "default_inputs": {
            "pollution_score": 73,
            "species_count": 137,
            "decline_rate": 29.0,
            "fishing_activity_level": "HIGH",
        },
    },
    {
        "id": "caribbean-p",
        "name": "Caribbean Reef Arc P",
        "coordinates": [15.4000, -74.1000],
        "risk": "MEDIUM",
        "historical_species_counts": [228, 223, 219, 214, 208, 201],
        "pollution_trend": [24, 28, 31, 35, 39, 43],
        "temperature_trend": [27.6, 27.9, 28.1, 28.4, 28.7, 29.0],
        "ecosystem_indicator": "Reef decline under warming",
        "weather": {
            "condition": "Tourism and hurricane exposure",
            "wind_kph": 20,
            "wave_height_m": 1.8,
        },
        "pollution_dataset": "Tourism runoff proxy",
        "ocean_dataset": "Coral resilience proxy",
        "default_inputs": {
            "pollution_score": 43,
            "species_count": 176,
            "decline_rate": 20.0,
            "fishing_activity_level": "MEDIUM",
        },
    },
    {
        "id": "california-current-q",
        "name": "California Current Q",
        "coordinates": [34.9000, -123.1000],
        "risk": "LOW",
        "historical_species_counts": [216, 214, 213, 211, 209, 206],
        "pollution_trend": [16, 18, 20, 23, 24, 27],
        "temperature_trend": [16.8, 17.0, 17.2, 17.5, 17.8, 18.1],
        "ecosystem_indicator": "Cool productive current",
        "weather": {
            "condition": "Upwelling coastal current",
            "wind_kph": 18,
            "wave_height_m": 1.9,
        },
        "pollution_dataset": "Coastal monitoring proxy",
        "ocean_dataset": "Upwelling productivity proxy",
        "default_inputs": {
            "pollution_score": 27,
            "species_count": 198,
            "decline_rate": 9.0,
            "fishing_activity_level": "LOW",
        },
    },
]


def list_regions() -> list[dict[str, object]]:
    return deepcopy(MOCK_REGIONS)


def get_region_context(region_name: str) -> dict[str, object] | None:
    normalized = region_name.strip().lower()
    for region in MOCK_REGIONS:
        if str(region["name"]).lower() == normalized:
            return deepcopy(region)
    return None


def simulate_environment_snapshot(region_name: str) -> dict[str, object]:
    context = get_region_context(region_name)
    if context:
        weather = dict(context["weather"])
        weather.setdefault("wave_direction", _estimate_wave_direction_label(str(context["name"])))
        return {
            "source_mode": "mock",
            "ocean": {
                "dataset": context["ocean_dataset"],
                "temperature_c": context["temperature_trend"][-1],
                "ecosystem_indicator": context["ecosystem_indicator"],
            },
            "weather": weather,
            "pollution_dataset": context["pollution_dataset"],
        }

    return {
        "source_mode": "mock",
        "ocean": {
            "dataset": "Regional baseline proxy",
            "temperature_c": 27.0,
            "ecosystem_indicator": "Baseline observation",
        },
        "weather": {
            "condition": "Open water",
            "wind_kph": 16,
            "wave_height_m": 1.4,
            "wave_direction": _estimate_wave_direction_label(region_name),
        },
        "pollution_dataset": "Open dataset fallback",
    }


def simulate_image_analysis(
    filename: str | None = None,
    description: str | None = None,
) -> dict[str, object]:
    source = f"{filename or ''} {description or ''}".lower()

    pollution_type = "chemical"
    severity = "LOW"
    biodiversity_impact = "Minor visibility disruption"
    fish_visibility = "NORMAL"
    image_analysis_score = 12.0
    fish_visibility_factor = 1.0

    if "oil" in source or "slick" in source:
        pollution_type = "oil"
        severity = "HIGH"
        biodiversity_impact = "Surface oxygen exchange is likely impaired"
        fish_visibility = "LOW"
        image_analysis_score = 88.0
        fish_visibility_factor = 0.68
    elif any(token in source for token in ["plastic", "trash", "waste", "debris"]):
        pollution_type = "plastic"
        severity = "MEDIUM"
        biodiversity_impact = "Entanglement and ingestion risk is elevated"
        fish_visibility = "MEDIUM"
        image_analysis_score = 62.0
        fish_visibility_factor = 0.84
    elif any(token in source for token in ["foam", "chemical", "discoloration"]):
        pollution_type = "chemical"
        severity = "HIGH"
        biodiversity_impact = "Water quality stress may reduce species presence"
        fish_visibility = "LOW"
        image_analysis_score = 80.0
        fish_visibility_factor = 0.72

    return {
        "pollution_detected": severity != "LOW" or bool(source.strip()),
        "pollution_type": pollution_type,
        "severity": severity,
        "fish_visibility": fish_visibility,
        "fish_visibility_factor": fish_visibility_factor,
        "image_analysis_score": image_analysis_score,
        "estimated_biodiversity_impact": biodiversity_impact,
    }


def _estimate_wave_direction_label(seed: str) -> str:
    directions = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"]
    value = sum(ord(char) for char in seed)
    direction = directions[value % len(directions)]
    degrees = (value * 37) % 360
    return f"{direction} ({degrees:.1f}°)"
