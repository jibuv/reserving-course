"""Notebook for episode 8, The Two Ledgers: paid versus incurred."""
from nb_ep05 import F_A2A, F_CL, F_PKG, IMPORTS

TITLE = "Episode 8: Paid versus incurred"
FILENAME = "ep08_paid_vs_incurred"

F_COMPARE = '''def compare_methods(results, flag=0.05):
    """results: {name: ultimate Series}. Returns a table with each method's gap to the first, and
    a flag where any gap is larger than `flag` (a share of the first method's ultimate)."""
    table = pd.DataFrame(results)
    first = table.iloc[:, 0]
    gaps = table.sub(first, axis=0).div(first, axis=0).abs().max(axis=1)
    table["max gap"] = gaps
    table["flag"] = np.where(gaps > flag, "CHECK", "")
    return table'''

CELLS = [
    ("md", """# Episode 8 · Paid versus incurred

1. **The Tiny Triangle** — the incurred chain ladder, case reserves, paid-to-incurred ratios and a case-reserve strengthening.
2. **A real motor triangle** — paid and incurred for company 620, side by side, checked against `chainladder`.
3. **Your turn** — short exercises with checks.

New Python: working with two aligned triangles (same index and columns, so arithmetic lines up),
ratio triangles, and a function that compares methods and flags large gaps."""),
    ("code", IMPORTS),
    ("md", "**Your functions so far** (episodes 4 and 5)."),
    ("code", F_A2A + "\n\n" + F_CL + "\n\n" + F_PKG),
    ("md", """## 1. The Tiny Triangle

### The incurred chain ladder

Exactly the same function, applied to the incurred triangle (paid plus case reserves)."""),
    ("code", """inc_cl = chain_ladder(incurred)
paid_cl = chain_ladder(paid)
print(age_to_age(incurred).round(4).tolist(), "| on screen:", [x["f"] for x in fig["incurred_cl"]["factors"]])
for row in fig["incurred_cl"]["rows"]:
    print(f"AY{row['year']}: CDF {inc_cl.loc[row['year'], 'cdf']:.6f} (screen {row['cdf']}), reserve {inc_cl.loc[row['year'], 'reserve']:.4f} (screen {row['reserve']})")
    assert abs(inc_cl.loc[row['year'], 'reserve'] - row['reserve']) < 0.11
print("Incurred reserve (IBNR) full precision:", round(inc_cl.reserve.sum(), 4), "| on screen:", fig["incurred_cl"]["total_reserve"])
assert abs(inc_cl.reserve.sum() - fig["incurred_cl"]["total_reserve"]) < 0.11"""),
    ("md", """**Rounding.** The screen rounds each factor to 4 decimals first (1.0556, 1.0118, then CDFs), so
its IBNR is 91.62 and Python's is 91.55. Neither is wrong.

### Case reserves and the total

Incurred = paid + case reserves, so the case reserve is the gap between the two latest
diagonals. The incurred method's **reserve to book** is its IBNR (ultimate − incurred) *plus* the
case reserves already held, compared with the paid method's reserve (ultimate − paid)."""),
    ("code", """latest_paid = paid.ffill(axis=1).iloc[:, -1]
latest_inc = incurred.ffill(axis=1).iloc[:, -1]
case = latest_inc - latest_paid
print("Case reserves:", case.tolist(), "| on screen:", list(fig["incurred_cl"]["case_reserves"].values()))
assert case.tolist() == list(fig["incurred_cl"]["case_reserves"].values())
total_inc_method = inc_cl.reserve.sum() + case.sum()
print(f"Incurred method: IBNR {inc_cl.reserve.sum():.2f} + case {case.sum()} = {total_inc_method:.2f}  (screen {fig['incurred_cl']['total_with_case']})")
print(f"Paid method:     {paid_cl.reserve.sum():.2f}")
assert abs(total_inc_method - fig["incurred_cl"]["total_with_case"]) < 0.11"""),
    ("md", """### Paid-to-incurred ratios

Two aligned triangles divide cell by cell (same labels, so pandas matches them). A ratio
triangle shows how much of the incurred has been paid at each age; a falling ratio down the
latest diagonal means younger years are less paid."""),
    ("code", """ratio = (paid / incurred).round(3)
print(ratio)
latest_ratio = latest_paid / latest_inc
for y, shown in fig["paid_to_incurred"].items():
    print(f"AY{y}: {latest_ratio[int(y)]:.4f} | on screen {shown}")
    assert abs(latest_ratio[int(y)] - shown) < 0.00051"""),
    ("md", """### Case-reserve strengthening

Suppose claims managers raise every open case reserve by 10% in the latest diagonal (the
earlier diagonals were set under the old practice). Incurred = paid + 1.1 × case on that
diagonal only; each accident year's latest cell is the *later* value in exactly one factor, so every
factor that uses it jumps."""),
    ("code", """strong = incurred.copy()
for y in paid.index:
    last = paid.loc[y].dropna().index[-1]
    strong.loc[y, last] = paid.loc[y, last] + 1.10 * (incurred.loc[y, last] - paid.loc[y, last])
f_old, f_new = age_to_age(incurred), age_to_age(strong)
print(pd.DataFrame({"before": f_old.round(4), "after": f_new.round(4)}))
print("Incurred IBNR before:", round(inc_cl.reserve.sum(), 2), "| after:", round(chain_ladder(strong).reserve.sum(), 2))
print("Case reserves before:", case.sum(), "| after:", round(1.1 * case.sum(), 2))"""),
    ("md", """The factors rise, so the chain ladder projects a bigger ultimate: it reads a change in case-reserve
*practice* as a change in claims. The paid triangle has not moved, which is the clue.

### Both projections side by side"""),
    ("code", F_COMPARE + """

table = compare_methods({"paid CL": paid_cl["ultimate"], "incurred CL": inc_cl["ultimate"]}, flag=0.03)
table.round(3)"""),
    ("md", """## 2. A real motor triangle

Company 620 paid and incurred (US dollars, thousands), as known at 1997. The CAS file's
`IncurLoss_B` is incurred loss and defence cost, net of reinsurance, which includes case reserves."""),
    ("code", """real_paid = load_cas(620, "ppauto", "CumPaidLoss_B")
real_inc = load_cas(620, "ppauto", "IncurLoss_B")
paid_res, inc_res = chain_ladder(real_paid), chain_ladder(real_inc)
latest_case = inc_res["latest"] - paid_res["latest"]
print(f"Paid CL reserve: {paid_res.reserve.sum():,.0f}")
print(f"Incurred CL IBNR: {inc_res.reserve.sum():,.0f} + case reserves {latest_case.sum():,.0f} = {inc_res.reserve.sum() + latest_case.sum():,.0f}")
(real_paid / real_inc).round(3)"""),
    ("md", "Note the incurred IBNR is **negative** for this insurer: case reserves alone already exceed what the incurred pattern says is needed. A negative IBNR is a flag to investigate (over-reserved cases, or a changed practice), not a number to book blindly."),
    ("code", """tri_paid, tri_inc = to_triangle(real_paid, "paid"), to_triangle(real_inc, "incurred")
pk_paid = float(cl.Chainladder().fit(tri_paid).ibnr_.sum())
pk_inc = float(cl.Chainladder().fit(tri_inc).ibnr_.sum())
print(f"package: paid {pk_paid:,.1f}, incurred IBNR {pk_inc:,.1f}")
assert abs(pk_paid - paid_res.reserve.sum()) < 0.5 and abs(pk_inc - inc_res.reserve.sum()) < 0.5"""),
    ("code", """real_table = compare_methods({"paid CL": paid_res["ultimate"], "incurred CL": inc_res["ultimate"]}, flag=0.03)
real_table.round(3)"""),
    ("md", """Where the flag says CHECK, the question is not "which is right" but "why do they disagree":
a changed case-reserve practice, a changed settlement speed, or something in the data.

**The package's version of "use both".** `MunichAdjustment` adjusts the paid and incurred
projections towards each other using the correlation between their residuals."""),
    ("code", """paid_i = to_triangle(real_paid, "paid"); inc_i = to_triangle(real_inc, "incurred")
combined = paid_i.copy()
combined["incurred"] = inc_i
dev = cl.Development().fit_transform(combined)
munich = cl.MunichAdjustment(paid_to_incurred=[("paid", "incurred")]).fit_transform(dev)
ult = cl.Chainladder().fit(munich).ultimate_
print("Munich ultimates, paid and incurred, last accident year:", ult.values[0, :, -1, -1].round(0))
print("Plain chain-ladder ultimates:", paid_res.loc[1997, "ultimate"].round(0), inc_res.loc[1997, "ultimate"].round(0))"""),
    ("md", """## 3. Your turn

**Exercise 1.** Tiny Triangle: the paid-to-incurred ratio of accident year 2023 at its latest age."""),
    ("exercise", """ratio_2023 = None
check("Paid-to-incurred AY2023", ratio_2023, 210 / 225, 0.0005)""",
     """ratio_2023 = latest_ratio[2023]
check("Paid-to-incurred AY2023", ratio_2023, 210 / 225, 0.0005)"""),
    ("md", """**Exercise 2.** Tiny Triangle: the difference between the total reserve from the paid chain
ladder and from the incurred chain ladder (incurred IBNR plus case reserves), paid minus incurred."""),
    ("exercise", """gap_total = None
check("Paid minus incurred total reserve", gap_total, paid_cl.reserve.sum() - (inc_cl.reserve.sum() + case.sum()), 0.001)""",
     """gap_total = paid_cl.reserve.sum() - (inc_cl.reserve.sum() + case.sum())
check("Paid minus incurred total reserve", gap_total, paid_cl.reserve.sum() - (inc_cl.reserve.sum() + case.sum()), 0.001)"""),
    ("md", """**Exercise 3.** Company 620: which accident year has the largest gap between the paid and incurred
ultimates, as a share of the paid ultimate? Give the **year** (use `real_table["max gap"]`)."""),
    ("exercise", """worst_year = None
check("Year of largest gap", worst_year, int(real_table["max gap"].idxmax()))""",
     """worst_year = int(real_table["max gap"].idxmax())
check("Year of largest gap", worst_year, int(real_table["max gap"].idxmax()))"""),
]
