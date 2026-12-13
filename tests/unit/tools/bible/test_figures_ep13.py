"""Reconcile tests for episode 13's plug-in (tools/bible/figures_ep13.py): the quarters and the
accident years add up to the bible's A vs E, every figure follows from the shown numbers beside
it, roll-forward and run-off close, and the back-test reads the real CAS data correctly (checked
against an independent read of the file and against hand-picked cells)."""
import csv
import os
import unittest
from decimal import ROUND_HALF_UP, Decimal

from tests.unit.tools.bible import _paths  # noqa: F401
from example import tiny_figures
import figures_ep13

E = figures_ep13.extra()
T = tiny_figures()


def d(x):
    return Decimal(str(x))


def money(x):
    return x.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)


def factor(x):
    return x.quantize(Decimal("0.0001"), rounding=ROUND_HALF_UP)


def p1(x):
    return x.quantize(Decimal("0.1"), rounding=ROUND_HALF_UP)


def whole(x):
    return x.quantize(Decimal("1"), rounding=ROUND_HALF_UP)


class TestQuarters(unittest.TestCase):
    def test_add_up_to_the_bible(self):
        q = E["quarters"]
        self.assertEqual(d(q["expected_total"]), d(T["ave"]["expected"]))
        self.assertEqual(d(q["actual_total"]), d(T["ave"]["actual"]))
        self.assertEqual(sum(d(r["expected"]) for r in q["rows"]), d("111.15"))
        self.assertEqual(sum(d(r["actual"]) for r in q["rows"]), d("120"))
        self.assertEqual(sum(d(s) for s in q["shares"]), 1)

    def test_each_quarter_is_its_rounded_share(self):
        for r in E["quarters"]["rows"]:
            self.assertEqual(d(r["expected"]), money(d("111.15") * d(r["share"])), r)
        self.assertEqual([r["expected"] for r in E["quarters"]["rows"]], [31.12, 28.9, 26.68, 24.45])

    def test_running_totals(self):
        ce = ca = Decimal(0)
        for r in E["quarters"]["rows"]:
            ce += d(r["expected"])
            ca += d(r["actual"])
            self.assertEqual(d(r["cum_expected"]), ce)
            self.assertEqual(d(r["cum_actual"]), ca)
            self.assertEqual(d(r["cum_diff"]), ca - ce)
            self.assertEqual(d(r["diff"]), d(r["actual"]) - d(r["expected"]))
            self.assertEqual(d(r["cum_pct"]), p1((ca - ce) / ce * 100))
        last = E["quarters"]["rows"][-1]
        self.assertEqual(d(last["cum_diff"]), d(T["ave"]["difference"]))
        self.assertEqual(d(last["cum_pct"]), d(T["ave"]["percent"]))


class TestByYear(unittest.TestCase):
    def test_expected_is_latest_times_factor_minus_one(self):
        for r in E["by_year"]:
            self.assertEqual(d(r["expected"]), money(d(r["latest"]) * (d(r["factor"]) - 1)))
            self.assertEqual(d(r["expected"]), d(T["ave"]["by_accident_year"][str(r["year"])]))
        self.assertEqual(E["by_year"][-1]["expected"], 80)

    def test_actuals_add_up_and_ratios(self):
        self.assertEqual(sum(d(r["actual"]) for r in E["by_year"]), d("120"))
        mack = {r["year"]: r for r in T["mack"]["rows"]}
        for r in E["by_year"]:
            self.assertEqual(d(r["diff"]), d(r["actual"]) - d(r["expected"]))
            self.assertEqual(d(r["pct"]), p1(d(r["diff"]) / d(r["expected"]) * 100))
            self.assertEqual(r["se"], mack[r["year"]]["se"])
            self.assertEqual(d(r["ratio"]), (d(r["diff"]) / d(r["se"])).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP))

    def test_absolute_versus_relative(self):
        rows = E["by_year"]
        self.assertEqual(max(rows, key=lambda r: r["pct"])["year"], 2022)
        self.assertEqual(max(rows, key=lambda r: r["diff"])["year"], 2024)


class TestYardstick(unittest.TestCase):
    def test_rough_yardstick(self):
        y = E["yardstick"]
        self.assertEqual(d(y["rough"]), money(d("0.225") * d("111.15")))
        self.assertEqual(y["rough"], 25.01)
        self.assertEqual(d(y["ratio_total"]), (d("8.85") / d("36.03")).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP))
        self.assertEqual(d(y["ratio_rough"]), (d("8.85") / d("25.01")).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP))
        self.assertEqual(d(y["signal_amount"]), 2 * d(y["rough"]))
        self.assertLess(y["ratio_rough"], 1)

    def test_grid(self):
        self.assertEqual([g["actual"] for g in E["grid"]], E["grid_stops"])
        at120 = next(g for g in E["grid"] if g["actual"] == 120)
        self.assertEqual(at120["diff"], 8.85)
        self.assertEqual(at120["pct"], 8.0)
        crossing = [g["actual"] for g in E["grid"] if g["ratio"] >= 2]
        self.assertEqual(crossing[0], 170)


class TestRoll(unittest.TestCase):
    def test_mid_year(self):
        m = E["roll"]["mid"]
        self.assertEqual(d(m["held"]), d(m["opening"]) - d(m["paid"]))
        self.assertEqual(m["held"], 95.7)
        self.assertEqual(d(m["expected_left"]), d("159.9") - d("60.02"))

    def test_reprojection_rows(self):
        cdf = T["paid_cl"]["cdf"]
        for r in E["roll"]["rows"]:
            self.assertEqual(d(r["ult_2025"]), money(d(r["latest_2025"]) * d(cdf[str(r["age_2025"])])))
            self.assertEqual(d(r["change"]), d(r["ult_2025"]) - d(r["ult_2024"]))
        self.assertEqual(E["roll"]["rows"][3]["ult_2025"], 282.4)

    def test_runoff_equals_change_in_ultimates(self):
        r = E["roll"]
        self.assertEqual(d(r["runoff"]), d("159.9") - (d("120") + d(r["closing"])))
        self.assertEqual(d(r["runoff"]), -d(r["ult_change"]))
        self.assertEqual(d(r["ult_change"]), sum(d(x["change"]) for x in r["rows"]))
        self.assertEqual(d(r["closing"]), sum(d(x["reserve_2025"]) for x in r["rows"]))
        self.assertEqual(d(r["runoff_held"]), 0)
        self.assertEqual(d(r["year_end_pattern"]), d("35.55") + d("13.2"))

    def test_decisions(self):
        a = E["d1"]
        self.assertEqual(d(a["right"]), money(d(a["cell"]) * (d(a["factor"]) - 1)))
        self.assertEqual(a["right"], a["bible"])
        self.assertEqual(len({a["right"], a["wrong_ultimate"], a["wrong_2025"], a["wrong_reserve"]}), 4)
        b = E["d3"]
        self.assertEqual(d(b["runoff"]), d(b["opening"]) - d(b["paid"]) - d(b["closing"]))
        self.assertEqual(b["opening"], 32.55)

    def test_changed_pattern(self):
        c = E["changed"]
        self.assertEqual(d(c["ay2024_new"]), money(160 * (d(c["factor"]) - 1)))
        self.assertEqual(d(c["expected_new"]), d("111.15") - d("80") + d(c["ay2024_new"]))
        self.assertEqual(d(c["diff_new"]), 120 - d(c["expected_new"]))


class TestBackTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.b = E["back"]
        square = {}
        with open(figures_ep13.CSV_PATH, newline="") as handle:
            for row in csv.DictReader(handle):
                if row["GRCODE"] == "620":
                    square[(int(row["AccidentYear"]), int(row["DevelopmentLag"]))] = Decimal(row["CumPaidLoss_B"])
        cls.sq = square

    def test_data_file_and_cells(self):
        self.assertTrue(os.path.exists(figures_ep13.CSV_PATH))
        self.assertEqual(len(self.sq), 100)
        self.assertEqual(self.sq[(1988, 1)], 15318)
        self.assertEqual(self.b["triangle_1997"]["1997"], [20622])
        self.assertEqual(len(self.b["triangle_1997"]["1988"]), 10)
        self.assertEqual(self.b["units"], "US$ thousands")

    def test_factors_from_the_1997_triangle_only(self):
        tri = self.b["triangle_1997"]
        for j, f in enumerate(self.b["factors"]):
            rows = [y for y in tri if len(tri[y]) > j + 1]
            num = sum(d(tri[y][j + 1]) for y in rows)
            den = sum(d(tri[y][j]) for y in rows)
            self.assertEqual(d(f["f"]), factor(num / den))
            for y in rows:  # nothing after 1997 is used
                self.assertLessEqual(int(y) + j + 1, 1997)

    def test_expected_and_actual_1998(self):
        for r in self.b["rows"]:
            y, lag = r["year"], r["lag"]
            self.assertEqual(y + lag - 1, 1997)
            self.assertEqual(d(r["expected"]), whole(d(r["latest"]) * d(r["factor"])) - d(r["latest"]))
            self.assertEqual(d(r["actual"]), self.sq[(y, lag + 1)] - self.sq[(y, lag)])
            self.assertEqual(y + (lag + 1) - 1, 1998)
            self.assertEqual(d(r["diff"]), d(r["actual"]) - d(r["expected"]))
        self.assertEqual(d(self.b["expected_total"]), sum(d(r["expected"]) for r in self.b["rows"]))
        self.assertEqual(d(self.b["actual_total"]), sum(d(r["actual"]) for r in self.b["rows"]))
        self.assertEqual(d(self.b["pct_total"]), p1(d(self.b["diff_total"]) / d(self.b["expected_total"]) * 100))
        self.assertEqual(len(self.b["rows"]), 9)

    def test_ultimates_against_lag_ten(self):
        for u in self.b["ultimates"]:
            self.assertEqual(d(u["actual"]), self.sq[(u["year"], 10)])
            self.assertEqual(d(u["diff"]), d(u["actual"]) - d(u["projected"]))
        for p in self.b["projection"]:
            self.assertEqual(d(p["ultimate"]), whole(d(p["latest"]) * d(p["cdf"])))
        self.assertEqual(d(self.b["projected_total"]), sum(d(u["projected"]) for u in self.b["ultimates"]))
        self.assertEqual(d(self.b["ult_diff_total"]), d(self.b["actual_ult_total"]) - d(self.b["projected_total"]))

    def test_no_company_name(self):
        self.assertNotIn("Mut", str(E))


if __name__ == "__main__":
    unittest.main()
