"""Reconcile tests for episode 1's crash figures (tools/bible/figures_ep01.py)."""
import unittest

from tests.unit.tools.bible import _paths  # noqa: F401
import figures_ep01
from example import tiny_figures

X = figures_ep01.extra()
C = X["crash"]


class TestCrash(unittest.TestCase):
    def test_story_dates(self):
        self.assertEqual(C["date"], "2023-03-03")
        self.assertEqual(C["own_damage"]["reporting_delay_days"], 1)
        self.assertEqual(C["injury"]["reporting_delay_days"], 109)

    def test_own_damage_is_short_tail(self):
        self.assertLess(C["own_damage"]["life_days"], 92)

    def test_injury_is_long_tail(self):
        days = C["injury"]["life_days"]
        self.assertTrue(2.5 * 365 < days < 3.5 * 365, days)
        self.assertGreaterEqual(len(C["injury"]["payments"]), 3)

    def test_ultimate_is_the_sum_of_payments(self):
        for part in ("own_damage", "injury"):
            self.assertEqual(C[part]["ultimate"], sum(p["paid"] for p in C[part]["payments"]))
        self.assertEqual(C["ultimate"], C["own_damage"]["ultimate"] + C["injury"]["ultimate"])

    def test_every_snapshot_adds_up_to_the_same_ultimate(self):
        for iso, s in C["snapshots"].items():
            self.assertEqual(s["paid"] + s["case"] + s["ibnr"], C["ultimate"], iso)
            self.assertEqual(s["incurred"], s["paid"] + s["case"], iso)
            self.assertEqual(s["ibnr"], s["ibner"] + s["pure_ibnr"], iso)
            self.assertEqual(s["reserve"], s["case"] + s["ibnr"], iso)
            for part in s["parts"].values():
                self.assertGreaterEqual(part["ibner"], 0)

    def test_first_snapshot_has_pure_ibnr_only_for_the_unreported_injury(self):
        s = C["snapshots"]["2023-03-31"]
        self.assertEqual(s["pure_ibnr"], C["injury"]["ultimate"])
        self.assertEqual(s["paid"], 0)

    def test_settlement_snapshot_is_all_paid(self):
        s = C["snapshots"]["2026-02-14"]
        self.assertEqual((s["paid"], s["case"], s["ibnr"]), (C["ultimate"], 0, 0))

    def test_dataframe_has_five_events(self):
        self.assertEqual(len(C["dataframe"]), 5)
        self.assertEqual(C["dataframe_paid_total"], C["own_damage"]["ultimate"])

    def test_crash_is_not_in_the_tiny_figures(self):
        t = tiny_figures()
        self.assertEqual(t["data"]["paid"]["2023"], [135, 210])


if __name__ == "__main__":
    unittest.main()
