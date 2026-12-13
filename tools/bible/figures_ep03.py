"""figures_ep03.py: episode 3 (The Grid) figures that are not in the Tiny Triangle.

The Tiny Triangle has no anomaly, so episode 3 reads signals on an ILLUSTRATION: a larger
six-year paid triangle (accident years 2019-2024, ages 12-72 months, AED thousands) in four
versions, each built from the same normal incremental payments:

  normal    as it is: every column calm;
  diagonal  in calendar year 2023 a new claims system cleared a backlog, so every older
            accident year paid an extra 8% of what it had paid so far (a calendar-year effect);
  row       accident year 2021 holds a different mix of slower claims: its payments after the
            first year are 35% larger (an origin-year effect);
  cell      one payment, accident year 2020 at 36 months, is 80% larger (one unusual cell).

Link ratios follow the rounding rule (4 dp, later / earlier). "Excess" is each ratio minus the
lowest ratio in its column (4 dp): how much faster that row grew in that step than the slowest
row; the heatmaps are shaded by it. Also the Tiny Triangle's own excess, for its heatmap.
Standard library only.
"""
from rounding import D, factor, shown, to_json
import tiny_data as td

LABEL = "Illustration: a larger motor triangle, not the Tiny Triangle"
YEARS = [2019, 2020, 2021, 2022, 2023, 2024]
AGES = [12, 24, 36, 48, 60, 72]

# Normal incremental paid, AED thousands: what each accident year paid in each 12-month period.
INCREMENTAL = {
    2019: [104, 50, 13, 7, 4, 2],
    2020: [110, 53, 13, 8, 4],
    2021: [116, 55, 15, 8],
    2022: [124, 59, 15],
    2023: [130, 63],
    2024: [139],
}
DIAGONAL_YEAR = 2023     # the calendar year of the backlog clearance
DIAGONAL_PUSH = D("0.08")  # extra payment that year, as a share of the cumulative paid so far
ROW_YEAR = 2021           # the accident year with the slower mix of claims
ROW_PUSH = D("1.35")      # its payments after the first year are this many times larger
CELL = (2020, 2)          # accident year, age index (36 months) of the one unusual payment
CELL_PUSH = D("1.8")


def cumulate(inc):
    """Running sums of each row: incremental to cumulative."""
    out = {}
    for year, row in inc.items():
        total, cum = D(0), []
        for v in row:
            total += D(v)
            cum.append(total)
        out[year] = cum
    return out


def calendar_year(year, j):
    """The calendar year a cell's payments were made in: accident year + age index."""
    return year + j


def diagonal_incremental():
    """Add the backlog payment to every cell of the DIAGONAL_YEAR diagonal after the first age."""
    base = cumulate(INCREMENTAL)
    out = {}
    for year, row in INCREMENTAL.items():
        new = [D(v) for v in row]
        for j in range(1, len(row)):
            if calendar_year(year, j) == DIAGONAL_YEAR:
                new[j] = D(row[j]) + shown(DIAGONAL_PUSH * base[year][j - 1], 0)
        out[year] = new
    return out


def row_incremental():
    return {year: [D(v) if (year != ROW_YEAR or j == 0) else shown(D(v) * ROW_PUSH, 0)
                   for j, v in enumerate(row)] for year, row in INCREMENTAL.items()}


def cell_incremental():
    return {year: [shown(D(v) * CELL_PUSH, 0) if (year, j) == CELL else D(v)
                   for j, v in enumerate(row)] for year, row in INCREMENTAL.items()}


def link_ratios(tri):
    """{year: [later / earlier for each step]}, 4 dp, for any triangle {year: [cumulative]}."""
    return {year: [factor(row[j + 1] / row[j]) for j in range(len(row) - 1)] for year, row in tri.items()}


def excess(ratios):
    """Each ratio minus the lowest ratio in its column, 4 dp (the heatmap shading)."""
    steps = max(len(r) for r in ratios.values())
    lowest = [min(r[j] for r in ratios.values() if len(r) > j) for j in range(steps)]
    return {year: [factor(v - lowest[j]) for j, v in enumerate(r)] for year, r in ratios.items()}, lowest


def version(inc):
    tri = cumulate(inc)
    ratios = link_ratios(tri)
    ex, lowest = excess(ratios)
    return {"incremental": inc, "paid": tri, "ratios": ratios, "excess": ex, "lowest": lowest}


def diagonal_cells(ratios, cal_year):
    """The ratios that end in a calendar year: (accident year, step index, ratio)."""
    return [{"year": year, "step": j, "from": AGES[j], "to": AGES[j + 1], "ratio": r[j]}
            for year, r in ratios.items() for j in range(len(r)) if calendar_year(year, j + 1) == cal_year]


def extra():
    normal = version(INCREMENTAL)
    diagonal = version(diagonal_incremental())
    row = version(row_incremental())
    cell = version(cell_incremental())
    diagonal["calendar_year"] = DIAGONAL_YEAR
    diagonal["push"] = DIAGONAL_PUSH
    diagonal["cells"] = diagonal_cells(diagonal["ratios"], DIAGONAL_YEAR)
    diagonal["normal_cells"] = diagonal_cells(normal["ratios"], DIAGONAL_YEAR)
    diagonal["after_cells"] = diagonal_cells(diagonal["ratios"], DIAGONAL_YEAR + 1)
    row["year"] = ROW_YEAR
    row["push"] = ROW_PUSH
    cell["year"], cell["step"], cell["age"] = CELL[0], CELL[1] - 1, AGES[CELL[1]]
    cell["push"] = CELL_PUSH
    tiny = link_ratios(td.triangle(td.PAID))
    tiny_excess, tiny_lowest = excess(tiny)
    return to_json({
        "label": LABEL, "years": YEARS, "ages": AGES,
        "normal": normal, "diagonal": diagonal, "row": row, "cell": cell,
        "tiny_ratios": tiny, "tiny_excess": tiny_excess, "tiny_lowest": tiny_lowest,
    })
