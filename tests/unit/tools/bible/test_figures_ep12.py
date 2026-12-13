"""Reconcile tests for episode 12's plug-in (tools/bible/figures_ep12.py): the rate grid agrees
with the bible at 3%, every figure follows from the shown numbers beside it, the ULAE and
cost-of-capital tables add up, and the liability reconciles from the undiscounted claims."""
import unittest
from decimal import ROUND_HALF_UP, Decimal

from tests.unit.tools.bible import _paths  # noqa: F401
from example import tiny_figures
import figures_ep12

E = figures_ep12.extra()
T = tiny_figures()


def d(x):
    return Decimal(str(x))


def money(x):
    return x.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)


def factor(x):
    return x.quantize(Decimal("0.0001"), rounding=ROUND_HALF_UP)


class TestDiscounting(unittest.TestCase):
    def test_school(self):
        s = E["school"]
        self.assertEqual((s["grows"], s["pv1"], s["pv2"]), (103, 97.09, 94.26))
        self.assertEqual(d(s["pv2"]), money(100 / d(s["f2"])))

    def test_grid_matches_bible_at_3(self):
        g = next(g for g in E["rate_grid"] if g["pct"] == 3)
        self.assertEqual(g["pv"], T["pv_end_year"]["pv"])
        self.assertEqual(g["pv"], 153.5)
        self.assertEqual(g["terms"], [t["pv"] for t in T["pv_end_year"]["terms"]])
        self.assertEqual(E["rate_grid"][0]["pv"], T["cash_flows"]["total"])

    def test_grid_falls_with_the_rate(self):
        pvs = [g["pv"] for g in E["rate_grid"]]
        self.assertEqual(pvs, sorted(pvs, reverse=True))
        for g in E["rate_grid"]:
            self.assertEqual(d(g["pv"]), sum(d(t) for t in g["terms"]))
            self.assertEqual(d(g["discount"]), d(T["cash_flows"]["total"]) - d(g["pv"]))

    def test_rate_up(self):
        r = E["rate_up"]
        self.assertEqual((r["to"], r["change"]), (151.48, -2.02))

    def test_wrong_year(self):
        w = E["wrong_year"]
        self.assertEqual([f["year"] for f in w["flows"]], [2026, 2027, 2028])
        self.assertEqual(w["pv"], 149.03)
        self.assertEqual(d(w["pv"]), sum(d(f["pv"]) for f in w["flows"]))
        self.assertEqual(d(w["gap"]), d(T["pv_end_year"]["pv"]) - d(w["pv"]))

    def test_d2_options_differ(self):
        x = E["d2"]
        self.assertEqual((x["right"], x["one_year"], x["times"], x["simple"]), (33.51, 34.51, 37.71, 33.54))
        self.assertEqual(x["right"], T["pv_end_year"]["terms"][1]["pv"])
        self.assertEqual(d(x["right"]), money(d(x["flow"]) / d(x["factor"])))

    def test_curve(self):
        c = E["curve"]
        self.assertEqual([t["rate_pct"] for t in c["terms"]], [2.5, 3, 3.25])
        for t in c["terms"]:
            self.assertEqual(d(t["pv"]), money(d(t["flow"]) / d(t["factor"])))
        self.assertEqual(d(c["pv"]), sum(d(t["pv"]) for t in c["terms"]))
        self.assertEqual(c["pv"], 153.94)


class TestExpensesAndMargins(unittest.TestCase):
    def test_paid_to_paid(self):
        u = E["ulae"]
        self.assertEqual([r["claims"] for r in u["rows"]], [175, 200, 266])
        for r in u["rows"]:
            self.assertEqual(d(r["ratio"]), factor(d(r["ulae"]) / d(r["claims"])))
        self.assertEqual(d(u["ratio"]), factor(d(u["total_ulae"]) / d(u["total_claims"])))
        self.assertEqual(u["ratio"], 0.05)

    def test_ulae_reserve_both_routes_agree(self):
        u = E["ulae"]
        self.assertEqual(u["reserve"], u["direct"])
        self.assertEqual(d(u["reserve"]), sum(d(f["ulae"]) for f in u["flows"]))
        for f in u["flows"]:
            self.assertEqual(d(f["ulae"]), money(d(u["ratio"]) * d(f["claims"])))
            self.assertEqual(d(f["pv"]), money(d(f["ulae"]) / d(f["factor"])))
        self.assertEqual((u["reserve"], u["pv"]), (8, 7.68))
        self.assertEqual(d(u["classic"]["reserve"]), money(d(u["ratio"]) * d(u["classic"]["base"])))

    def test_cost_of_capital(self):
        for key, margin in (("now", 3.2), ("from_2027", 2.54)):
            c = E["coc"][key]
            self.assertEqual(c["margin"], margin)
            for r in c["rows"]:
                self.assertEqual(d(r["capital"]), money(Decimal("0.25") * d(r["owed"])))
                self.assertEqual(d(r["cost"]), money(d(c["rate"]) * d(r["capital"])))
                self.assertEqual(d(r["pv"]), money(d(r["cost"]) / d(r["factor"])))
            self.assertEqual(d(c["margin"]), sum(d(r["pv"]) for r in c["rows"]))
        self.assertEqual([r["owed"] for r in E["coc"]["now"]["rows"]], [159.9, 48.75, 13.2])

    def test_risk_adjustment(self):
        r = E["ra"]
        self.assertEqual(r["se"], T["mack"]["total_se"])
        self.assertEqual(r["ra"], 24.3)
        self.assertEqual(d(r["ra"]), money(d(r["z"]) * d(r["se"])))

    def test_liability_reconciles(self):
        x = E["lic"]
        self.assertEqual(d(x["claims_pv"]), d(x["claims_undiscounted"]) - d(x["discount"]))
        self.assertEqual(d(x["best_estimate"]), d(x["claims_pv"]) + d(x["ulae_pv"]))
        self.assertEqual(d(x["total"]), d(x["best_estimate"]) + d(x["ra"]))
        self.assertEqual(x["total"], 185.48)
        self.assertEqual(d(x["total"]), d(x["claims_undiscounted"]) - d(x["discount"]) + d(x["ulae_pv"]) + d(x["ra"]))


if __name__ == "__main__":
    unittest.main()
