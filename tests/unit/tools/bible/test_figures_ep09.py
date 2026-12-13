"""Reconcile tests for episode 9's plug-in (tools/bible/figures_ep09.py): deflating the Tiny
Triangle's paid incrementals by payment year, the chain ladder in 2024 money, re-inflating the
future payments by their own payment year, the traps, severity and frequency. Every figure is
recomputed here from the shown (rounded) figures beside it, half-up."""
import unittest
from decimal import ROUND_HALF_UP, Decimal

from tests.unit.tools.bible import _paths  # noqa: F401
import figures_ep09
import tiny_data as td

E = figures_ep09.extra()
P = E["dpr"]


def d(x):
    return Decimal(str(x))


def r2(x):
    return x.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)


def r4(x):
    return x.quantize(Decimal("0.0001"), rounding=ROUND_HALF_UP)


class TestInflation(unittest.TestCase):
    def test_growth_factors(self):
        self.assertEqual([d(E["growth"][str(n)]) for n in range(4)], [d("1"), d("1.05"), d("1.1025"), d("1.1576")])
        self.assertEqual(d(E["index"]["2024"]), d("115.76"))  # the bible's 100 x 1.05^3

    def test_deflate_factor_is_by_payment_year(self):
        for cy, f in P["to_base"].items():
            self.assertEqual(d(f), d(E["growth"][str(2024 - int(cy))]))
        one = E["one_cell"]
        self.assertEqual(one["pay_year"], 2023)
        self.assertEqual(d(one["result"]), r2(d(one["amount"]) * d(one["right"])))
        self.assertNotEqual(one["right"], one["wrong"])

    def test_deflate_back(self):
        b = E["deflate_back"]
        self.assertEqual(d(b["result"]), r2(d(b["amount"]) / d(b["factor"])))


class TestDeflateProjectReinflate(unittest.TestCase):
    def test_real_cells_from_shown_values(self):
        for y, row in P["incremental"].items():
            for j, v in enumerate(row):
                f = d(P["to_base"][str(int(y) + j)])
                self.assertEqual(d(P["real_incremental"][y][j]), r2(d(v) * f), (y, j))

    def test_recumulated(self):
        for y, row in P["real_incremental"].items():
            total = Decimal(0)
            for j, v in enumerate(row):
                total += d(v)
                self.assertEqual(d(P["real_cumulative"][y][j]), total)

    def test_factors_and_ladder(self):
        self.assertEqual([d(f["f"]) for f in P["factors"]], [d("1.4753"), d("1.0914"), d("1.0441")])
        for f in P["factors"]:
            self.assertEqual(d(f["f"]), r4(d(f["num"]) / d(f["den"])))
        for y, row in P["projected"].items():
            for j in range(len(P["real_cumulative"][y]), 4):
                self.assertEqual(d(row[j]), r2(d(row[j - 1]) * d(P["factors"][j - 1]["f"])), (y, j))

    def test_future_by_payment_year_adds_up(self):
        sums = {}
        for y, flows in P["future_by_year"].items():
            for cy, v in flows.items():
                sums[cy] = sums.get(cy, Decimal(0)) + d(v)
        self.assertEqual({k: d(v) for k, v in P["real_by_cy"].items()}, sums)
        self.assertEqual(d(P["real_total"]), sum(sums.values()))

    def test_reinflated_by_payment_year(self):
        for cy, v in P["real_by_cy"].items():
            f = d(E["growth"][str(int(cy) - 2024)])
            self.assertEqual(d(P["reinflate"][cy]), f)
            self.assertEqual(d(P["nominal_by_cy"][cy]), r2(d(v) * f))
        self.assertEqual(d(P["total"]), sum(d(v) for v in P["nominal_by_cy"].values()))
        self.assertEqual(d(P["total"]), d("159.21"))

    def test_close_to_plain_chain_ladder(self):
        self.assertEqual(d(P["plain_total"]), d("159.90"))
        self.assertEqual(d(P["difference"]), d(P["plain_total"]) - d(P["total"]))
        self.assertLess(abs(d(P["difference"])), Decimal("1"))

    def test_counting_inflation_twice(self):
        for cy, v in P["plain_flows"].items():
            self.assertEqual(d(P["twice_by_cy"][cy]), r2(d(v) * d(P["reinflate"][cy])))
        self.assertEqual(d(P["twice_total"]), d("171.18"))
        self.assertEqual(d(P["twice_extra"]), d(P["twice_total"]) - d(P["plain_total"]))


class TestCountsAndSeverity(unittest.TestCase):
    def test_severity_matches_bible(self):
        self.assertEqual([d(E["severity"][str(y)]) for y in td.YEARS], [d("6.72"), d("7.61"), d("7.78"), d("8.48")])

    def test_frequency(self):
        cnt = {2021: d("25"), 2022: d("28"), 2023: d("31.18"), 2024: d("32.67")}
        for y in td.YEARS:
            f = r4(cnt[y] / d(E["exposure"]["values"][str(y)]))
            self.assertEqual(d(E["frequency"][str(y)]), f)
            self.assertEqual(d(E["frequency_pct"][str(y)]), (f * 100).quantize(Decimal("0.1"), rounding=ROUND_HALF_UP))

    def test_closed_never_above_reported(self):
        for y, row in E["closed"]["values"].items():
            reported = td.COUNTS[int(y)]
            self.assertEqual(len(row), len(reported))
            for j, c in enumerate(row):
                self.assertLessEqual(c, reported[j])
                self.assertEqual(E["closed"]["open"][y][j], reported[j] - c)
        self.assertIn("Illustration", E["closed"]["label"])

    def test_severity_story(self):
        s = E["severity_story"]
        for y in td.YEARS:
            self.assertEqual(d(s["in_2024_money"][str(y)]), r2(d(E["severity"][str(y)]) * d(E["growth"][str(2024 - y)])))
        self.assertEqual(d(s["rise"]), r4(d("8.48") / d("6.72")))
        self.assertEqual(d(s["beyond"]), r4(d("8.48") / d(s["in_2024_money"]["2021"])))
        sup = s["superimposed"]
        self.assertEqual(d(sup["claims"]), r4(d("1.05") * d("1.03")))
        self.assertEqual(d(sup["three_years"]), r4(d(sup["claims"]) ** 3))

    def test_frequency_severity_estimate(self):
        fs = E["severity_story"]["freq_sev"]
        self.assertEqual(d(fs["sum"]), sum(d(v) for v in fs["trended"]))
        self.assertEqual(d(fs["selected"]), r2(d(fs["sum"]) / 3))
        self.assertEqual(d(fs["ultimate"]), r2(d(fs["count"]) * d(fs["selected"])))
        self.assertEqual(d(fs["reserve"]), d(fs["ultimate"]) - d(fs["latest"]))

    def test_dates(self):
        for row in E["dates"]:
            self.assertEqual(row["age"], 12 * (row["cy"] - row["ay"] + 1))
        self.assertEqual(E["dates"][0]["accident"], "2023-03-03")


if __name__ == "__main__":
    unittest.main()
