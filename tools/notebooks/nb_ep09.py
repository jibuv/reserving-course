"""Notebook for episode 9, The Price Tag: counts, severity and inflation."""
from nb_ep05 import F_A2A, F_CL, F_PKG, IMPORTS

TITLE = "Episode 9: Counts, severity and inflation"
FILENAME = "ep09_counts_severity_inflation"

F_FULL = '''def full_square(tri, factors=None):
    """Project every blank cell of a cumulative triangle forward with the factors: the full square."""
    f = age_to_age(tri) if factors is None else pd.Series(factors, dtype=float)
    sq = tri.copy()
    for j in range(1, sq.shape[1]):
        sq.iloc[:, j] = sq.iloc[:, j].fillna(sq.iloc[:, j - 1] * f.iloc[j - 1])
    return sq

def calendar_years(tri):
    """The calendar year of every cell: accident year + age in years - 1."""
    return pd.DataFrame({age: tri.index + age // 12 - 1 for age in tri.columns}, index=tri.index)

def to_incremental(cum):
    inc = cum.diff(axis=1)
    inc.iloc[:, 0] = cum.iloc[:, 0]
    return inc

def future_by_calendar_year(tri, factors=None):
    """Expected future payments by calendar year (and by accident year): the cash-flow table."""
    sq = full_square(tri, factors)
    inc = to_incremental(sq).where(tri.isna())            # keep only the cells not yet observed
    cy = calendar_years(tri)
    long = pd.DataFrame({"ay": np.repeat(tri.index, tri.shape[1]), "cy": cy.values.ravel(), "payment": inc.values.ravel()}).dropna()
    return long.pivot_table(index="cy", columns="ay", values="payment", aggfunc="sum").fillna(0.0)'''

F_INFL = '''def inflation_index(rate, base_year, years):
    """Index to base_year money: a payment made in `year` is worth (1 + rate)^(base_year - year) x as much then."""
    return pd.Series([(1 + rate) ** (base_year - y) for y in years], index=list(years))

def adjust_for_inflation(tri, rate, base_year):
    """Restate a cumulative triangle in base_year money: index each payment by its CALENDAR year."""
    inc = to_incremental(tri)
    index = pd.DataFrame(inflation_index(rate, base_year, range(tri.index.min(), base_year + 2)).reindex(calendar_years(tri).values.ravel()).values.reshape(tri.shape),
                         index=tri.index, columns=tri.columns)
    return (inc * index).cumsum(axis=1).where(tri.notna())

def reserve_with_inflation(tri, rate, base_year):
    """Deflate/index, project with the chain ladder, then re-inflate the future payments by calendar year."""
    adjusted = adjust_for_inflation(tri, rate, base_year)
    sq = full_square(adjusted)
    future = to_incremental(sq).where(tri.isna())
    reinflate = (1 + rate) ** (calendar_years(tri) - base_year)
    return float((future * reinflate).sum().sum())'''

CELLS = [
    ("md", """# Episode 9 · Counts, severity and inflation

1. **The Tiny Triangle** — the count triangle, ultimate counts, severity, and inflation indexing.
2. **A real motor triangle** — an inflation-adjusted projection for company 620 (the CAS file has no claim counts, so this part is about inflation).
3. **Your turn** — short exercises with checks.

New Python: date arithmetic, an inflation index as a Series, applying the index along calendar-year
diagonals, and a reusable `adjust_for_inflation()`. The package has no inflation function, so we
check ours against the plain chain ladder when the rate is zero."""),
    ("code", IMPORTS),
    ("md", "**Your functions so far**, plus `full_square` (project every blank cell) and a few helpers for diagonals."),
    ("code", F_A2A + "\n\n" + F_CL + "\n\n" + F_PKG + "\n\n" + F_FULL),
    ("md", """## 1. The Tiny Triangle

### Counts, ultimate counts, severity

The count triangle develops like any other: the same `chain_ladder` function."""),
    ("code", """cnt = chain_ladder(counts)
print(age_to_age(counts).round(4).tolist(), "| on screen:", [x["f"] for x in fig["counts_cl"]["factors"]])
print(cnt[["latest", "cdf", "ultimate"]].round(4))
for row in fig["counts_cl"]["rows"]:
    assert abs(cnt.loc[row["year"], "ultimate"] - row["ultimate"]) < 0.0051
print("Ultimate counts:", cnt["ultimate"].round(2).tolist(), "| total reserve (counts still to report):", round(cnt.reserve.sum(), 2), "| screen:", fig["counts_cl"]["total_reserve"])
assert abs(cnt.reserve.sum() - fig["counts_cl"]["total_reserve"]) < 0.0151   # screen adds the rounded rows (1.18 + 6.67 = 7.85)"""),
    ("md", """**Severity** (average cost per claim) = ultimate paid ÷ ultimate count. **Frequency** = ultimate
count per unit of exposure; premium stands in for exposure here. **Frequency-severity method:**
ultimate = ultimate count × ultimate average cost, and by construction it reproduces the paid ultimate
when the severity is derived this way, so the real use is to project *each* piece separately."""),
    ("code", """paid_cl = chain_ladder(paid)
severity = paid_cl["ultimate"] / cnt["ultimate"]
frequency = cnt["ultimate"] / (premium / 1000)            # claims per AED million of premium
print(pd.DataFrame({"ultimate count": cnt["ultimate"], "severity": severity, "frequency": frequency}).round(4))
for y, shown in fig["severity"].items():
    print(f"AY{y}: severity {severity[int(y)]:.4f} | on screen {shown}")
    assert abs(severity[int(y)] - shown) < 0.0101   # AY2024: 8.4860 here, 8.48 on screen (277.2 / 32.67, counts rounded first)"""),
    ("md", """Severity rises each year (6.72, 7.61, 7.78, 8.48) while frequency stays near 100 claims per AED
million: the growth in cost is **severity** (or inflation), not more claims.

### Date arithmetic and an inflation index

Dates are numbers you can subtract. The calendar year of any triangle cell is its accident year
plus its age in years minus 1; the cells with the same calendar year form a diagonal."""),
    ("code", """valuation = pd.Timestamp("2024-12-31")
accident_start = pd.to_datetime([f"{y}-01-01" for y in paid.index])
print("Days from the start of each accident year to the valuation:", (valuation - accident_start).days.tolist())
print("Valuation minus 1 year:", (valuation - pd.DateOffset(years=1)).date())
calendar_years(paid)"""),
    ("md", """A payment of 100 made in 2021 at 5% a year inflation is worth 100 × 1.05³ = 115.76 in 2024
money. The index is a Series with one entry per calendar year."""),
    ("code", F_INFL + """

index = inflation_index(fig["inflation"]["rate"], 2024, [2021, 2022, 2023, 2024])
print(index.round(4).to_dict())
print("100 paid in 2021, in 2024 money:", round(100 * index[2021], 2), "| on screen:", fig["inflation"]["result"])
assert abs(100 * index[2021] - fig["inflation"]["result"]) < 0.0051 and abs(index[2021] - fig["inflation"]["index"]) < 0.00051"""),
    ("md", """**The method.** (1) Turn the cumulative triangle into incrementals. (2) Multiply each incremental
by the index of its *calendar* year (not its accident year: the trap). (3) Cumulate and project with
the chain ladder. (4) Take the projected *future* incrementals and multiply each by the inflation
still to come, to its calendar year. With a 0% rate, steps 2 and 4 do nothing, so we must get the
plain chain-ladder reserve."""),
    ("code", """assert abs(reserve_with_inflation(paid, 0.0, 2024) - paid_cl.reserve.sum()) < 1e-9
print("Rate 0%: reserve", round(reserve_with_inflation(paid, 0.0, 2024), 4), "= chain ladder", paid_cl.reserve.sum())
for r in [0.0, 0.03, 0.05]:
    print(f"Assumed inflation {r:.0%}: reserve {reserve_with_inflation(paid, r, 2024):.2f}")"""),
    ("md", """Notice the reserve changes only a little: the factors already contain the *past* inflation,
so indexing then re-inflating mainly re-weights. Adding inflation on top of an unadjusted
projection would **double-count** it.

## 2. A real motor triangle

Company 620's paid triangle (US dollars, thousands, 1997 valuation). The file has no claim counts,
so we look at inflation only, with an **assumed** 3% a year (an illustration, not the economy's
actual rate)."""),
    ("code", """real = load_cas(620, "ppauto")
plain = chain_ladder(real)
pkg = float(cl.Chainladder().fit(to_triangle(real, "paid")).ibnr_.sum())
assert abs(reserve_with_inflation(real, 0.0, 1997) - plain.reserve.sum()) < 1e-6 and abs(pkg - plain.reserve.sum()) < 0.5
print(f"Rate 0%: {reserve_with_inflation(real, 0.0, 1997):,.1f} = chain ladder {plain.reserve.sum():,.1f} = package {pkg:,.1f}")
real_infl = {r: reserve_with_inflation(real, r, 1997) for r in [0.0, 0.03, 0.05]}
print({f"{r:.0%}": round(v) for r, v in real_infl.items()})"""),
    ("code", """adj = adjust_for_inflation(real, 0.03, 1997)
last = calendar_years(real) == 1997                      # the latest diagonal
print("Payments made in 1997 are already 1997 money, unchanged:",
      np.allclose(to_incremental(adj).where(last).values, to_incremental(real).where(last).values, equal_nan=True))
adj.loc[1988:1990].round(0)"""),
    ("md", """## 3. Your turn

**Exercise 1.** Tiny Triangle: the ultimate claim count of accident year 2023."""),
    ("exercise", """count_2023 = None
check("Ultimate count AY2023", count_2023, 30 * 1.0392, 0.01)""",
     """count_2023 = chain_ladder(counts).loc[2023, "ultimate"]
check("Ultimate count AY2023", count_2023, 30 * 1.0392, 0.01)"""),
    ("md", """**Exercise 2.** A payment of 250 was made in 2022. What is it worth in 2024 money at 5% a year?
Use `inflation_index`."""),
    ("exercise", """worth_2024 = None
check("250 paid in 2022, in 2024 money", worth_2024, 250 * 1.05 ** 2, 0.0001)""",
     """worth_2024 = 250 * inflation_index(0.05, 2024, [2022])[2022]
check("250 paid in 2022, in 2024 money", worth_2024, 250 * 1.05 ** 2, 0.0001)"""),
    ("md", """**Exercise 3.** Company 620: how much larger is the reserve with 5% assumed inflation than with 0%?"""),
    ("exercise", """extra = None
check("Extra reserve at 5% inflation", extra, real_infl[0.05] - real_infl[0.0], 0.5)""",
     """extra = reserve_with_inflation(real, 0.05, 1997) - reserve_with_inflation(real, 0.0, 1997)
check("Extra reserve at 5% inflation", extra, real_infl[0.05] - real_infl[0.0], 0.5)"""),
]
