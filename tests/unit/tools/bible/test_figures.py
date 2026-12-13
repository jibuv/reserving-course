"""Reconcile tests: every shown figure agrees with the shown numbers it is computed from,
and the headline figures match the syllabus (SYLLABUS.md section 4, as revised)."""
import unittest
from decimal import ROUND_HALF_UP, Decimal

from tests.unit.tools.bible import _paths  # noqa: F401
from example import tiny_figures

T = tiny_figures()


def d(x):
    return Decimal(str(x))


def r(x, dp):
    return x.quantize(Decimal(1).scaleb(-dp), rounding=ROUND_HALF_UP)


class TestHeadlines(unittest.TestCase):
    def test_paid_chain_ladder(self):
        self.assertEqual([f["f"] for f in T["paid_cl"]["factors"]], [1.5, 1.1, 1.05])
        self.assertEqual([r["ultimate"] for r in T["paid_cl"]["rows"]], [168, 213.15, 242.55, 277.2])
        self.assertEqual(T["paid_cl"]["total_reserve"], 159.9)

    def test_other_methods(self):
        self.assertEqual(T["elr_method"]["total_reserve"], 179)
        self.assertEqual(T["bf"]["total_reserve"], 151.11)
        self.assertEqual(T["cape_cod"]["elr"], 0.771)
        self.assertEqual(T["cape_cod"]["total_reserve"], 145.63)
        self.assertEqual(T["benktander"]["rows"][3]["ultimate"], 273.41)
        self.assertEqual(T["tail"]["tail"], 1.0199)
        self.assertEqual(T["pv_end_year"]["pv"], 153.5)
        self.assertEqual(T["duration"]["duration"], 1.38)

    def test_mack(self):
        self.assertEqual(T["mack"]["sigma2"], [0.4333, 0.3056, 0.2155])
        self.assertEqual([r["se"] for r in T["mack"]["rows"]], [0, 9.96, 15.41, 20.59])
        self.assertEqual(T["mack"]["total_se"], 36.03)  # chainladder 0.10.1 MackChainladder agrees


class TestReconcile(unittest.TestCase):
    def test_totals_are_sums_of_shown_parts(self):
        for key in ("paid_cl", "incurred_cl", "elr_method", "bf", "cape_cod"):
            rows = T[key]["rows"]
            self.assertEqual(d(T[key]["total_reserve"]), sum(d(x["reserve"]) for x in rows), key)

    def test_chain_ladder_products_use_shown_inputs(self):
        for key in ("paid_cl", "incurred_cl", "counts_cl"):
            cl = T[key]
            for row in cl["rows"]:
                self.assertEqual(d(row["ultimate"]), r(d(row["latest"]) * d(row["cdf"]), 2))
                self.assertEqual(d(row["reserve"]), d(row["ultimate"]) - d(row["latest"]))
            f = [d(x["f"]) for x in cl["factors"]]
            c = cl["cdf"]
            self.assertEqual(d(c["36"]), f[2])
            self.assertEqual(d(c["24"]), r(f[1] * d(c["36"]), 4))
            self.assertEqual(d(c["12"]), r(f[0] * d(c["24"]), 4))

    def test_bf_is_unpaid_times_expected(self):
        for row in T["bf"]["rows"] + T["cape_cod"]["rows"]:
            self.assertEqual(d(row["reserve"]), r(d(row["unpaid"]) * d(row["expected"]), 2))
            self.assertEqual(d(row["unpaid"]), 1 - d(row["z"]))

    def test_bf_is_the_credibility_blend(self):
        cl = {x["year"]: d(x["ultimate"]) for x in T["paid_cl"]["rows"]}
        for row in T["bf"]["rows"]:
            blend = d(row["z"]) * cl[row["year"]] + d(row["unpaid"]) * d(row["expected"])
            self.assertLessEqual(abs(blend - d(row["ultimate"])), Decimal("0.01"))

    def test_cape_cod_elr_is_paid_over_used_premium(self):
        cc = T["cape_cod"]
        self.assertEqual(d(cc["total_used"]), sum(d(v) for v in cc["used_premium"].values()))
        self.assertEqual(d(cc["elr"]), r(d(cc["total_paid"]) / d(cc["total_used"]), 4))

    def test_cash_flows_sum_to_the_reserve(self):
        self.assertEqual(d(T["cash_flows"]["total"]), d(T["paid_cl"]["total_reserve"]))
        self.assertEqual(d(T["pv_end_year"]["pv"]), sum(d(t["pv"]) for t in T["pv_end_year"]["terms"]))
        self.assertEqual(d(T["pv_end_year"]["discount"]), d(T["cash_flows"]["total"]) - d(T["pv_end_year"]["pv"]))

    def test_ave_for_ay2024_is_one_factor_step(self):
        self.assertEqual(T["ave"]["by_accident_year"]["2024"], 80)
        self.assertEqual(T["ave"]["difference"], 8.85)

    def test_severity_uses_shown_ultimates(self):
        cl = {x["year"]: d(x["ultimate"]) for x in T["paid_cl"]["rows"]}
        cnt = {x["year"]: d(x["ultimate"]) for x in T["counts_cl"]["rows"]}
        for y, sev in T["severity"].items():
            self.assertEqual(d(sev), r(cl[int(y)] / cnt[int(y)], 2))

    def test_incrementals_rebuild_the_cumulatives(self):
        for y, inc in T["incremental_paid"].items():
            running, rebuilt = 0, []
            for v in inc:
                running += v
                rebuilt.append(running)
            self.assertEqual(rebuilt, T["data"]["paid"][y])


if __name__ == "__main__":
    unittest.main()
