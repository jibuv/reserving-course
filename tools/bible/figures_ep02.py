"""figures_ep02.py: episode 2 (The Claims Desk) plug-in: the teaching ledger.

Thirty transaction rows (claim, policy start, accident date, report date, transaction date,
amount paid, change in case reserve) that hold every payment of the Tiny Triangle. Placing
each row by accident year and development age, and adding, gives exactly the bible's paid
triangle (tiny_data.PAID); adding the case-reserve changes too gives the incurred triangle
(tiny_data.INCURRED). One row is dated after the valuation date and must be left out.

Development age: months from 1 January of the accident year to the end of the 12-month
period the transaction falls in. A payment in the accident year itself sits at 12 months, one
in the next calendar year at 24, and so on: age = 12 x (transaction year - accident year + 1),
so calendar year = accident year + age / 12 - 1 (as the bible's cash flows are placed).

Amounts in AED thousands. Standard library only.
"""
from datetime import date

from rounding import D, money, to_json
import tiny_data as td

VALUATION = date(2024, 12, 31)

# claim: (policy start, accident date, report date)
CLAIMS = {
    "C01": ("2020-11-01", "2021-02-11", "2021-02-15"),
    "C02": ("2021-01-01", "2021-06-03", "2021-06-10"),
    "C03": ("2021-03-15", "2021-11-20", "2021-12-05"),
    "C04": ("2021-05-01", "2021-09-09", "2022-01-17"),
    "C05": ("2021-10-01", "2022-02-14", "2022-02-16"),
    "C06": ("2022-01-01", "2022-04-08", "2022-04-11"),
    "C07": ("2022-02-01", "2022-07-19", "2022-07-25"),
    "C08": ("2021-12-01", "2022-09-14", "2023-01-05"),
    "C09": ("2022-03-01", "2022-12-22", "2023-01-09"),
    "C10": ("2022-07-01", "2023-01-18", "2023-01-19"),
    "C11": ("2023-01-01", "2023-04-27", "2023-05-02"),
    "C12": ("2023-02-15", "2023-08-05", "2023-08-07"),
    "C13": ("2023-05-01", "2023-10-30", "2023-11-02"),
    "C14": ("2023-09-01", "2024-01-22", "2024-01-24"),
    "C15": ("2024-01-01", "2024-04-03", "2024-04-08"),
    "C16": ("2024-03-01", "2024-07-16", "2024-07-18"),
    "C17": ("2024-06-01", "2024-11-09", "2024-11-12"),
}

# (id, claim, transaction date, paid, change in case reserve), in date order.
ROWS = [
    ("T01", "C01", "2021-04-20", 42, 30),
    ("T02", "C02", "2021-08-12", 35, 0),
    ("T03", "C03", "2021-12-28", 23, 0),
    ("T04", "C01", "2022-02-14", 20, -15),
    ("T05", "C05", "2022-03-30", 40, 25),
    ("T06", "C04", "2022-05-30", 18, 0),
    ("T07", "C06", "2022-06-15", 33, 0),
    ("T08", "C07", "2022-09-07", 28, 0),
    ("T09", "C02", "2022-10-03", 12, 0),
    ("T10", "C07", "2022-11-23", 24, 0),
    ("T11", "C05", "2023-01-26", 25, -10),
    ("T12", "C09", "2023-02-20", 18, 0),
    ("T13", "C10", "2023-03-09", 45, 35),
    ("T14", "C04", "2023-03-21", 6, 0),
    ("T15", "C11", "2023-06-21", 38, 0),
    ("T16", "C08", "2023-07-04", 12, 0),
    ("T17", "C01", "2023-09-18", 4, -5),
    ("T18", "C12", "2023-10-12", 30, 0),
    ("T19", "C13", "2023-12-14", 22, 0),
    ("T20", "C10", "2024-02-08", 34, -20),
    ("T21", "C14", "2024-03-14", 52, 30),
    ("T22", "C08", "2024-03-18", 15, 0),
    ("T23", "C12", "2024-05-16", 25, 0),
    ("T24", "C15", "2024-06-05", 44, 0),
    ("T25", "C01", "2024-06-11", 8, -6),
    ("T26", "C05", "2024-08-29", 8, -8),
    ("T27", "C16", "2024-09-10", 36, 0),
    ("T28", "C13", "2024-11-27", 16, 0),
    ("T29", "C17", "2024-12-30", 28, 0),
    ("T30", "C10", "2025-01-15", 12, -12),
]

# Teaching examples (ids of rows and claims above).
CELL_EXAMPLE = "T22"   # the decision "which cell?": accident Sep 2022, reported 2023, paid Mar 2024
UY_EXAMPLE = "C05"     # policy written Oct 2021, accident Feb 2022: underwriting 2021, accident 2022
LATE_REPORT = "C09"    # accident 22 Dec 2022, reported 9 Jan 2023: report year differs
TRAP = "T30"           # dated after the valuation date


def iso(text):
    return date.fromisoformat(text)


def age_of(accident, paid_on):
    """Development age in months: 12 x (transaction year - accident year + 1)."""
    return 12 * (paid_on.year - accident.year + 1)


def months_between(start, end):
    """Whole months completed from start to end (for the age traps)."""
    return (end.year - start.year) * 12 + end.month - start.month - (1 if end.day < start.day else 0)


def transactions():
    out = []
    for tid, claim, on, paid, case in ROWS:
        policy, accident, report = (iso(x) for x in CLAIMS[claim])
        paid_on = iso(on)
        out.append({
            "id": tid, "claim": claim, "policy": policy.isoformat(), "accident": accident.isoformat(),
            "report": report.isoformat(), "paid_on": on, "paid": D(paid), "case_change": D(case),
            "ay": accident.year, "uy": policy.year, "ry": report.year, "cy": paid_on.year,
            "age": age_of(accident, paid_on), "included": paid_on <= VALUATION,
        })
    return out


def triangles(rows, value):
    """Incremental triangle by accident year and age from included rows."""
    inc = {y: [D(0)] * (len(td.AGES) - (y - td.YEARS[0])) for y in td.YEARS}
    for r in rows:
        if r["included"]:
            inc[r["ay"]][td.AGES.index(r["age"])] += value(r)
    return inc


def running(inc):
    out = {}
    for y, row in inc.items():
        total, cum = D(0), []
        for v in row:
            total += v
            cum.append(total)
        out[y] = cum
    return out


def extra():
    rows = transactions()
    paid_inc = triangles(rows, lambda r: r["paid"])
    inc_inc = triangles(rows, lambda r: r["paid"] + r["case_change"])
    cells = {}
    for r in rows:
        if r["included"]:
            cells.setdefault("%d_%d" % (r["ay"], r["age"]), []).append(r["id"])
    cell = next(r for r in rows if r["id"] == CELL_EXAMPLE)
    acc, paid_on = iso(cell["accident"]), iso(cell["paid_on"])
    uy_rows = [r for r in rows if r["claim"] == UY_EXAMPLE and r["included"]]
    trap = next(r for r in rows if r["id"] == TRAP)
    case_open = {y: sum(r["case_change"] for r in rows if r["included"] and r["ay"] == y) for y in td.YEARS}
    return to_json({
        "valuation_date": VALUATION.isoformat(),
        "transactions": rows,
        "n_rows": len(rows), "n_included": sum(1 for r in rows if r["included"]),
        "n_claims": len(CLAIMS),
        "incremental_paid": paid_inc, "cumulative_paid": running(paid_inc),
        "incremental_incurred": inc_inc, "cumulative_incurred": running(inc_inc),
        "case_open": case_open,
        "cells": cells,
        "total_paid": money(sum(r["paid"] for r in rows if r["included"])),
        "cell_example": {
            "id": cell["id"], "ay": cell["ay"], "uy": cell["uy"], "ry": cell["ry"], "cy": cell["cy"],
            "age": cell["age"], "months_from_accident": months_between(acc, paid_on),
            "months_from_ay_start": months_between(date(acc.year, 1, 1), paid_on),
        },
        "uy_example": {
            "claim": UY_EXAMPLE, "policy": uy_rows[0]["policy"], "accident": uy_rows[0]["accident"],
            "ay": uy_rows[0]["ay"], "uy": uy_rows[0]["uy"], "rows": [r["id"] for r in uy_rows],
            "paid": money(sum(r["paid"] for r in uy_rows)),
        },
        "late_report": {"claim": LATE_REPORT, "accident": CLAIMS[LATE_REPORT][1], "report": CLAIMS[LATE_REPORT][2]},
        "trap": {"id": trap["id"], "paid_on": trap["paid_on"], "paid": trap["paid"], "ay": trap["ay"]},
    })


if __name__ == "__main__":
    import json
    print(json.dumps(extra(), indent=1)[:3000])
