"""Reconcile tests for episode 14's plug-in (tools/bible/figures_ep14.py): every repair ticket's
measured effect follows from the shown numbers, the sensitivity tests start from the bible's
headline reserves and change one thing at a time, and the memo's range holds its estimate."""
import unittest
from decimal import ROUND_HALF_UP, Decimal

from tests.unit.tools.bible import _paths  # noqa: F401
from example import tiny_figures
import figures_ep05
import figures_ep06
import figures_ep14

E = figures_ep14.extra()
T = tiny_figures()


def d(x):
    return Decimal(str(x))


def money(x):
    return x.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)


def factor(x):
    return x.quantize(Decimal("0.0001"), rounding=ROUND_HALF_UP)


def total(rows):
    return sum(d(r["reserve"]) for r in rows)


class TestPlants(unittest.TestCase):
    def test_gap_is_the_bible_gap(self):
        g = E["gap"]
        self.assertEqual((g["paid_total"], g["incurred_total"], g["difference"]), (159.9, 147.62, 12.28))
        self.assertEqual(g["paid_total"], T["paid_cl"]["total_reserve"])
        self.assertEqual(g["incurred_total"], T["incurred_cl"]["total_with_case"])
        self.assertEqual(sum(d(r["difference"]) for r in g["rows"]), d(g["difference"]))
        self.assertEqual([r["difference"] for r in g["rows"]], [-4, 0.67, 2.23, 13.38])
        self.assertEqual([r["p2i_12"] for r in g["rows"]], [0.7692, 0.8333, 0.7941, 0.8421])
        for r in g["rows"]:
            self.assertEqual(d(r["incurred_reserve"]), d(r["incurred_ultimate"]) - d(T["data"]["paid"][str(r["year"])][-1]))

    def test_severity(self):
        s = E["severity"]
        self.assertEqual([s["paid"][str(y)] for y in T["years"]], [T["severity"][str(y)] for y in T["years"]])
        self.assertEqual((s["paid"]["2021"], s["paid"]["2024"]), (6.72, 8.48))
        self.assertEqual([s["incurred"][str(y)] for y in T["years"]], [6.88, 7.59, 7.71, 8.08])
        self.assertEqual((s["index"], s["inflated"], s["paid_rate"], s["incurred_rate"]), (1.1576, 7.78, 8.1, 5.5))
        self.assertEqual(d(s["inflated"]), money(d(s["paid"]["2021"]) * d(s["index"])))
        for y in T["years"]:
            self.assertEqual(d(s["incurred"][str(y)]), money(d(s["incurred_ultimate"][str(y)]) / d(s["counts"][str(y)])))


class TestTickets(unittest.TestCase):
    def test_mix(self):
        m = E["mix"]
        self.assertEqual(m["links"]["cars"], [1.3, 1.3, 1.3])
        self.assertEqual(m["links"]["fleet"], [1.6, 1.6, 1.6])
        self.assertEqual(m["links"]["both"], sorted(m["links"]["both"]))
        self.assertEqual(d(m["separate"]), d(m["cl_cars"]["total_reserve"]) + d(m["cl_fleet"]["total_reserve"]))
        self.assertEqual(d(m["understated"]), d(m["separate"]) - d(m["cl_both"]["total_reserve"]))
        self.assertEqual((m["cl_both"]["total_reserve"], m["separate"], m["understated"]), (93.75, 124.04, 30.29))
        for y in T["years"]:
            self.assertEqual(m["both"][str(y)], [a + b for a, b in zip(m["cars"][str(y)], m["fleet"][str(y)])])

    def test_large(self):
        x = E["large"]
        self.assertEqual((x["cl"]["total_reserve"], x["separate"], x["overstated"]), (172.75, 159.9, 12.85))
        self.assertEqual(x["separate"], T["paid_cl"]["total_reserve"])
        self.assertEqual(total(x["cl"]["rows"]), d(x["cl"]["total_reserve"]))

    def test_calendar(self):
        c = E["calendar"]
        self.assertEqual((c["extra"], c["cl"]["total_reserve"], c["right"], c["overstated"], c["rise"]), (30, 185.78, 129.9, 55.88, 25.88))
        self.assertEqual(d(c["right"]), d(T["paid_cl"]["total_reserve"]) - d(c["extra"]))

    def test_recoveries(self):
        r = E["recoveries"]
        self.assertEqual(r["net"], r["gross"] - r["salvage"] - r["subrogation"])
        self.assertTrue(r["net"] < 0)
        self.assertEqual(r["cl"]["factors"][2], 0.975)
        self.assertEqual((r["cl"]["total_reserve"], r["fall"]), (107.57, 52.33))
        self.assertEqual(total(r["cl"]["rows"]), d(r["cl"]["total_reserve"]))

    def test_duplicate(self):
        x = E["duplicate"]
        self.assertEqual(d(x["triangle_total"]) - d(x["ledger_total"]), d(x["amount"]))
        self.assertEqual(x["ledger_total"], sum(T["data"]["paid"][str(y)][-1] for y in T["years"]))
        self.assertEqual((x["cl"]["total_reserve"], x["rise"], x["link"]), (176.61, 16.71, 1.7407))

    def test_plan(self):
        p = E["plan"]
        self.assertEqual((p["bf"], p["bf_plan"], p["fall"]), (151.11, 132.22, 18.89))
        self.assertEqual(p["cape_cod_elr"], T["cape_cod"]["elr"])
        self.assertEqual(p["noise"]["change"], figures_ep06.extra()["noise"]["change"])
        self.assertEqual([r["ratio"] for r in p["loss_ratios"]], [0.672, 0.7613, 0.8085, 0.8663])


class TestSensitivity(unittest.TestCase):
    def test_starts_from_the_bible(self):
        s = E["sensitivity"]
        self.assertEqual(s["base"], 159.9)
        self.assertEqual(s["bf_base"], T["bf"]["total_reserve"])
        self.assertEqual([m["reserve"] for m in s["methods"]], [159.9, 147.62, 151.11, 145.63])
        self.assertEqual(s["methods"][3]["reserve"], T["cape_cod"]["total_reserve"])

    def test_factor(self):
        lo, hi = E["sensitivity"]["factor"]
        self.assertEqual((lo["cdf_12"], lo["reserve"], lo["change"]), (1.6748, 150.67, -9.23))
        self.assertEqual((hi["cdf_12"], hi["reserve"], hi["change"]), (1.7903, 169.15, 9.25))
        self.assertEqual(d(lo["cdf_12"]), factor(d(lo["f"]) * d(T["paid_cl"]["cdf"]["24"])))
        self.assertEqual(d(hi["ay2024"]), money(160 * d(hi["cdf_12"])) - 160)

    def test_elr(self):
        lo, hi = E["sensitivity"]["elr"]
        self.assertEqual((lo["reserve"], hi["reserve"], lo["change"], hi["change"]), (141.67, 160.55, -9.44, 9.44))
        self.assertEqual(sum(d(x) for x in hi["rows"]), d(hi["reserve"]))

    def test_tail_matches_episode_5(self):
        s = E["sensitivity"]
        eff = figures_ep05.extra()["effect"]
        self.assertEqual((s["tail_reserve"], s["tail_change"]), (eff["total_reserve"], eff["increase"]))
        self.assertEqual(s["tail_reserve"], 177.83)

    def test_both_at_once(self):
        b = E["sensitivity"]["both"]
        self.assertEqual((b["reserve"], b["change"], b["sum_alone"], b["interaction"]), (187.25, 27.35, 27.18, 0.17))
        self.assertEqual(d(b["change"]), d(b["sum_alone"]) + d(b["interaction"]))


class TestMemo(unittest.TestCase):
    def test_best(self):
        m = E["memo"]
        self.assertEqual(m["best"], 150.94)
        self.assertEqual(m["parts"][3], T["bf"]["rows"][3]["reserve"])
        self.assertEqual(m["parts"][:3], [r["reserve"] for r in T["paid_cl"]["rows"][:3]])
        self.assertEqual(sum(d(x) for x in m["parts"]), d(m["best"]))

    def test_tests_and_range(self):
        m = E["memo"]
        self.assertEqual([t["reserve"] for t in m["tests"]], [145.84, 155.7, 144.17, 157.7, 166.24])
        for t in m["tests"]:
            self.assertEqual(d(t["change"]), d(t["reserve"]) - d(m["best"]))
        self.assertEqual((m["low"], m["high"]), (144.17, 166.24))
        self.assertTrue(m["low"] <= m["best"] <= m["high"])


if __name__ == "__main__":
    unittest.main()
