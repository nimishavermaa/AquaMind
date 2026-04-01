from __future__ import annotations

import json

from aquamind import AquaMindSystem, RegionInput


def main() -> None:
    sample_input = RegionInput(
        region="Arabian Sea Zone A",
        pollution_score=78,
        species_count=120,
        species_decline_rate=35.0,
        fishing_activity_level="HIGH",
    )

    system = AquaMindSystem()
    result = system.analyze(sample_input)
    print(json.dumps(result, indent=2))


if __name__ == "__main__":
    main()
