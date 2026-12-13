"""course_tools.py: small helpers every course notebook imports.

- load_tiny(): the Tiny Triangle (paid, incurred, counts, premium) as pandas DataFrames, plus
  the course's headline figures, so a notebook can check itself against the screen.
- load_cas(code, lob, upto): one company's real triangle from the CAS Loss Reserving Database,
  as it was known at the end of `upto` (default 1997: the upper triangle only).
- load_cas_full(code, lob): the full 10 x 10 square, including the held-back later diagonals.
- check(name, value, expected, tol): the exercise check. None means "not answered yet".
- course_round(x, dp): half-up rounding, as on paper and on screen.
"""
import json
from decimal import ROUND_HALF_UP, Decimal
from pathlib import Path

import numpy as np
import pandas as pd

DATA = Path(__file__).resolve().parent / "data"
AGES = [12, 24, 36, 48]


def course_round(x, dp):
    """Round half-up to dp decimals (1.09725 -> 1.0973), as the course screens do."""
    return float(Decimal(repr(float(x))).quantize(Decimal(1).scaleb(-dp), rounding=ROUND_HALF_UP))


def _square(rows):
    years = sorted(int(y) for y in rows)
    return pd.DataFrame([rows[str(y)] + [np.nan] * (4 - len(rows[str(y)])) for y in years],
                        index=pd.Index(years, name="AY"), columns=pd.Index(AGES, name="age"), dtype=float)


def load_tiny():
    """The Tiny Triangle and the course figures: (paid, incurred, counts, premium, figures)."""
    fig = json.loads((DATA / "tiny_triangle.json").read_text())
    d = fig["data"]
    premium = pd.Series({int(y): float(v) for y, v in d["premium"].items()}, name="premium")
    return _square(d["paid"]), _square(d["incurred"]), _square(d["counts"]), premium, fig


def _cas(lob):
    return pd.read_csv(DATA / f"{lob}_pos.csv")


def load_cas_full(code=620, lob="ppauto", value="CumPaidLoss_B"):
    """The full square for one company (accident years x development lags 1-10)."""
    d = _cas(lob)
    g = d[d.GRCODE == code]
    tri = g.pivot(index="AccidentYear", columns="DevelopmentLag", values=value).astype(float)
    tri.columns = [12 * int(c) for c in tri.columns]
    tri.index.name, tri.columns.name = "AY", "age"
    return tri


def load_cas(code=620, lob="ppauto", value="CumPaidLoss_B", upto=1997):
    """One company's triangle as known at the end of `upto`: cells after it are blank."""
    tri = load_cas_full(code, lob, value)
    for ay in tri.index:
        for age in tri.columns:
            if ay + age // 12 - 1 > upto:
                tri.loc[ay, age] = np.nan
    return tri


def cas_premium(code=620, lob="ppauto"):
    """Net earned premium by accident year (US dollars, thousands)."""
    d = _cas(lob)
    return d[d.GRCODE == code].groupby("AccidentYear")["EarnedPremNet_B"].first().astype(float)


def check(name, value, expected, tol=0.0):
    """Check an exercise answer. Prints a friendly line; raises only for a wrong answer."""
    if value is None:
        print(f"{name}: not answered yet. Replace None with your answer and run the cell again.")
        return False
    if isinstance(expected, (list, tuple, np.ndarray, pd.Series)):
        ok = len(value) == len(expected) and all(abs(float(a) - float(b)) <= tol for a, b in zip(value, expected))
    else:
        ok = abs(float(value) - float(expected)) <= tol
    if not ok:
        raise AssertionError(f"{name}: {value} is not right yet (expected about {expected}). Look at the working above and try again.")
    print(f"{name}: right ✓")
    return True
