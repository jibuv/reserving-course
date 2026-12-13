"""Capstone figures: real data loaded, checks pass, totals reconcile, and the package agrees."""
import unittest

from tests.unit.tools.bible import _paths  # noqa: F401
import figures_ep15 as cap

E = cap.extra()


class TestCapstone(unittest.TestCase):
    def test_data_and_checks(self):
        self.assertEqual(E["company"], "Employers Mut Co Of Des Moines")
        self.assertTrue(all(E["checks"].values()))
        self.assertEqual(E["paid"]["1988"][-1], 44431)
        self.assertEqual(len(E["paid"]["1997"]), 1)

    def test_totals_reconcile(self):
        self.assertEqual(E["paid_cl"]["total"], sum(r["reserve"] for r in E["paid_cl"]["rows"]))
        self.assertEqual(sum(E["cash_flows"].values()), E["cash_flow_total"])
        self.assertLessEqual(abs(E["cash_flow_total"] - E["paid_cl"]["total"]), 20)  # ladder vs CDF rounding
        self.assertEqual(E["incurred_based_total"], E["case_total"] + E["incurred_cl"]["total"])

    def test_agrees_with_chainladder_package(self):
        # chainladder 0.10.1 on the same triangle: reserve 70,571.2 (full precision); Mack total s.e.
        # 4,152.5 with sigma_interpolation="mack" (Mack's rule, as here); 4,154.8 with its default.
        self.assertAlmostEqual(E["paid_cl"]["total"], 70571.2, delta=10)
        self.assertAlmostEqual(E["mack_total_se"], 4152.5, delta=1)
        self.assertEqual(E["cape_cod"]["elr"], 0.8597)

    def test_outcome(self):
        self.assertEqual(E["actual"]["error_cl"], E["actual"]["future_paid"] - E["paid_cl"]["total"])


if __name__ == "__main__":
    unittest.main()
