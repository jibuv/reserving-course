"""Reconcile tests for episode 6's plug-in (tools/bible/figures_ep06.py): the slider grid
agrees with the bible at 80%, every figure follows from the shown numbers beside it, and the
blend proof, Benktander and the circular-ELR trap close exactly."""
import unittest
from decimal import ROUND_HALF_UP, Decimal

from tests.unit.tools.bible import _paths  # noqa: F401
from example import tiny_figures
import figures_ep06

E = figures_ep06.extra()
T = tiny_figures()


def d(x):
    return Decimal(str(x))


def money(x):
    return x.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)


def factor(x):
    return x.quantize(Decimal("0.0001"), rounding=ROUND_HALF_UP)


class TestGrid(unittest.TestCase):
    def test_stops(self):
        self.assertEqual(E["elr_stops"], [60, 65, 70, 75, 80, 85, 90, 95, 100])
        self.assertEqual([g["elr_pct"] for g in E["elr_grid"]], E["elr_stops"])

    def test_80_matches_bible(self):
        g = next(g for g in E["elr_grid"] if g["elr_pct"] == 80)
        self.assertEqual(g["bf_total"], T["bf"]["total_reserve"])
        self.assertEqual(g["elr_total"], T["elr_method"]["total_reserve"])
        self.assertEqual([r["bf_reserve"] for r in g["rows"]], [0, 10.66, 32.21, 108.24])
        self.assertEqual(g["bf_total"], 151.11)
        self.assertEqual(g["elr_total"], 179)

    def test_every_cell_follows_the_rule(self):
        for g in E["elr_grid"]:
            for r in g["rows"]:
                prem = T["data"]["premium"][str(r["year"])]
                self.assertEqual(d(r["expected"]), money(d(g["elr_pct"]) / 100 * prem))
                self.assertEqual(d(r["bf_reserve"]), money(d(r["unpaid"]) * d(r["expected"])))
                self.assertEqual(d(r["bf_ultimate"]), d(r["paid"]) + d(r["bf_reserve"]))
                self.assertEqual(d(r["elr_reserve"]), d(r["elr_ultimate"]) - d(r["paid"]))
            self.assertEqual(d(g["bf_total"]), sum(d(r["bf_reserve"]) for r in g["rows"]))

    def test_bf_between_elr_and_cl(self):
        for g in E["elr_grid"]:
            for r in g["rows"]:
                lo, hi = sorted([r["elr_ultimate"], r["cl_ultimate"]])
                self.assertTrue(lo <= r["bf_ultimate"] <= hi or r["z"] == 1)


class TestEpisodeFigures(unittest.TestCase):
    def test_shift(self):
        s = E["shift"]["rows"][3]
        self.assertEqual((s["elr"], s["bf"], s["cl"], s["wrong_z"]), (32, 13.53, 0, 18.47))
        self.assertEqual(d(s["bf"]), money(d(s["unpaid"]) * d(s["elr"])))
        self.assertEqual(E["shift"]["rows"][0]["bf"], 0)

    def test_noise(self):
        n = E["noise"]
        self.assertEqual((n["noisy_ultimate"], n["change"]), (294.53, 17.33))
        self.assertEqual(d(n["noisy_ultimate"]), money(d(n["noisy"]) * d(n["cdf"])))

    def test_d2(self):
        x = E["d2"]
        self.assertEqual((x["right"], x["used_developed"], x["no_elr"], x["cl_reserve"], x["elr_reserve"]),
                         (32.21, 207.79, 40.26, 32.55, 30))
        self.assertEqual(len({x["right"], x["used_developed"], x["no_elr"], x["cl_reserve"]}), 4)

    def test_proof_closes(self):
        for p in E["proof"]:
            self.assertEqual(p["z_cl"], p["paid"])
            self.assertEqual(d(p["bf_reserve"]), money(d(p["unpaid"]) * d(p["expected"])))
            self.assertEqual(d(p["bf_ultimate"]), d(p["z_cl"]) + d(p["bf_reserve"]))
        self.assertEqual([p["z"] for p in E["proof"]], [1, 0.9524, 0.8658, 0.5772])

    def test_benktander(self):
        b = E["benktander_blend"]
        self.assertEqual(b["ultimate"], T["benktander"]["rows"][3]["ultimate"])
        self.assertEqual(b["ultimate"], 273.41)
        self.assertEqual(d(b["unpaid_sq"]), factor(d(b["unpaid"]) ** 2))
        steps = E["benktander_steps"]
        self.assertEqual([s["ultimate"] for s in steps[:2]], [268.24, 273.41])
        ults = [s["ultimate"] for s in steps]
        self.assertEqual(ults, sorted(ults))
        self.assertTrue(ults[-1] < T["paid_cl"]["rows"][3]["ultimate"])

    def test_circular_returns_chain_ladder(self):
        c = E["circular"]
        self.assertEqual(c["reserve"], c["cl_reserve"])
        self.assertEqual(c["elr_pct"], 86.6)

    def test_experience(self):
        x = E["experience"]
        self.assertEqual((x["cl_ultimate"], x["bf_ultimate"]), (346.5, 308.24))

    def test_unreported(self):
        u = E["unreported"]
        self.assertEqual([r["unreported"] for r in u], [0, 0.0117, 0.0638, 0.2798])
        for r in u:
            self.assertEqual(d(r["reported"]), factor(1 / d(r["cdf"])))


if __name__ == "__main__":
    unittest.main()
