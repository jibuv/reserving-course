"""Reconcile tests for episode 5's plug-in (tools/bible/figures_ep05.py): every shown figure
agrees with the shown figures it is computed from, and the tail work matches the bible."""
import unittest
from decimal import ROUND_HALF_UP, Decimal

from tests.unit.tools.bible import _paths  # noqa: F401
from example import tiny_figures
from figures_ep05 import extra

E = extra()
T = tiny_figures()
S = E["selection"]


def d(x):
    return Decimal(str(x))


def r(x, dp):
    return d(x).quantize(Decimal(1).scaleb(-dp), rounding=ROUND_HALF_UP)


def avg(values):
    return r(sum(d(v) for v in values) / len(values), 4)


class TestSelection(unittest.TestCase):
    def test_ratios_from_the_triangle(self):
        for j, step in enumerate(S["steps"]):
            for y in step["years"]:
                row = S["paid"][str(y)]
                self.assertEqual(d(step["ratios"][str(y)]), r(d(row[j + 1]) / d(row[j]), 4))

    def test_averages_from_the_shown_ratios(self):
        for step in S["steps"]:
            vals = [step["ratios"][str(y)] for y in step["years"]]
            self.assertEqual(d(step["all_simple"]), avg(vals))
            self.assertEqual(d(step["weighted"]["f"]), r(d(step["weighted"]["num"]) / d(step["weighted"]["den"]), 4))
            if step["latest3"]:
                self.assertEqual(d(step["latest3"]["f"]), avg(vals[-3:]))
            if step["trimmed"]:
                self.assertEqual(d(step["trimmed"]["f"]), avg(sorted(vals)[1:-1]))
            kept = [step["ratios"][str(y)] for y in step["years"] if y not in step["excluded"]]
            self.assertEqual(d(step["selected"]), avg(kept))

    def test_the_outlier_and_its_cause(self):
        first = S["steps"][0]
        self.assertEqual(max(first["ratios"].values()), first["ratios"]["2020"])
        self.assertEqual(first["all_simple"], 1.6724)
        self.assertEqual(first["latest3"]["f"], 1.5932)
        self.assertEqual(first["trimmed"]["f"], 1.6022)
        self.assertEqual(first["selected"], 1.5957)
        self.assertEqual(S["big_claim"]["as_if_ratio"], 1.6111)
        self.assertEqual(d(S["sum_12_24"]), sum(d(v) for v in first["ratios"].values()))
        self.assertIn("no cause", S["steps"][2]["reason"])
        self.assertIn(str(S["no_cause"]["year"]), S["steps"][2]["ratios"])
        self.assertTrue(all(s["reason"] for s in S["steps"]))

    def test_what_the_choice_is_worth(self):
        a = S["ay2024"]
        self.assertEqual(d(a["ult_selected"]), r(d(a["latest"]) * d(S["cdf_selected"][0]), 2))
        self.assertEqual(d(a["difference"]), d(a["ult_all_simple"]) - d(a["ult_selected"]))


class TestLeastSquares(unittest.TestCase):
    def test_matches_the_bible_tail_line(self):
        ls = E["least_squares"]
        self.assertEqual((ls["a"], ls["b"]), (T["tail"]["a"], T["tail"]["b"]))
        self.assertEqual(E["decay"], T["tail"]["decay"])
        self.assertEqual(E["tail"], T["tail"]["tail"])

    def test_hand_working_with_shown_logarithms(self):
        ls = E["least_squares"]
        y = [d(v) for v in ls["y"]]
        mean = r(sum(y) / 3, 6)
        self.assertEqual(mean, d(ls["y_mean"]))
        b = r((y[2] - y[0]) / 2, 4)  # for k = 1, 2, 3 the slope is (y3 - y1) / 2
        self.assertEqual(b, d(ls["b"]))
        self.assertEqual(r(mean - 2 * b, 4), d(ls["a"]))

    def test_the_best_line_has_the_smallest_squared_misses(self):
        ls = E["least_squares"]
        for key in ("best", "up", "down", "through_ends"):
            part = ls[key]
            self.assertEqual(d(part["total"]), sum(d(v) for v in part["squares"]))
            for m, sq in zip(part["misses"], part["squares"]):
                self.assertEqual(d(sq), r(d(m) ** 2, 4))
        best = d(ls["best"]["total"])
        self.assertTrue(all(best < d(ls[k]["total"]) for k in ("up", "down", "through_ends")))
        self.assertLessEqual(abs(sum(d(m) for m in ls["best"]["misses"])), d("0.0002"))  # balance, to rounding


class TestTail(unittest.TestCase):
    def test_shown_factors_multiply_to_the_tail(self):
        steps = E["tail_steps"]
        prod = Decimal(1)
        for f in steps["factors"]:
            prod *= d(f["f"])
        self.assertEqual(r(prod, 4), d(T["tail"]["tail"]))
        self.assertEqual([f["f"] for f in steps["factors"][:3]], [f["f"] for f in T["tail"]["next_factors"]])

    def test_effect_of_the_tail(self):
        eff = E["effect"]
        for row in eff["rows"]:
            age = {2021: "48", 2022: "36", 2023: "24", 2024: "12"}[row["year"]]
            self.assertEqual(row["cdf_tail"], T["tail"]["cdf_with_tail"][age])
            self.assertEqual(d(row["ultimate"]), r(d(row["latest"]) * d(row["cdf_tail"]), 2))
        self.assertEqual(eff["rows"][0]["ultimate"], T["plants"]["ay2021_tail_ultimate"])
        self.assertEqual(d(eff["total_reserve"]), sum(d(x["reserve"]) for x in eff["rows"]))
        self.assertEqual(d(eff["increase"]), d(eff["total_reserve"]) - d(T["paid_cl"]["total_reserve"]))

    def test_alternatives_are_heavier(self):
        self.assertGreater(E["inverse_power"]["tail"], E["tail"])
        self.assertGreater(E["two_points"]["tail"], E["tail"])
        self.assertEqual(E["two_points"]["decay"], 0.5)


if __name__ == "__main__":
    unittest.main()
