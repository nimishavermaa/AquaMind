from __future__ import annotations

from dataclasses import dataclass


VALID_FISHING_LEVELS = {"LOW", "MEDIUM", "HIGH"}


@dataclass(frozen=True)
class RegionInput:
    region: str
    pollution_score: int
    species_count: int
    species_decline_rate: float
    fishing_activity_level: str
    pollution_metrics: dict[str, float] | None = None
    image_description: str | None = None
    historical_data: list[int] | None = None
    image_analysis: dict[str, object] | None = None
    user_reports: float | None = None

    def __post_init__(self) -> None:
        if not 0 <= self.pollution_score <= 100:
            raise ValueError("pollution_score must be between 0 and 100")
        if self.species_count < 0:
            raise ValueError("species_count must be non-negative")
        if self.species_decline_rate < 0:
            raise ValueError("species_decline_rate must be non-negative")
        if self.fishing_activity_level not in VALID_FISHING_LEVELS:
            raise ValueError("fishing_activity_level must be one of LOW, MEDIUM, HIGH")
        if self.historical_data is not None and not self.historical_data:
            raise ValueError("historical_data must not be empty when provided")
        if self.pollution_metrics is not None and not isinstance(self.pollution_metrics, dict):
            raise ValueError("pollution_metrics must be an object when provided")
