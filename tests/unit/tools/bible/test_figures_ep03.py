"""Reconcile tests for episode 3's plug-in (tools/bible/figures_ep03.py): the illustration
triangles are running sums of their payments, every link ratio is later / earlier from the
shown cumulative values (4 dp, half-up), excess is ratio minus the column's lowest, and each
version plants exactly the signal it claims."""
import unittest
from decimal import ROUND_HALF_UP, Decimal

from tests.unit.tools.bible import _paths  # noqa: F401
import figures_ep03

E = figures_ep03.extra()
VERSIONS = ("normal", "diagonal", "row", "cell")


def d(x):
    return Decimal(str(x))


def r4(x):
    return x.quantize(Decimal("0.0001"), rounding=ROUND_HALF_UP)


def cells(version):
    """(year, step, ratio, excess) for every link ratio of a version."""
    v = E[version]
    return [(int(y), j, d(v["ratios"][y][j]), d(v["excess"][y][j])) for y in v["ratios"] for j in range(len(v["ratios"][y]))]


class TestShape(unittest.TestCase):
    def test_labelled_and_triangular(self):
        self.assertIn("Illustration", E["label"])
        for name in VERSIONS:
            paid = E[name]["paid"]
            self.assertEqual([len(paid[str(y)]) for y in E["years"]], [6, 5, 4, 3, 2, 1], name)


class TestReconcile(unittest.TestCase):
    def test_cumulative_is_running_sum(self):
        for name in VERSIONS:
            v = E[name]
            for y, inc in v["incremental"].items():
                total = Decimal(0)
                for j, x in enumerate(inc):
                    total += d(x)
                    self.assertEqual(d(v["paid"][y][j]), total, (name, y, j))

    def test_ratios_from_shown_values(self):
        for name in VERSIONS:
            v = E[name]
            for y, row in v["paid"].items():
                expect = [r4(d(row[j + 1]) / d(row[j])) for j in range(len(row) - 1)]
                self.assertEqual([d(x) for x in v["ratios"][y]], expect, (name, y))

    def test_excess_is_ratio_minus_column_lowest(self):
        for name in VERSIONS:
            v = E[name]
            for y, step, ratio, ex in cells(name):
                self.assertEqual(ex, ratio - d(v["lowest"][step]), (name, y, step))
                self.assertGreaterEqual(ex, 0)

    def test_tiny_ratios_match_the_bible_rule(self):
        self.assertEqual(E["tiny_ratios"]["2021"], [1.5, 1.0667, 1.05])
        self.assertEqual(E["tiny_ratios"]["2022"], [1.44, 1.1278])
        self.assertEqual(E["tiny_excess"]["2022"], [0, 0.0611])


class TestSignals(unittest.TestCase):
    def test_diagonal_changes_only_its_calendar_year(self):
        cy = E["diagonal"]["calendar_year"]
        for y, inc in E["diagonal"]["incremental"].items():
            for j, x in enumerate(inc):
                same = x == E["normal"]["incremental"][y][j]
                self.assertEqual(same, not (int(y) + j == cy and j > 0), (y, j))

    def test_diagonal_ratios_stand_out(self):
        cy = E["diagonal"]["calendar_year"]
        on = [ex for y, j, _, ex in cells("diagonal") if y + j + 1 == cy]
        off = [ex for y, j, _, ex in cells("diagonal") if y + j + 1 != cy]
        self.assertEqual(len(on), 4)
        self.assertGreater(min(on), Decimal("0.05"))
        self.assertLess(max(off), Decimal("0.02"))
        self.assertEqual([c["ratio"] for c in E["diagonal"]["cells"]], [1.1034, 1.125, 1.1696, 1.5565])

    def test_row_stands_out(self):
        year = E["row"]["year"]
        on = [ex for y, j, _, ex in cells("row") if y == year]
        off = [ex for y, j, _, ex in cells("row") if y != year]
        self.assertTrue(all(ex == max(e2 for y2, j2, _, e2 in cells("row") if j2 == j) for (y, j, _, ex) in cells("row") if y == year))
        self.assertGreater(on[0], Decimal("0.1"))
        self.assertLess(max(off), Decimal("0.02"))

    def test_one_cell_stands_out(self):
        big = [(y, j) for y, j, _, ex in cells("cell") if ex > Decimal("0.02")]
        self.assertEqual(big, [(E["cell"]["year"], E["cell"]["step"])])


if __name__ == "__main__":
    unittest.main()
