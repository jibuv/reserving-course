"""Independent check: the shown figures agree with a plain floating-point computation (the
owner's original script's method) to within the drift that rounding at each step can cause."""
import unittest

from tests.unit.tools.bible import _paths  # noqa: F401
from example import tiny_figures
import tiny_data as td

T = tiny_figures()


def float_chain_ladder(tri):
    f = []
    for j in range(3):
        rows = [y for y in td.YEARS if len(tri[y]) > j + 1]
        f.append(sum(tri[y][j + 1] for y in rows) / sum(tri[y][j] for y in rows))
    c = [f[0] * f[1] * f[2], f[1] * f[2], f[2], 1.0]
    return {y: tri[y][-1] * c[len(tri[y]) - 1] for y in td.YEARS}


class TestIndependent(unittest.TestCase):
    def test_chain_ladders_within_rounding_drift(self):
        for key, raw in (("paid_cl", td.PAID), ("incurred_cl", td.INCURRED), ("counts_cl", td.COUNTS)):
            exact = float_chain_ladder(raw)
            for row in T[key]["rows"]:
                self.assertAlmostEqual(row["ultimate"], exact[row["year"]], delta=0.05, msg=key)

    def test_bf_total_within_drift(self):
        c = {2021: 1.0, 2022: 1.05, 2023: 1.155, 2024: 1.7325}
        exact = sum((1 - 1 / c[y]) * 0.8 * td.PREMIUM[y] for y in td.YEARS)
        self.assertAlmostEqual(T["bf"]["total_reserve"], exact, delta=0.02)


if __name__ == "__main__":
    unittest.main()
