"""Reconcile tests for episode 11's plug-in (tools/bible/figures_ep11.py): the Tiny Triangle's
ODP fit reproduces the chain-ladder reserve exactly and every shown figure follows from the
shown figures beside it; the real bootstrap reads the right triangle, is reproducible with its
seed, centres on the chain-ladder reserve and has a spread of the same order as Mack's."""
import math
import unittest
from decimal import ROUND_HALF_UP, Decimal

from tests.unit.tools.bible import _paths  # noqa: F401
from example import tiny_figures
import figures_ep11

E = figures_ep11.extra()
T = tiny_figures()
O = E["tiny"]
P = E["tiny_pseudo"]
R = E["real"]
YEARS = ["2021", "2022", "2023", "2024"]


def d(x):
    return Decimal(str(x))


def q(x, dp):
    return d(x).quantize(Decimal(1).scaleb(-dp), rounding=ROUND_HALF_UP)


class TestTinyOdp(unittest.TestCase):
    def test_fitted_backs_out_from_latest(self):
        f = O["factors"]
        for y in YEARS:
            cum = O["fitted_cumulative"][y]
            self.assertEqual(cum[-1], T["data"]["paid"][y][-1])
            for j in range(len(cum) - 1):
                self.assertEqual(d(cum[j]), q(d(cum[j + 1]) / d(f[j]), 2))
            inc = O["fitted"][y]
            self.assertEqual(sum(d(v) for v in inc), d(cum[-1]))
        self.assertEqual(O["fitted"]["2021"], [96.97, 48.48, 14.55, 8])

    def test_reproduces_chain_ladder(self):
        self.assertEqual(O["future_total"], 159.9)
        self.assertEqual(O["future_total"], T["paid_cl"]["total_reserve"])
        self.assertEqual(sum(d(v) for y in YEARS for v in O["future"][y]), d("159.90"))

    def test_residuals_follow_the_rule(self):
        for y in YEARS:
            for a, e, s, r in zip(O["incremental"][y], O["fitted"][y], O["sqrt_expected"][y], O["residuals"][y]):
                self.assertEqual(d(s), q(d(e).sqrt(), 4))
                self.assertEqual(d(r), q((d(a) - d(e)) / d(s), 4))
        self.assertEqual(O["residuals"]["2022"][2], 1.0593)

    def test_corners_are_zero_and_dof(self):
        for y, j in O["corners"]:
            self.assertEqual(O["residuals"][str(y)][j], 0)
        self.assertEqual((O["cells"], O["parameters"], O["dof"]), (10, 7, 3))

    def test_dispersion(self):
        total = sum(d(v) for y in YEARS for v in O["squares"][y])
        self.assertEqual(d(O["sum_squares"]), total)
        self.assertEqual(d(O["phi"]), q(total / 3, 4))
        self.assertEqual(O["phi"], 1.3152)

    def test_glm_row(self):
        g = O["glm"]
        self.assertEqual(g["fitted"], O["fitted"]["2021"])
        for s, v in zip(g["shares"], g["fitted"]):
            self.assertEqual(d(v), q(d(g["row_effect"]) * d(s), 2))
        self.assertEqual(d(g["log_sum"]), d(g["ln_row"]) + d(g["ln_col"]))
        self.assertEqual(g["exp_log_sum"], g["fitted"][0])

    def test_pseudo_triangle(self):
        for y in YEARS:
            for e, s, r, v in zip(O["fitted"][y], O["sqrt_expected"][y], P["draws"][y], P["incremental"][y]):
                self.assertEqual(d(v), q(d(e) + d(r) * d(s), 2))
        pool = {p["stretched"] for p in P["pool"]}
        self.assertEqual(len(P["pool"]), 8)
        for y in YEARS:
            self.assertTrue(set(P["draws"][y]) <= pool)
        self.assertEqual(d(P["reserve"]), sum(d(v) for v in P["reserves"]))
        self.assertNotEqual(P["reserve"], 159.9)


class TestRealBootstrap(unittest.TestCase):
    def test_triangle(self):
        tri = R["triangle"]
        self.assertEqual(len(tri), 10)
        self.assertEqual([len(tri[str(y)]) for y in R["years"]], list(range(10, 0, -1)))
        self.assertEqual(tri["1988"][0], 15318)
        self.assertEqual((R["cells"], R["parameters"], R["dof"]), (55, 19, 36))

    def test_chain_ladder(self):
        self.assertEqual(R["cl_reserve"], 70571.2)

    def test_reproducible(self):
        tri = figures_ep11.real_triangle()
        a = figures_ep11.bootstrap(tri, n_sims=200, seed=2026)["totals"]
        b = figures_ep11.bootstrap(tri, n_sims=200, seed=2026)["totals"]
        c = figures_ep11.bootstrap(tri, n_sims=200, seed=7)["totals"]
        self.assertEqual(a, b)
        self.assertNotEqual(a, c)
        self.assertEqual([round(t) for t in a[:40]], R["first_totals"])

    def test_centre_and_spread(self):
        s = R["summary"]
        self.assertEqual(s["n"], 10000)
        self.assertLess(abs(s["mean"] - R["cl_reserve"]) / R["cl_reserve"], 0.01)
        self.assertTrue(0.8 < s["sd"] / R["mack_se"] < 1.25)
        self.assertEqual(R["mack_se"], 4152)
        self.assertLess(abs(R["mack_se"] - R["chainladder_check"]["mack_loglinear"]), 10)
        check = R["chainladder_check"]
        self.assertLess(abs(s["mean"] - check["mean"]) / check["mean"], 0.02)
        self.assertLess(abs(s["sd"] - check["sd"]) / check["sd"], 0.1)

    def test_percentiles_ordered(self):
        vals = [p["value"] for p in R["summary"]["percentiles"]]
        self.assertEqual(vals, sorted(vals))
        p = {x["p"]: x["value"] for x in R["summary"]["percentiles"]}
        self.assertTrue(p[50] < p[75] < p[99.5])
        self.assertTrue(R["summary"]["min"] <= R["summary"]["p0_5"] < p[50])

    def test_percentile_definition(self):
        values = list(range(1, 201))
        self.assertEqual(figures_ep11.percentile(values, 75), 150)
        self.assertEqual(figures_ep11.percentile(values, 99.5), 199)
        self.assertEqual(figures_ep11.percentile(values[:100], 99.5), 100)

    def test_histograms_count_every_simulation(self):
        for st in R["stages"]:
            self.assertEqual(sum(st["histogram"]["counts"]), st["sims"])
        self.assertEqual([st["sims"] for st in R["stages"]], [10, 100, 1000, 10000])

    def test_small_runs_are_their_maximum(self):
        for run in R["small_runs"]:
            self.assertEqual(run["p995"], run["max"])
        self.assertGreater(len({r["p995"] for r in R["small_runs"]}), 1)

    def test_gamma_draw(self):
        import random
        rng = random.Random(1)
        draws = [figures_ep11._draw(rng, 100.0, 4.0) for _ in range(20000)]
        mean = sum(draws) / len(draws)
        var = sum((x - mean) ** 2 for x in draws) / (len(draws) - 1)
        self.assertLess(abs(mean - 100) / 100, 0.02)
        self.assertLess(abs(var - 400) / 400, 0.06)
        self.assertEqual(figures_ep11._draw(rng, 0.0, 4.0), 0.0)
        self.assertLess(figures_ep11._draw(rng, -50.0, 4.0), 0)


class TestDice(unittest.TestCase):
    def test_counts(self):
        dice = E["dice"]
        for st in dice["stages"]:
            self.assertEqual(sum(st["counts"]), st["throws"])
        self.assertEqual(dice["at_most"][-1], 1000)
        k = dice["p75"]
        self.assertGreaterEqual(dice["at_most"][k - 2], 750)
        self.assertLess(dice["at_most"][k - 3], 750)
        self.assertTrue(math.isclose(dice["share_at_most_p75"], dice["at_most"][k - 2] / 10, abs_tol=0.05))


class TestNegative(unittest.TestCase):
    def test_example_and_real_data(self):
        n = E["negative"]
        self.assertEqual(n["incremental"], [100, 50, -5, 5])
        self.assertEqual(n["negative_cells"], [2])
        self.assertEqual(sum(n["incremental"]), n["cumulative"][-1])
        self.assertEqual(R["negative_cells"], 0)


if __name__ == "__main__":
    unittest.main()
