"""Reconcile tests for episode 2's teaching ledger: the thirty rows, placed independently
(by counting months from 1 January of the accident year), add up exactly to the Tiny
Triangle's paid and incurred triangles, and the trap row is left out."""
import json
import os
import unittest
from datetime import date

from tests.unit.tools.bible import _paths  # noqa: F401
import figures_ep02 as ep
import tiny_data as td
from example import tiny_figures

E = ep.extra()
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "..", ".."))


def independent_age(accident, paid_on):
    """Months from 1 January of the accident year, rounded up to a whole 12-month period."""
    start = date.fromisoformat(accident).replace(month=1, day=1)
    end = date.fromisoformat(paid_on)
    months_started = (end.year - start.year) * 12 + end.month   # month 1 = January of the AY
    return -(-months_started // 12) * 12


def aggregate(field_sum):
    """Incremental triangle from the raw ledger, without the plug-in's helpers."""
    out = {}
    for tid, claim, on, paid, case in ep.ROWS:
        if date.fromisoformat(on) > date(2024, 12, 31):
            continue
        accident = ep.CLAIMS[claim][1]
        ay = int(accident[:4])
        age = independent_age(accident, on)
        out.setdefault(ay, {}).setdefault(age, 0)
        out[ay][age] += field_sum(paid, case)
    return {ay: [cells[a] for a in sorted(cells)] for ay, cells in out.items()}


def cumulate(inc):
    return {ay: [sum(row[: i + 1]) for i in range(len(row))] for ay, row in inc.items()}


class TestLedger(unittest.TestCase):
    def test_thirty_rows_one_after_valuation(self):
        self.assertEqual(len(ep.ROWS), 30)
        late = [r for r in ep.ROWS if date.fromisoformat(r[2]) > date(2024, 12, 31)]
        self.assertEqual([r[0] for r in late], [ep.TRAP])
        self.assertEqual(E["n_included"], 29)

    def test_paid_aggregates_to_tiny_paid(self):
        inc = aggregate(lambda paid, case: paid)
        self.assertEqual(cumulate(inc), td.PAID)
        self.assertEqual({str(k): v for k, v in inc.items()}, tiny_figures()["incremental_paid"])
        self.assertEqual(E["cumulative_paid"], {str(k): v for k, v in td.PAID.items()})

    def test_bible_figures_file_agrees(self):
        with open(os.path.join(ROOT, "design", "bible-figures.json"), encoding="utf-8") as handle:
            bible = json.load(handle)
        inc = aggregate(lambda paid, case: paid)
        self.assertEqual({str(k): v for k, v in inc.items()}, bible["tiny"]["incremental_paid"])

    def test_incurred_aggregates_to_tiny_incurred(self):
        inc = aggregate(lambda paid, case: paid + case)
        self.assertEqual(cumulate(inc), td.INCURRED)
        self.assertEqual(E["cumulative_incurred"], {str(k): v for k, v in td.INCURRED.items()})

    def test_case_reserves_never_negative_per_claim(self):
        for claim in ep.CLAIMS:
            balance = 0
            for tid, c, on, paid, case in ep.ROWS:
                if c == claim:
                    balance += case
                    self.assertGreaterEqual(balance, 0, tid)

    def test_dates_in_order(self):
        for tid, claim, on, paid, case in ep.ROWS:
            policy, accident, report = ep.CLAIMS[claim]
            self.assertTrue(policy <= accident <= report <= on, tid)
            self.assertLess(date.fromisoformat(accident), date.fromisoformat(policy).replace(year=int(policy[:4]) + 1), tid)

    def test_age_rule_matches_calendar_year(self):
        for t in E["transactions"]:
            self.assertEqual(t["cy"], t["ay"] + t["age"] // 12 - 1)
            self.assertEqual(t["age"], independent_age(t["accident"], t["paid_on"]))

    def test_examples(self):
        uy = E["uy_example"]
        self.assertNotEqual(uy["ay"], uy["uy"])
        cell = E["cell_example"]
        self.assertEqual((cell["ay"], cell["age"]), (2022, 36))
        self.assertEqual(len({cell["ay"], cell["uy"], cell["ry"], cell["cy"]}), 4)
        self.assertEqual(-(-cell["months_from_accident"] // 12) * 12, 24)   # the wrong-date trap
        self.assertEqual(cell["months_from_ay_start"] // 12 * 12 + 12, 36)
        late = E["late_report"]
        self.assertNotEqual(late["accident"][:4], late["report"][:4])
        self.assertEqual(E["total_paid"], sum(td.PAID[y][-1] for y in td.YEARS))


if __name__ == "__main__":
    unittest.main()
