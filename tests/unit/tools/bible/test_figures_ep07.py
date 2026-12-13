"""Reconcile tests for episode 7's plug-in (tools/bible/figures_ep07.py): the Cape Cod ELR is
the weighted average of the year ratios, on-level premium and trended paid follow the
rounding rule from the shown figures, the unadjusted ELR is biased the way the episode says,
and the decay factor runs from the chain ladder (D = 0) to the Cape Cod (D = 1)."""
import unittest
from decimal import ROUND_HALF_UP, Decimal

from tests.unit.tools.bible import _paths  # noqa: F401
import example
import figures_ep07

E = figures_ep07.extra()
T = example.tiny_figures()
YEARS = ["2021", "2022", "2023", "2024"]


def d(x):
    return Decimal(str(x))


def r4(x):
    return x.quantize(Decimal("0.0001"), rounding=ROUND_HALF_UP)


def r2(x):
    return x.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)


class TestAgainstTheBible(unittest.TestCase):
    def test_cape_cod_headline(self):
        cc = T["cape_cod"]
        self.assertEqual([cc["used_premium"][y] for y in YEARS], [250.0, 266.67, 259.74, 184.7])
        self.assertEqual((cc["total_paid"], cc["total_used"], cc["elr"], cc["total_reserve"]), (741, 961.11, 0.771, 145.63))
        self.assertEqual([r["reserve"] for r in cc["rows"]], [0.0, 10.28, 31.04, 104.31])

    def test_naive_ratio(self):
        n = E["naive"]
        self.assertEqual((n["total_paid"], n["total_premium"]), (741, 1150))
        self.assertEqual(d(n["ratio"]), r4(d(741) / d(1150)))


class TestWeights(unittest.TestCase):
    def test_ratios_and_weights_from_shown_figures(self):
        used = T["cape_cod"]["used_premium"]
        paid = T["data"]["paid"]
        for row in E["weights"]["rows"]:
            y = str(row["year"])
            self.assertEqual(d(row["ratio"]), r4(d(paid[y][-1]) / d(used[y])))
            self.assertEqual(d(row["weight"]), r4(d(used[y]) / d(961.11)))
            self.assertEqual(d(row["product"]), r4(d(row["ratio"]) * d(row["weight"])))

    def test_weighted_average_is_the_cape_cod_elr(self):
        self.assertEqual(d(E["weights"]["weighted_sum"]), d(T["cape_cod"]["elr"]))
        self.assertEqual(d(E["weights"]["weight_total"]), Decimal("1.0001"))  # rounding, said on screen

    def test_mature_years_weigh_more_than_their_premium_share(self):
        w = {r["year"]: r["weight"] for r in E["weights"]["rows"]}
        self.assertGreater(w[2021], 250 / 1150)
        self.assertLess(w[2024], 320 / 1150)

    def test_averages(self):
        ratios = [d(r["ratio"]) for r in E["weights"]["rows"]]
        self.assertEqual(d(E["averages"]["simple"]), r4(sum(ratios) / 4))
        self.assertEqual(d(E["averages"]["premium_weighted"]), r4(d(900.9) / d(1150)))


class TestOnLevel(unittest.TestCase):
    def test_on_level_premium(self):
        ol = E["on_level"]
        self.assertEqual([ol["premium"][y] for y in YEARS], [262.5, 294.0, 300.0, 320.0])
        self.assertEqual(d(ol["total_used"]), sum(d(ol["used"][y]) for y in YEARS))
        self.assertEqual(d(ol["elr"]), r4(d(741) / d(ol["total_used"])))

    def test_unadjusted_pooling_overstates_todays_elr(self):
        ol = E["on_level"]
        self.assertEqual(ol["elr_unadjusted"], 0.771)
        self.assertEqual(d(ol["bias"]), d(ol["elr_unadjusted"]) - d(ol["elr"]))
        self.assertGreater(ol["bias"], 0)
        self.assertEqual(ol["reserve_unadjusted"], 104.31)
        self.assertEqual(d(ol["reserve"]), r2(d("0.4228") * r2(d(ol["elr"]) * d(320))))
        self.assertEqual(d(ol["reserve_change"]), d(ol["reserve_unadjusted"]) - d(ol["reserve"]))

    def test_trend(self):
        tr = E["trend"]
        self.assertEqual([tr["factor"][y] for y in YEARS], [1.0927, 1.0609, 1.03, 1.0])
        paid = T["data"]["paid"]
        for y in YEARS:
            self.assertEqual(d(tr["paid"][y]), r2(d(paid[y][-1]) * d(tr["factor"][y])))
        self.assertEqual(d(tr["total_paid"]), sum(d(tr["paid"][y]) for y in YEARS))
        self.assertEqual(d(tr["elr"]), r4(d(tr["total_paid"]) / d(tr["total_used"])))
        self.assertGreater(tr["elr"], E["on_level"]["elr"])  # the two adjustments pull opposite ways


class TestBadYear(unittest.TestCase):
    def test_one_bad_year_drags_the_elr(self):
        b = E["bad_year"]
        self.assertEqual((b["paid"], b["total_paid"]), (208, 781))
        self.assertEqual(d(b["elr"]), r4(d(781) / d(961.11)))
        self.assertGreater(b["reserve"], T["cape_cod"]["rows"][3]["reserve"])


class TestDecay(unittest.TestCase):
    def test_worked_example_ay2024(self):
        ex = E["decay"]["example"][3]
        self.assertEqual([r["power"] for r in ex["rows"]], [0.125, 0.25, 0.5, 1])
        self.assertEqual([r["weight"] for r in ex["rows"]], [31.25, 66.67, 129.87, 184.7])
        self.assertEqual(d(ex["weight_total"]), sum(d(r["weight"]) for r in ex["rows"]))
        self.assertEqual(d(ex["paid_total"]), sum(d(r["paid"]) for r in ex["rows"]))
        self.assertEqual(d(ex["elr"]), r4(d(ex["paid_total"]) / d(ex["weight_total"])))
        self.assertEqual(d(ex["reserve"]), r2(d("0.4228") * d(ex["expected"])))

    def test_ends_of_the_decay_range(self):
        stops = E["decay"]["stops"]
        self.assertEqual(stops[-1]["elr"], T["cape_cod"]["elr"])           # D = 1: Cape Cod
        self.assertEqual(stops[-1]["reserve"], T["cape_cod"]["rows"][3]["reserve"])
        self.assertEqual(stops[0]["elr"], E["weights"]["rows"][3]["ratio"])  # D = 0: the year's own ratio
        self.assertLess(abs(d(stops[0]["reserve"]) - d(T["paid_cl"]["rows"][3]["reserve"])), Decimal("0.02"))
        elrs = [s["elr"] for s in stops]
        self.assertEqual(elrs, sorted(elrs, reverse=True))

    def test_example_total(self):
        ex = E["decay"]["example"]
        self.assertEqual(d(E["decay"]["example_total_reserve"]), sum(d(r["reserve"]) for r in ex))
        self.assertEqual(ex[0]["reserve"], 0)


if __name__ == "__main__":
    unittest.main()
