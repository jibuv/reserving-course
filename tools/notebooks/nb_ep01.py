"""Notebook for episode 1, The Accident: variables, lists and a first DataFrame (one claim's life)."""
import json
import os

TITLE = "Episode 1: Why reserves exist"
FILENAME = "ep01_why_reserves"

_BIBLE = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "design", "bible-figures.json"), encoding="utf-8"))
_CRASH = _BIBLE["ep01"]["crash"]
_SNAP = _CRASH["snapshots"]["2023-12-31"]
_SCREEN = {
    "own_damage_paid": _CRASH["dataframe_paid_total"],
    "injury_ultimate": _CRASH["injury"]["ultimate"],
    "ultimate": _CRASH["ultimate"],
    "paid_2023": _SNAP["paid"],
    "case_2023": _SNAP["case"],
    "ibnr_2023": _SNAP["ibnr"],
}
_ROWS = _CRASH["dataframe"]

CELLS = [
    ("md", """# Episode 1 · Why reserves exist

Three parts, as in every course notebook:

1. **The Tiny Triangle** — the crash from the episode and the tiny motor book, in Python, checked
   against the figures on screen.
2. **A real motor book** — one US private passenger auto insurer from the CAS Loss Reserving
   Database (US dollars, thousands).
3. **Your turn** — short exercises; each check cell tells you if your answer is right.

**How to use a notebook.** Click a grey cell and press Shift + Enter: Python runs it and shows
the result underneath. Run the cells from top to bottom; a cell can use anything an earlier
cell created."""),
    ("code", """# A first cell: Python as a calculator. Lines starting with # are comments, ignored by Python.
16400 + 117000"""),
    ("md", """## 1. The Tiny Triangle

### Variables

A **variable** is a name for a value. `=` means "store the value on the right under the name
on the left". Amounts in the crash are in AED."""),
    ("code", """garage_repair = 15000
car_hire = 1400
own_damage_paid = garage_repair + car_hire
print("Own-damage claim, paid in total:", own_damage_paid, "AED")"""),
    ("md", """### Lists

A **list** holds several values in order, inside square brackets. `sum`, `len` and `max` work on
lists; `[0]` is the first item (Python counts from 0) and `[-1]` the last."""),
    ("code", """injury_payments = [22000, 30000, 65000]    # medical bills, loss of earnings, court award
print("Number of injury payments:", len(injury_payments))
print("First:", injury_payments[0], "| last:", injury_payments[-1])
print("Injury claim, paid in total:", sum(injury_payments), "AED")"""),
    ("md", """### A first DataFrame: the five events of one claim

The own-damage part of the crash has five events. A **DataFrame** (from the `pandas` library) is a
table: named columns, one row per event. We build it from lists of equal length, one list per
column. `paid` is the amount paid at the event; `case` is the case estimate the handler holds
after it."""),
    ("code", """import pandas as pd
from course_tools import load_tiny, load_cas, load_cas_full, check

claim = pd.DataFrame({
    "date":  [%(dates)s],
    "event": [%(events)s],
    "paid":  [%(paid)s],
    "case":  [%(case)s],
})
claim["date"] = pd.to_datetime(claim["date"])   # text -> real dates
claim""" % {
        "dates": ", ".join('"%s"' % r["date"] for r in _ROWS),
        "events": ", ".join('"%s"' % r["event"] for r in _ROWS),
        "paid": ", ".join(str(r["paid"]) for r in _ROWS),
        "case": ", ".join(str(r["case"]) for r in _ROWS),
    }),
    ("md", """A column is picked with `claim["paid"]`, and has its own `.sum()`. The figures shown on screen in
the episode are stored in `screen` so the notebook can check itself."""),
    ("code", """screen = %s
total_paid = claim["paid"].sum()
print("Paid on the own-damage claim:", total_paid, "| on screen:", screen["own_damage_paid"])
assert total_paid == screen["own_damage_paid"]
print("Days from crash to settlement:", (claim["date"].iloc[-1] - claim["date"].iloc[0]).days)""" % json.dumps(_SCREEN)),
    ("md", """### The insurer's view on 31 December 2023

Ultimate = paid + case reserve + IBNR. At the end of 2023 the own-damage claim is settled
(paid 16,400) and the injury claim has paid 22,000 with a case estimate of 38,000 still open.
The final cost, 133,400, is known only at settlement in 2026; the part nobody has yet put on a
claim file is IBNR."""),
    ("code", """paid_2023 = own_damage_paid + injury_payments[0]
case_2023 = 38000
ultimate = own_damage_paid + sum(injury_payments)
ibnr_2023 = ultimate - paid_2023 - case_2023
print("paid", paid_2023, "| case", case_2023, "| IBNR", ibnr_2023, "| ultimate", ultimate)
assert (paid_2023, case_2023, ibnr_2023, ultimate) == (screen["paid_2023"], screen["case_2023"], screen["ibnr_2023"], screen["ultimate"])
print("reserve (everything not yet paid):", ultimate - paid_2023)"""),
    ("md", """### The tiny motor book

The course's running example: a small motor insurer's last four accident years, valued
31 December 2024, in **AED thousands**. `load_tiny()` returns its triangles and the figures
shown in the course (`fig`). Here we only need each year's latest paid and incurred amounts."""),
    ("code", """paid, incurred, counts, premium, fig = load_tiny()
years = [2021, 2022, 2023, 2024]
paid_latest = [168, 203, 210, 160]
incurred_latest = [172, 210, 225, 190]

book = pd.DataFrame({"paid": paid_latest, "incurred": incurred_latest}, index=years)
book["case"] = book["incurred"] - book["paid"]     # incurred = paid + case reserves
book"""),
    ("code", """print("Paid to date:", book["paid"].sum(), "| on screen:", fig["cape_cod"]["total_paid"])
print("Case reserves:", book["case"].sum(), "| on screen:", fig["incurred_cl"]["case_total"])
assert book["paid"].sum() == fig["cape_cod"]["total_paid"]
assert book["case"].sum() == fig["incurred_cl"]["case_total"]"""),
    ("md", """Episode 8 estimates this book's IBNR from the incurred triangle: 91.62. Then
ultimate = paid + case + IBNR:"""),
    ("code", """ibnr = fig["incurred_cl"]["total_reserve"]
book_ultimate = book["paid"].sum() + book["case"].sum() + ibnr
print("Ultimate:", round(book_ultimate, 2), "| on screen:", fig["incurred_cl"]["total_ultimate"])
assert abs(book_ultimate - fig["incurred_cl"]["total_ultimate"]) < 0.005"""),
    ("md", """## 2. A real motor book

Employers Mutual of Des Moines, private passenger auto (CAS code 620), US dollars thousands.
`load_cas_full` gives the whole history: each accident year's cumulative paid at ages 12 to
120 months. Take accident year 1997: at the end of 1997 (age 12) it had paid 20,622; by 2006
(age 120) almost everything had been paid."""),
    ("code", """full_paid = load_cas_full(620, "ppauto")
full_incurred = load_cas_full(620, "ppauto", "IncurLoss_B")
ay1997 = pd.DataFrame({"paid": full_paid.loc[1997], "incurred": full_incurred.loc[1997]})
ay1997["case_and_ibnr"] = ay1997["incurred"] - ay1997["paid"]
ay1997"""),
    ("md", """At the end of 1997 the insurer did not know the final cost. Looking back, the amount it needed
to hold for accident year 1997 was the final paid minus what it had paid by then. Its own
estimate at that date was the incurred amount (paid + case reserves + its bulk IBNR)."""),
    ("code", """paid_then = ay1997.loc[12, "paid"]
final = ay1997.loc[120, "paid"]
needed = final - paid_then
held = ay1997.loc[12, "case_and_ibnr"]
print(f"Paid by end 1997: {paid_then:,.0f}  | final cost: {final:,.0f}")
print(f"Reserve needed: {needed:,.0f}  | held (case + bulk): {held:,.0f}  | difference: {held - needed:,.0f}")
assert needed == final - paid_then and abs(paid_then - load_cas(620).loc[1997, 12]) < 1e-9"""),
    ("md", """The insurer held a little more than it turned out to need: a **favourable** run-off. The course
is about making that estimate well, with methods you can explain and check.

## 3. Your turn

**Exercise 1.** The injury part of the crash: what is its final cost (the sum of its payments)?
Use the list `injury_payments`, not a typed number."""),
    ("exercise", """injury_total = None
check("Injury final cost", injury_total, screen["injury_ultimate"])""",
     """injury_total = sum(injury_payments)
check("Injury final cost", injury_total, screen["injury_ultimate"])"""),
    ("md", """**Exercise 2.** In the tiny book, what is the case reserve of accident year 2024? Pick it
from the `book` DataFrame with `book.loc[2024, "case"]`."""),
    ("exercise", """case_2024 = None
check("Case reserve AY2024", case_2024, fig["incurred_cl"]["case_reserves"]["2024"])""",
     """case_2024 = book.loc[2024, "case"]
check("Case reserve AY2024", case_2024, fig["incurred_cl"]["case_reserves"]["2024"])"""),
    ("md", """**Exercise 3.** For the real insurer, what percentage of accident year 1997's final paid cost
had been paid by the end of 1997 (age 12)?"""),
    ("exercise", """pct_paid_1997 = None
check("Percentage paid at 12 months", pct_paid_1997, 100 * paid_then / final, 0.05)""",
     """pct_paid_1997 = 100 * ay1997.loc[12, "paid"] / ay1997.loc[120, "paid"]
check("Percentage paid at 12 months", pct_paid_1997, 100 * paid_then / final, 0.05)"""),
]
