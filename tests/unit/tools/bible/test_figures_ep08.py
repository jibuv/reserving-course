"""Reconcile tests for episode 8's plug-in (tools/bible/figures_ep08.py): case reserves are
incurred - paid, ratios are paid / incurred from the shown cells, the paid-incurred gap adds up
to 159.90 - 147.62, a 10% strengthening of the latest diagonal moves every incurred factor's
numerator and no denominator, and the Berquist-Sherman restatement follows the rounding rule."""
import unittest
from decimal import ROUND_HALF_UP, Decimal

from tests.unit.tools.bible import _paths  # noqa: F401
import example
import figures_ep08

E = figures_ep08.extra()
T = example.tiny_figures()


def d(x):
    return Decimal(str(x))


def r4(x):
    return x.quantize(Decimal("0.0001"), rounding=ROUND_HALF_UP)


def r2(x):
    return x.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)


class TestLedgers(unittest.TestCase):
    def test_case_is_incurred_minus_paid(self):
        for y, row in E["case"].items():
            for j, c in enumerate(row):
                self.assertEqual(d(c), d(T["data"]["incurred"][y][j]) - d(T["data"]["paid"][y][j]), (y, j))

    def test_open_case_is_the_latest_diagonal_and_matches_the_bible(self):
        self.assertEqual(E["case_open"], T["incurred_cl"]["case_reserves"])
        self.assertEqual(sum(E["case_open"].values()), T["incurred_cl"]["case_total"])
        self.assertEqual(E["case_all_cells"], 186)
        self.assertEqual(E["case_col12"], 120)

    def test_paid_to_incurred_from_shown_cells(self):
        for y, row in E["p2i"].items():
            for j, r in enumerate(row):
                self.assertEqual(d(r), r4(d(T["data"]["paid"][y][j]) / d(T["data"]["incurred"][y][j])))
            self.assertEqual(row[-1], T["paid_to_incurred"][y])

    def test_latest_diagonal_is_highest_in_every_column(self):
        for col in E["p2i_columns"]:
            for r in col["earlier"]:
                self.assertGreater(col["latest"], r, col["age"])


class TestCompare(unittest.TestCase):
    def test_gap_reconciles(self):
        c = E["compare"]
        self.assertEqual(d(c["total_gap"]), d(T["paid_cl"]["total_reserve"]) - d(T["incurred_cl"]["total_with_case"]))
        self.assertEqual(d(c["total_gap"]), sum(d(r["gap"]) for r in c["rows"]))
        self.assertEqual(sum(d(r["inc_reserve"]) for r in c["rows"]), d(T["incurred_cl"]["total_with_case"]))
        self.assertEqual(d(c["average_trap"]), Decimal("153.76"))

    def test_only_ay2024_is_flagged(self):
        self.assertEqual([r["year"] for r in E["compare"]["rows"] if r["flag"]], [2024])
        self.assertEqual([r["gap_pct"] for r in E["compare"]["rows"]], [-2.3, 0.3, 0.9, 5.1])

    def test_full_precision_ibnr(self):
        self.assertEqual(E["full_precision_ibnr"], 91.55)
        self.assertEqual(T["incurred_cl"]["total_reserve"], 91.62)

    def test_adequacy(self):
        a = E["adequacy"]
        self.assertEqual(a["became"], a["paid_next"] + a["case_next"])
        self.assertEqual(d(a["ratio"]), r4(d(a["held"]) / d(a["became"])))


class TestStrengthening(unittest.TestCase):
    def test_only_the_latest_diagonal_moves(self):
        s = E["strengthen"]
        for y, row in s["triangle"].items():
            for j, v in enumerate(row):
                before = d(T["data"]["incurred"][y][j])
                if j == len(row) - 1:
                    case = d(E["case"][y][j])
                    self.assertEqual(d(v), d(T["data"]["paid"][y][j]) + r2(case * Decimal("1.10")))
                else:
                    self.assertEqual(d(v), before)

    def test_every_factor_inflates_through_its_numerator(self):
        s = E["strengthen"]
        for f, b in zip(s["factors"], T["incurred_cl"]["factors"]):
            self.assertEqual(f["den"], b["den"])
            self.assertGreater(f["num"], b["num"])
            self.assertGreater(f["f"], b["f"])
            self.assertEqual(d(f["f"]), r4(d(f["num"]) / d(f["den"])))
        self.assertEqual([f["f"] for f in s["factors"]], [1.3033, 1.0575, 1.0141])

    def test_totals(self):
        s = E["strengthen"]
        self.assertEqual(s["case_total"], 61.6)
        self.assertEqual(d(s["total"]), d(s["total_reserve"]) + d(s["case_total"]))
        self.assertEqual(d(s["rise"]), d(s["total"]) - d(T["incurred_cl"]["total_with_case"]))
        self.assertEqual((s["total_reserve"], s["total"], s["rise"]), (96.13, 157.73, 10.11))
        self.assertGreater(s["total_reserve"], T["incurred_cl"]["total_reserve"])

    def test_link_ratios_ending_in_2024(self):
        for c in E["link_2024"]:
            self.assertGreater(c["inc_after"], c["inc_before"])

    def test_ripple_matches_and_rises(self):
        r = E["ripple"]
        self.assertEqual(r[0]["total"], T["incurred_cl"]["total_with_case"])
        self.assertEqual(r[2]["total"], E["strengthen"]["total"])
        totals = [x["total"] for x in r]
        self.assertEqual(totals, sorted(totals))


class TestBerquistSherman(unittest.TestCase):
    def test_restated_cells(self):
        b = E["berquist_sherman"]
        for y, row in b["triangle"].items():
            for j, v in enumerate(row):
                case = r2(d(E["case"][y][j]) * Decimal("1.10"))
                self.assertEqual(d(b["case"][y][j]), case)
                self.assertEqual(d(v), d(T["data"]["paid"][y][j]) + case)

    def test_latest_diagonal_agrees_with_the_strengthened_triangle(self):
        b, s = E["berquist_sherman"], E["strengthen"]
        for y in b["triangle"]:
            self.assertEqual(b["triangle"][y][-1], s["triangle"][y][-1])

    def test_restatement_brings_the_total_back(self):
        b = E["berquist_sherman"]
        self.assertEqual([f["f"] for f in b["factors"]], [1.2843, 1.0515, 1.0082])
        self.assertEqual((b["total_reserve"], b["total"]), (85.11, 146.71))
        self.assertEqual(d(b["vs_original"]), d(T["incurred_cl"]["total_with_case"]) - d(b["total"]))
        self.assertLess(abs(b["vs_original"]), 1)


if __name__ == "__main__":
    unittest.main()
