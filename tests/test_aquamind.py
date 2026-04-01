import unittest

from aquamind import AquaMindSystem, RegionInput


class AquaMindSystemTests(unittest.TestCase):
    def setUp(self) -> None:
        self.system = AquaMindSystem()

    def test_sample_input_produces_high_priority_response(self) -> None:
        result = self.system.analyze(
            RegionInput(
                region="Arabian Sea Zone A",
                pollution_score=78,
                species_count=120,
                species_decline_rate=35.0,
                fishing_activity_level="HIGH",
            )
        )

        self.assertEqual(result["pollution"]["severity"], "MEDIUM")
        self.assertEqual(result["pollution"]["pollution_type"], "plastic")
        self.assertEqual(result["biodiversity"]["status"], "CRITICAL")
        self.assertEqual(result["decision"]["priority"], "HIGH")
        self.assertGreater(len(result["biodiversity"]["trend_graph_data"]), 1)
        self.assertIn("fishing ban", result["decision"]["actions"])
        self.assertIn("protected zone", result["decision"]["actions"])

    def test_declining_biodiversity_and_high_fishing_restricts_fishing(self) -> None:
        result = self.system.analyze(
            RegionInput(
                region="Coastal Zone B",
                pollution_score=25,
                species_count=140,
                species_decline_rate=15.0,
                fishing_activity_level="HIGH",
            )
        )

        self.assertEqual(result["pollution"]["severity"], "LOW")
        self.assertEqual(result["biodiversity"]["status"], "DECLINING")
        self.assertGreater(result["biodiversity"]["decline_rate"], 10)
        self.assertIn("restrict fishing", result["decision"]["actions"])
        self.assertEqual(result["decision"]["priority"], "MEDIUM")

    def test_stable_conditions_result_in_monitoring_only(self) -> None:
        result = self.system.analyze(
            RegionInput(
                region="Reef Zone C",
                pollution_score=15,
                species_count=220,
                species_decline_rate=4.0,
                fishing_activity_level="LOW",
            )
        )

        self.assertEqual(result["pollution"]["severity"], "LOW")
        self.assertEqual(result["biodiversity"]["status"], "STABLE")
        self.assertEqual(result["decision"]["actions"], ["monitoring only"])
        self.assertEqual(result["decision"]["priority"], "LOW")
        self.assertEqual(result["environment"]["source_mode"], "mock")


if __name__ == "__main__":
    unittest.main()
