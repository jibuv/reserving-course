"""Reconcile tests for episode 10's plug-in (tools/bible/figures_ep10.py): the five-number
spread figures follow from the shown figures beside them, the sigma^2 working reproduces the
bible's sigma^2 (full precision, the Mack exception), the mse parts add to each year's
standard error, the total's covariance term closes the gap to the bible's 36.03, and the
residuals and ranges are what the pages say."""
import unittest
from decimal import ROUND_HALF_UP, Decimal

from tests.unit.tools.bible import _paths  # noqa: F401
import example
import figures_ep10

E = figures_ep10.extra()
MACK = example.tiny_figures()["mack"]


def d(x):
    return Decimal(str(x))


def r(x, places):
    return x.quantize(Decimal(1).scaleb(-places), rounding=ROUND_HALF_UP)


class TestFiveNumbers(unittest.TestCase):
    def test_set_a(self):
        a = E["quotes_a"]
        self.assertEqual(a["values"], [8, 10, 12, 9, 11])
        self.assertEqual(d(a["mean"]), d(a["sum"]) / 5)
        self.assertEqual([d(x) for x in a["dist"]], [d(v) - d(a["mean"]) for v in a["values"]])
        self.assertEqual(d(a["dist_sum"]), 0)
        self.assertEqual([d(x) for x in a["squares"]], [d(x) * d(x) for x in a["dist"]])
        self.assertEqual(d(a["square_sum"]), sum(d(x) for x in a["squares"]))
        self.assertEqual((d(a["var_n"]), d(a["var_n1"])), (Decimal(2), Decimal("2.5")))
        self.assertEqual((d(a["sd_n"]), d(a["sd_n1"])), (Decimal("1.41"), Decimal("1.58")))

    def test_se_and_cv_from_shown_figures(self):
        for name in ("quotes_a", "quotes_b"):
            s = E[name]
            self.assertEqual(r(d(s["var_n"]).sqrt(), 2), d(s["sd_n"]))
            self.assertEqual(r(d(s["var_n1"]).sqrt(), 2), d(s["sd_n1"]))
            self.assertEqual(r(d(s["sd_n1"]) / d(s["root_n"]), 2), d(s["se_mean"]))
            self.assertEqual(r(d(s["sd_n1"]) / d(s["mean"]) * 100, 1), d(s["cv"]))

    def test_set_b_is_wider_with_the_same_mean(self):
        a, b = E["quotes_a"], E["quotes_b"]
        self.assertEqual(a["mean"], b["mean"])
        self.assertGreater(b["sd_n"], a["sd_n"])
        self.assertEqual(len({b["sd_n"], b["var_n"], b["abs_mean"], 0}), 4)


class TestSigma(unittest.TestCase):
    def test_matches_the_bible(self):
        self.assertEqual([s["sigma2"] for s in E["sigma"]], MACK["sigma2"][:2])
        self.assertEqual(E["last_rule"]["value"], MACK["sigma2"][2])

    def test_terms(self):
        for step in E["sigma"]:
            for t in step["terms"]:
                self.assertEqual(d(t["expected"]), r(d(step["f"]) * d(t["c"]), 2))
                self.assertEqual(d(t["miss"]), d(t["next"]) - d(t["expected"]))
                self.assertEqual(d(t["term"]), r(d(t["miss"]) ** 2 / d(t["c"]), 4))
            self.assertEqual(d(step["term_sum_shown"]), sum(d(t["term"]) for t in step["terms"]))
            self.assertEqual(r(d(step["term_sum_6"]) / step["divisor"], 4), d(step["sigma2"]))

    def test_worked_example_in_the_brief(self):
        s = E["sigma"][0]
        self.assertEqual([t["term"] for t in s["terms"]], [0, 0.45, 0.4167])
        self.assertEqual((s["term_sum_shown"], s["sigma2"]), (0.8667, 0.4333))

    def test_wrong_options_differ(self):
        s = E["sigma"][1]
        self.assertEqual(len({s["sigma2"], s["wrong_divide_n"], s["wrong_no_c"], s["wrong_one_year"]}), 4)

    def test_last_rule_is_the_smallest_candidate(self):
        lr = E["last_rule"]
        self.assertEqual(lr["value"], min(lr["ratio"], lr["s_first"], lr["s_second"]))
        self.assertEqual(lr["value"], lr["ratio"])


class TestMse(unittest.TestCase):
    def test_parts_add_to_the_standard_error(self):
        for t in E["mse"]:
            self.assertEqual(d(t["mse"]), d(t["process_mse"]) + d(t["parameter_mse"]))
            self.assertEqual(r(d(t["mse"]).sqrt(), 2), d(t["se"]))
            if t["reserve"]:
                self.assertEqual(r(d(t["se"]) / d(t["reserve"]) * 100, 1), d(t["cv"]))

    def test_bible_values(self):
        self.assertEqual([t["se"] for t in E["mse"]], [0, 9.96, 15.41, 20.59])
        self.assertEqual([t["cv"] for t in E["mse"][1:]], [98.1, 47.3, 17.6])

    def test_future_steps_only(self):
        self.assertEqual([len(t["steps"]) for t in E["mse"]], [0, 1, 2, 3])
        ay22 = E["mse"][1]["steps"][0]
        self.assertEqual((ay22["c"], ay22["col"], ay22["col_years"]), (203, 160, [2021]))

    def test_plant_absolute_versus_relative(self):
        rows = E["mse"][1:]
        self.assertEqual(max(rows, key=lambda t: t["se"])["year"], 2024)
        self.assertEqual(max(rows, key=lambda t: t["cv"])["year"], 2022)


class TestTotal(unittest.TestCase):
    def test_total_reconciles(self):
        t = E["total"]
        self.assertEqual(d(t["sum_mse"]), sum(d(x["mse"]) for x in E["mse"]))
        self.assertEqual(d(t["total_mse"]), d(t["sum_mse"]) + d(t["covariance"]))
        self.assertEqual(r(d(t["total_mse"]).sqrt(), 2), d(MACK["total_se"]))
        self.assertEqual(r(d(t["sum_mse"]).sqrt(), 2), d(t["se_if_unshared"]))
        self.assertLess(t["se_if_unshared"], t["se"])
        self.assertLess(t["se"], t["sum_se"])

    def test_range(self):
        g, t = E["range"], E["total"]
        self.assertEqual(d(g["one_low"]), d(t["reserve"]) - d(t["se"]))
        self.assertEqual(d(g["two_high"]), d(t["reserve"]) + 2 * d(t["se"]))
        self.assertLess(g["ay2022_two_low"], 0)


class TestResiduals(unittest.TestCase):
    def test_tiny(self):
        res = {(c["year"], c["from"]): c["residual"] for c in E["residuals_tiny"]}
        self.assertEqual(res, {(2021, 12): 0, (2022, 12): -1.02, (2023, 12): 0.98, (2021, 24): -0.74,
                               (2022, 24): 0.67, (2021, 36): 0})

    def test_illustration_diagonal_fails_the_check(self):
        ill = E["illustration"]
        self.assertIn("Illustration", ill["label"])
        cy = ill["push_year"]
        on = [c["residual"] for c in ill["diagonal"] if c["calendar"] == cy]
        off = [c["residual"] for c in ill["diagonal"] if c["calendar"] != cy]
        self.assertTrue(all(x > 0.5 for x in on))
        self.assertTrue(all(x < 0.05 for x in off))
        normal_on = [c["residual"] for c in ill["normal"] if c["calendar"] == cy]
        self.assertTrue(any(x < 0 for x in normal_on))


if __name__ == "__main__":
    unittest.main()
