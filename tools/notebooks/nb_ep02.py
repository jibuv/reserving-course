"""Notebook for episode 2, The Claims Desk: from a transaction table to triangles."""
import json
import os

TITLE = "Episode 2: From claims data to triangles"
FILENAME = "ep02_claims_to_triangles"

_BIBLE = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "design", "bible-figures.json"), encoding="utf-8"))
_COLS = ["id", "claim", "policy", "accident", "report", "paid_on", "paid", "case_change"]
_CSV = "\n".join([",".join(_COLS)] + [",".join(str(t[c]) for c in _COLS) for t in _BIBLE["ep02"]["transactions"]])

CELLS = [
    ("md", """# Episode 2 · From claims data to triangles

1. **The Tiny Triangle** — build it from the 30-row transaction table of the episode.
2. **A real motor triangle** — read the CAS file and build company 620's triangle yourself.
3. **Your turn** — short exercises with checks.

New Python: reading a CSV, date columns, `groupby`, `pivot_table`, `cumsum` and `diff`."""),
    ("code", """import io
import numpy as np
import pandas as pd
from course_tools import load_tiny, load_cas, check, DATA

paid, incurred, counts, premium, fig = load_tiny()"""),
    ("md", """## 1. The Tiny Triangle

### Reading a CSV

A claims system exports one row per transaction: which claim, the policy start date, the
accident date, the report date, the payment date, the amount paid and the change in the case
reserve (AED thousands). The 30 rows are below as CSV text; `pd.read_csv` reads text like this
from a file just the same (part 2 reads a real file). `parse_dates` turns the date columns into
real dates."""),
    ("code", 'transactions_csv = """\n' + _CSV + '\n"""\n\ntx = pd.read_csv(io.StringIO(transactions_csv), parse_dates=["policy", "accident", "report", "paid_on"])\nprint(len(tx), "rows")\ntx.head()'),
    ("code", """tx.dtypes   # the date columns are datetime64: Python knows they are dates"""),
    ("md", """### Dates

`.dt.year` takes the year from a date column. The **accident year** is the accident date's year;
the **development age** of a payment is 12 months in the accident year itself, 24 the year
after, and so on. One row is paid after the valuation date (31 December 2024): it belongs to the
future and must not enter the triangle."""),
    ("code", """valuation = pd.Timestamp("2024-12-31")
print(tx[tx["paid_on"] > valuation][["id", "claim", "paid_on", "paid"]])
tx = tx[tx["paid_on"] <= valuation].copy()

tx["ay"] = tx["accident"].dt.year
tx["age"] = 12 * (tx["paid_on"].dt.year - tx["ay"] + 1)
tx["report_delay_days"] = (tx["report"] - tx["accident"]).dt.days
tx[["id", "claim", "accident", "paid_on", "paid", "ay", "age", "report_delay_days"]].head(8)"""),
    ("md", """### groupby

`groupby("ay")` splits the rows by accident year; `.sum()` adds each group. The paid to date by
accident year is the triangle's latest diagonal; the case changes add up to the open case
reserves."""),
    ("code", """by_ay = tx.groupby("ay")[["paid", "case_change"]].sum()
by_ay"""),
    ("code", """print("Paid to date:", by_ay["paid"].tolist(), "| on screen:", [paid.loc[y].dropna().iloc[-1] for y in paid.index])
assert by_ay["paid"].tolist() == [paid.loc[y].dropna().iloc[-1] for y in paid.index]
assert by_ay["case_change"].tolist() == [fig["incurred_cl"]["case_reserves"][str(y)] for y in by_ay.index]"""),
    ("md", """### pivot_table: the incremental triangle

`pivot_table` puts accident years down the side and ages across the top, adding the payments
that fall in each cell. That is the **incremental** triangle: what was paid in each year of
development."""),
    ("code", """incremental = tx.pivot_table(index="ay", columns="age", values="paid", aggfunc="sum")
incremental"""),
    ("code", """for y in incremental.index:
    ours = incremental.loc[y].dropna().tolist()
    print(y, ours, "| on screen:", fig["incremental_paid"][str(y)])
    assert ours == fig["incremental_paid"][str(y)]"""),
    ("md", """### cumsum and diff

Cumulative = running sum of incrementals: `cumsum(axis=1)` runs along each row (blank cells stay
blank). Incremental = difference of cumulatives: `diff(axis=1)`, with the first column kept."""),
    ("code", """cumulative = incremental.cumsum(axis=1)
print(cumulative)
assert cumulative.equals(paid.rename_axis(index="ay")), "the triangle should match the course's paid triangle"

back = cumulative.diff(axis=1)
back[12] = cumulative[12]
assert back.equals(incremental)
print("AY2022 incremental:", incremental.loc[2022].dropna().tolist(), "-> cumulative:", cumulative.loc[2022].dropna().tolist())"""),
    ("md", """**Incurred** moves by the payment *and* the change in case reserve, so its incremental is
`paid + case_change`. The same three steps give the incurred triangle."""),
    ("code", """tx["incurred_move"] = tx["paid"] + tx["case_change"]
incurred_built = tx.pivot_table(index="ay", columns="age", values="incurred_move", aggfunc="sum").cumsum(axis=1)
print(incurred_built)
assert incurred_built.equals(incurred.rename_axis(index="ay"))"""),
    ("md", """**Origin choices.** Grouping by the policy year instead (underwriting year) puts claim C05 —
policy written in October 2021, accident in February 2022 — in 2021 rather than 2022."""),
    ("code", """tx["uy"] = tx["policy"].dt.year
print(tx[tx["claim"] == "C05"][["id", "policy", "accident", "paid", "ay", "uy"]])
tx.pivot_table(index="uy", columns="age", values="paid", aggfunc="sum").cumsum(axis=1)"""),
    ("md", """## 2. A real motor triangle

The CAS file holds Schedule P data for many US insurers: one row per company, accident year and
development lag, with **cumulative** amounts (US dollars, thousands) — including the years after
1997 that were held back. We read it, keep company 620, keep what was known at the end of 1997,
and pivot."""),
    ("code", """cas = pd.read_csv(DATA / "ppauto_pos.csv")
print(cas.shape, "| companies:", cas["GRCODE"].nunique())
cas.head(3)"""),
    ("code", """co = cas[cas["GRCODE"] == 620].copy()
co["valuation"] = pd.to_datetime(co["DevelopmentYear"].astype(str) + "-12-31")
co["age"] = 12 * (co["DevelopmentYear"] - co["AccidentYear"] + 1)
assert (co["age"] == 12 * co["DevelopmentLag"]).all()      # our age agrees with the file's lag
known = co[co["valuation"] <= "1997-12-31"]
real = known.pivot_table(index="AccidentYear", columns="age", values="CumPaidLoss_B", aggfunc="sum")
real"""),
    ("md", """The file is already cumulative, so `diff` gives the incrementals (what was paid in each
calendar year of development), and `cumsum` takes us back. We check our triangle against the
course loader, which builds it a different way."""),
    ("code", """real_inc = real.diff(axis=1)
real_inc[12] = real[12]
assert np.allclose(real_inc.cumsum(axis=1), real, equal_nan=True)
reference = load_cas(620, "ppauto")
assert np.allclose(real.values, reference.values, equal_nan=True)
paid_1997 = sum(real_inc.loc[ay, 12 * (1997 - ay + 1)] for ay in real_inc.index)   # the latest diagonal
print(f"Our triangle matches load_cas(620). Paid in calendar 1997: {paid_1997:,.0f}")
real_inc.round(0)"""),
    ("md", """`groupby` works across the whole file too: the ten largest private passenger auto books by
1997 earned premium."""),
    ("code", """prem97 = cas[(cas["AccidentYear"] == 1997) & (cas["DevelopmentLag"] == 1)]
prem97.groupby("GRNAME")["EarnedPremNet_B"].sum().sort_values(ascending=False).head(10)"""),
    ("md", """## 3. Your turn

**Exercise 1.** From your Tiny Triangle `cumulative`, what is accident year 2022's cumulative
paid at 36 months? (Use `.loc[row, column]`.)"""),
    ("exercise", """c_2022_36 = None
check("Cumulative AY2022 at 36", c_2022_36, fig["data"]["paid"]["2022"][2])""",
     """c_2022_36 = cumulative.loc[2022, 36]
check("Cumulative AY2022 at 36", c_2022_36, fig["data"]["paid"]["2022"][2])"""),
    ("md", """**Exercise 2.** How much did the tiny book pay in **calendar** year 2023 (all accident years
together)? Use the transaction table: group or filter by `tx["paid_on"].dt.year`."""),
    ("exercise", """paid_cy2023 = None
check("Paid in calendar 2023", paid_cy2023, sum(incremental.loc[ay, 12 * (2023 - ay + 1)] for ay in [2021, 2022, 2023]))""",
     """paid_cy2023 = tx.groupby(tx["paid_on"].dt.year)["paid"].sum()[2023]
check("Paid in calendar 2023", paid_cy2023, sum(incremental.loc[ay, 12 * (2023 - ay + 1)] for ay in [2021, 2022, 2023]))"""),
    ("md", """**Exercise 3.** For company 620, how much was paid on accident year 1993 in its third
development year (from 24 to 36 months)? Use `real_inc`."""),
    ("exercise", """inc_1993_36 = None
check("Incremental AY1993 at 36", inc_1993_36, reference.loc[1993, 36] - reference.loc[1993, 24], 0.5)""",
     """inc_1993_36 = real_inc.loc[1993, 36]
check("Incremental AY1993 at 36", inc_1993_36, reference.loc[1993, 36] - reference.loc[1993, 24], 0.5)"""),
]
