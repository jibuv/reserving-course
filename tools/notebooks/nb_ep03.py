"""Notebook for episode 3, The Grid: rows, columns, diagonals and link ratios."""
import json
import os

TITLE = "Episode 3: Reading a triangle"
FILENAME = "ep03_reading_a_triangle"

_BIBLE = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "design", "bible-figures.json"), encoding="utf-8"))
_E3 = _BIBLE["ep03"]
_ILLUS = {"paid": _E3["diagonal"]["paid"], "calendar_year": _E3["diagonal"]["calendar_year"]}

CELLS = [
    ("md", """# Episode 3 · Reading a triangle

1. **The Tiny Triangle** — link ratios, diagonals and pictures, checked against the screen.
2. **A real motor triangle** — the same on company 620, with a heatmap to read it by eye.
3. **Your turn** — short exercises with checks.

New Python: dividing whole DataFrames at once (vectorised), `matplotlib` line charts and heatmaps,
and your first function, `link_ratios(triangle)`."""),
    ("code", """import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
from course_tools import load_tiny, load_cas, check, course_round

paid, incurred, counts, premium, fig = load_tiny()
paid"""),
    ("md", """## 1. The Tiny Triangle

### Vectorised division

A link ratio is later ÷ earlier along a row. Instead of dividing cell by cell, divide the whole
block of "later" columns by the block of "earlier" columns: `.values` strips the labels so the
two blocks line up position by position. Blank ÷ anything stays blank."""),
    ("code", """later = paid.iloc[:, 1:].values      # ages 24, 36, 48
earlier = paid.iloc[:, :-1].values   # ages 12, 24, 36
later / earlier"""),
    ("md", """### Your first function

`def` gives a piece of code a name and an input. `link_ratios` takes any cumulative triangle and
returns its link ratios, labelled by step."""),
    ("code", """def link_ratios(tri):
    '''Link ratios (later / earlier) for every step of a cumulative triangle.'''
    cols = tri.columns
    return pd.DataFrame(tri.iloc[:, 1:].values / tri.iloc[:, :-1].values, index=tri.index,
                        columns=[f"{a}-{b}" for a, b in zip(cols[:-1], cols[1:])])

ratios = link_ratios(paid)
ratios.round(4)"""),
    ("code", """for key, shown in fig["link_ratios"].items():
    year, age = (int(x) for x in key.split("_"))
    ours = ratios.loc[year, f"{age}-{age + 12}"]
    print(f"AY{year} {age}->{age + 12}: {ours:.6f}  on screen {shown}")
    assert course_round(ours, 4) == shown"""),
    ("md", """The screen shows 4 decimals; Python keeps them all (160 ÷ 150 = 1.066667, shown 1.0667).

### Rows, columns, diagonals

A row is one accident year; a column is one age; a **diagonal** is one calendar year: the cells
where accident year + age in years − 1 is the same. Incremental amounts by diagonal show what
was paid in each calendar year."""),
    ("code", """incremental = paid.diff(axis=1)
incremental[12] = paid[12]
calendar = pd.DataFrame({ay: {ay + age // 12 - 1: incremental.loc[ay, age] for age in paid.columns}
                         for ay in paid.index}).T
print(calendar)                      # rows: accident year; columns: calendar year
print("Paid by calendar year:", calendar.sum().to_dict())
assert calendar.sum().sum() == sum(sum(v) for v in fig["incremental_paid"].values())"""),
    ("md", """### Pictures

A **line chart** of each accident year's cumulative paid by age shows the shape of development;
a **heatmap** of the link ratios colours each cell, so an unusual cell, row or diagonal stands
out."""),
    ("code", """fig_, (ax1, ax2) = plt.subplots(1, 2, figsize=(10, 3.5))
for ay in paid.index:
    ax1.plot(paid.columns, paid.loc[ay], marker="o", label=str(ay))
ax1.set_xlabel("age (months)"); ax1.set_ylabel("cumulative paid (AED thousands)"); ax1.legend()
im = ax2.imshow(ratios.values, cmap="viridis")
ax2.set_xticks(range(ratios.shape[1]), ratios.columns); ax2.set_yticks(range(len(ratios)), ratios.index)
fig_.colorbar(im, ax=ax2); ax2.set_title("link ratios")
plt.tight_layout(); plt.show()"""),
    ("md", """### Spotting a diagonal

The episode's larger illustration (not the Tiny Triangle) hides a calendar-year push. For each
cell, measure how far its ratio sits above the lowest ratio in its column ("excess"), then
average the excess along each diagonal. The diagonal that stands out is the calendar year to
ask the claims team about."""),
    ("code", """illus = %s
big = pd.DataFrame([v + [np.nan] * (6 - len(v)) for v in illus["paid"].values()],
                   index=[int(y) for y in illus["paid"]], columns=[12, 24, 36, 48, 60, 72])
big_ratios = link_ratios(big)
excess = big_ratios - big_ratios.min()
by_diagonal = {}
for i, ay in enumerate(big_ratios.index):
    for j in range(big_ratios.shape[1]):
        if not np.isnan(excess.iat[i, j]):
            cy = ay + j + 1                   # the ratio ends in this calendar year
            by_diagonal.setdefault(cy, []).append(excess.iat[i, j])
mean_excess = pd.Series({cy: np.mean(v) for cy, v in by_diagonal.items()}).sort_index()
print(mean_excess.round(4))
print("Stand-out calendar year:", mean_excess.idxmax(), "| in the episode:", illus["calendar_year"])
assert mean_excess.idxmax() == illus["calendar_year"]""" % json.dumps(_ILLUS)),
    ("md", """## 2. A real motor triangle

Company 620 (private passenger auto), paid, as known at the end of 1997, US dollars thousands."""),
    ("code", """real = load_cas(620, "ppauto")
real_ratios = link_ratios(real)
real_ratios.round(3)"""),
    ("md", """**Loops versus vectorised code.** The same ratios with two loops, cell by cell. Both agree;
the vectorised version is shorter and, on big data, much faster."""),
    ("code", """loop = pd.DataFrame(np.nan, index=real.index, columns=real_ratios.columns)
for i in range(real.shape[0]):
    for j in range(real.shape[1] - 1):
        if not np.isnan(real.iat[i, j + 1]):
            loop.iat[i, j] = real.iat[i, j + 1] / real.iat[i, j]
assert np.allclose(loop.values, real_ratios.values, equal_nan=True)
print("loop and vectorised agree")"""),
    ("code", """fig_, (ax1, ax2) = plt.subplots(1, 2, figsize=(11, 4))
for ay in real.index:
    ax1.plot(real.columns, real.loc[ay] / 1000, marker=".", label=str(ay))
ax1.set_xlabel("age (months)"); ax1.set_ylabel("cumulative paid (US$ millions)"); ax1.legend(fontsize=7, ncol=2)
im = ax2.imshow(np.log(real_ratios.values - 1 + 1e-9), cmap="viridis")    # log scale: the late ratios are tiny
ax2.set_xticks(range(real_ratios.shape[1]), real_ratios.columns, rotation=90, fontsize=7)
ax2.set_yticks(range(len(real_ratios)), real_ratios.index, fontsize=7)
ax2.set_title("ln(link ratio - 1)"); fig_.colorbar(im, ax=ax2)
plt.tight_layout(); plt.show()"""),
    ("md", """The same diagonal test on the real triangle: here no calendar year stands far above the
others, which is what a steady book looks like."""),
    ("code", """real_excess = real_ratios - real_ratios.min()
diag = {}
for i, ay in enumerate(real_ratios.index):
    for j in range(real_ratios.shape[1]):
        if not np.isnan(real_excess.iat[i, j]):
            diag.setdefault(ay + j + 1, []).append(real_excess.iat[i, j])
real_mean_excess = pd.Series({cy: np.mean(v) for cy, v in diag.items()}).sort_index()
real_mean_excess.round(4)"""),
    ("md", """## 3. Your turn

**Exercise 1.** Using `ratios`, what is accident year 2022's link ratio from 24 to 36 months?"""),
    ("exercise", """r_2022_24 = None
check("AY2022 24->36", r_2022_24, fig["link_ratios"]["2022_24"], 0.00005)""",
     """r_2022_24 = ratios.loc[2022, "24-36"]
check("AY2022 24->36", r_2022_24, fig["link_ratios"]["2022_24"], 0.00005)"""),
    ("md", """**Exercise 2.** For company 620, what is the highest 12→24 link ratio, over all accident
years? (A column of a DataFrame has `.max()`.)"""),
    ("exercise", """highest_12_24 = None
check("Highest 12-24 ratio", highest_12_24, max(real.loc[ay, 24] / real.loc[ay, 12] for ay in real.index[:-1]), 1e-6)""",
     """highest_12_24 = real_ratios["12-24"].max()
check("Highest 12-24 ratio", highest_12_24, max(real.loc[ay, 24] / real.loc[ay, 12] for ay in real.index[:-1]), 1e-6)"""),
    ("md", """**Exercise 3.** Use your function on a different triangle: the Tiny Triangle's *incurred*
data. What is accident year 2023's incurred link ratio from 12 to 24 months?"""),
    ("exercise", """inc_r_2023 = None
check("Incurred AY2023 12->24", inc_r_2023, incurred.loc[2023, 24] / incurred.loc[2023, 12], 1e-9)""",
     """inc_r_2023 = link_ratios(incurred).loc[2023, "12-24"]
check("Incurred AY2023 12->24", inc_r_2023, incurred.loc[2023, 24] / incurred.loc[2023, 12], 1e-9)"""),
]
