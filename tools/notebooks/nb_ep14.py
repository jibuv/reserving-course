"""Notebook for episode 14, The Repair Shop: data validation, sensitivity and a reserving checklist."""
from nb_ep05 import F_A2A, F_CL, F_PKG, IMPORTS
from nb_ep06 import F_BF
from nb_ep07 import F_CC
from nb_ep08 import F_COMPARE
from nb_ep09 import F_FULL
from nb_ep10 import F_MACK

TITLE = "Episode 14: Traps and failures"
FILENAME = "ep14_traps_and_checks"

F_VALIDATE = '''def validate_triangle(tri, valuation_year, control_total=None):
    """Data checks on a cumulative triangle. Returns a table of problems (an empty table = clean).
    Checks: cells after the valuation date, holes inside the triangle (a missing diagonal),
    cumulative values that fall, and the latest diagonal against a control total from the source system."""
    problems = []
    cy = calendar_years(tri)
    for ay, age in zip(*np.where(tri.notna().values & (cy.values > valuation_year))):
        problems.append(("future date", tri.index[ay], tri.columns[age], "a value after the valuation date"))
    for ay, age in zip(*np.where(tri.isna().values & (cy.values <= valuation_year))):
        problems.append(("missing cell", tri.index[ay], tri.columns[age], "blank inside the triangle (a missing diagonal?)"))
    inc = to_incremental(tri)
    for ay, age in zip(*np.where((inc.values < 0))):
        problems.append(("falling cumulative", tri.index[ay], tri.columns[age], f"incremental {inc.iloc[ay, age]:.1f} is negative"))
    if control_total is not None:
        latest = float(tri.ffill(axis=1).iloc[:, -1].sum())
        if abs(latest - control_total) > 0.5:
            problems.append(("total does not reconcile", "", "", f"latest diagonal {latest:,.1f} vs control {control_total:,.1f}"))
    return pd.DataFrame(problems, columns=["check", "accident year", "age", "detail"])

def sensitivity(tri, premium, elr, changes):
    """Total chain-ladder and BF reserves when ONE assumption changes at a time.
    changes: {label: ("factor", step_label, new_value) or ("elr", new_elr)}."""
    base_f = age_to_age(tri)
    rows = [{"change": "base", "chain ladder": chain_ladder(tri).reserve.sum(), "BF": bf(tri, premium, elr).reserve.sum()}]
    for label, change in changes.items():
        f, e = base_f.copy(), elr
        if change[0] == "factor":
            f[change[1]] = change[2]
        else:
            e = change[1]
        rows.append({"change": label, "chain ladder": chain_ladder(tri, f).reserve.sum(), "BF": bf(tri, premium, e, f).reserve.sum()})
    table = pd.DataFrame(rows).set_index("change")
    table["CL move"], table["BF move"] = table["chain ladder"] - table.loc["base", "chain ladder"], table["BF"] - table.loc["base", "BF"]
    return table

def review(tri, premium, elr, valuation_year, control_total=None):
    """A reserving checklist as code: data checks, several methods, the gaps between them, the uncertainty."""
    issues = validate_triangle(tri, valuation_year, control_total)
    cl_res, bf_res = chain_ladder(tri), bf(tri, premium, elr)
    cc_elr, cc_res = cape_cod(tri, premium)
    methods = compare_methods({"chain ladder": cl_res["ultimate"], "BF": bf_res["ultimate"], "Cape Cod": cc_res["ultimate"]}, flag=0.05)
    totals = pd.Series({"chain ladder": cl_res.reserve.sum(), "BF": bf_res.reserve.sum(), "Cape Cod": cc_res.reserve.sum()})
    se = mack(tri)[1]
    return {"data issues": issues, "methods": methods, "reserves": totals, "mack s.e.": se,
            "range": (totals.min(), totals.max()), "ready": issues.empty}'''

CELLS = [
    ("md", """# Episode 14 · Traps and failures

1. **The Tiny Triangle** — data-validation checks, a large loss that distorts the factors, sensitivity tests and a reserve range.
2. **A real motor triangle** — the same checks on company 620 (and a scan of every company in the CAS file), a full review, and a reconciliation with the package.
3. **Your turn** — short exercises with checks.

New Python: **data-validation checks** (totals reconcile, no future dates, no holes, cumulatives never fall),
a **reserving checklist as code**, and a final reusable module: every function you have written since episode 4 is below in one cell. Save that cell as `reserving.py` and you can `import` it in any
future analysis."""),
    ("code", IMPORTS),
    ("md", "**Your reserving module so far** (episodes 4 to 13), plus the new `validate_triangle`, `sensitivity` and `review`."),
    ("code", "\n\n".join([F_A2A, F_CL, F_PKG, F_FULL, F_BF, F_CC, F_COMPARE, F_MACK, F_VALIDATE])),
    ("md", """## 1. The Tiny Triangle

### Data errors first

Most failures start in the data, not the method. A control total, from the claims system's ledger, lets the triangle be reconciled: the
latest diagonal of the paid triangle must equal the sum of all payments made, 168 + 203 + 210 + 160 = 741."""),
    ("code", """control = fig["cape_cod"]["total_paid"]
clean = validate_triangle(paid, 2024, control)
print("clean Tiny Triangle: problems found =", len(clean))
assert clean.empty and control == 741"""),
    ("md", """Now break it four ways, one at a time, and see each check fire:"""),
    ("code", """cases = {}
dup = paid.copy(); dup.loc[2022, 36] += 23                 # a payment entered twice: the total no longer reconciles
cases["duplicated payment"] = validate_triangle(dup, 2024, control)
future = paid.copy(); future.loc[2024, 24] = 250.0         # a value dated after the valuation
cases["future date"] = validate_triangle(future, 2024, control)
hole = paid.copy(); hole.loc[2022, 24] = np.nan             # a missing diagonal cell
cases["missing cell"] = validate_triangle(hole, 2024, control)
neg = paid.copy(); neg.loc[2023, 24] = 130.0                # a recovery bigger than the payment: cumulative falls
cases["negative incremental"] = validate_triangle(neg, 2024, control)
for name, issues in cases.items():
    print(f"{name:22s} -> {issues['check'].tolist()}")
assert all(not v.empty for v in cases.values())
assert cases["negative incremental"]["check"].tolist().count("falling cumulative") == 1"""),
    ("md", """### A large loss distorts the factors

Add one 300 loss to accident year 2022 at 24 months (a pretend large claim). Every factor that touches the cell moves. The chain ladder multiplies
the distortion into the young years:"""),
    ("code", """large = paid.copy(); large.loc[2022, 24] += 300; large.loc[2022, 36] += 300
print(pd.DataFrame({"factors": age_to_age(paid), "with large loss": age_to_age(large)}).round(4))
print("reserve:", round(chain_ladder(paid).reserve.sum(), 1), "->", round(chain_ladder(large).reserve.sum(), 1))"""),
    ("md", """The remedy is not to delete the claim: analyse large losses separately (cap them in the triangle, add them back at their own estimate) and say so.

### Sensitivity tests: change one thing at a time

Changing several assumptions at once hides which mattered. Each row below changes **one** thing from the base:"""),
    ("code", """sens = sensitivity(paid, premium, 0.80, {
    "12-24 factor +0.05": ("factor", "12-24", 1.55),
    "24-36 factor +0.05": ("factor", "24-36", 1.15),
    "ELR +5 points": ("elr", 0.85),
    "ELR -5 points": ("elr", 0.75),
})
sens.round(2)"""),
    ("code", """assert abs(sens.loc["base", "chain ladder"] - fig["paid_cl"]["total_reserve"]) < 0.005
assert abs(sens.loc["base", "BF"] - fig["bf"]["total_reserve"]) < 0.005
assert abs(sens.loc["ELR +5 points", "chain ladder"] - sens.loc["base", "chain ladder"]) < 1e-12     # the ELR does not touch the chain ladder
assert sens.loc["ELR +5 points", "BF move"] > 0
print("The ELR moves BF only. Of the factor changes, the larger move for the chain ladder is:", sens["CL move"].iloc[1:3].abs().idxmax(), "(a factor changes every year that still has to pass through that step).")"""),
    ("md", """### A range, and the checklist

`review` runs the checks, three methods, the gaps between them, and the Mack standard error. Presenting
**one number without a range** is the episode's own trap."""),
    ("code", """result = review(paid, premium, 0.80, 2024, control)
print("ready to rely on:", result["ready"], "| data issues:", len(result["data issues"]))
print(result["reserves"].round(2).to_dict(), "| Mack s.e.", round(result["mack s.e."], 2))
print("range across methods: %.1f to %.1f" % result["range"])
result["methods"].round(2)"""),
    ("md", """## 2. A real motor triangle

Company 620 should pass every check. Then we look for the same errors across the whole CAS file."""),
    ("code", """real, prem = load_cas(620, "ppauto"), cas_premium(620, "ppauto")
cas_control = float(real.ffill(axis=1).iloc[:, -1].sum())          # in a real job this comes from the source system
print("company 620 problems:", len(validate_triangle(real, 1997, cas_control)))
broken = real.copy(); broken.loc[1995, 36] = broken.loc[1995, 24] * 0.9
print(validate_triangle(broken, 1997, cas_control))"""),
    ("code", """from course_tools import DATA
raw = pd.read_csv(DATA / "ppauto_pos.csv")
falling = 0
for code, g in raw.groupby("GRCODE"):
    tri = g.pivot(index="AccidentYear", columns="DevelopmentLag", values="CumPaidLoss_B")
    if (tri.diff(axis=1) < 0).any().any():
        falling += 1
print(f"{falling} of {raw['GRCODE'].nunique()} companies have a paid triangle where a cumulative value falls (salvage, subrogation or data errors).")"""),
    ("code", """real_review = review(real, prem, 0.88, 1997, cas_control)
print({k: round(v, 0) for k, v in real_review["reserves"].items()}, "| Mack s.e.", round(real_review["mack s.e."]))
print("range across methods: %.0f to %.0f" % real_review["range"])
real_review["methods"].round(3)"""),
    ("code", """pkg = float(cl.Chainladder().fit(to_triangle(real, "paid")).ibnr_.sum())
print(f"reconciliation: our chain ladder {real_review['reserves']['chain ladder']:,.1f} | package {pkg:,.1f}")
assert abs(pkg - real_review["reserves"]["chain ladder"]) < 0.5 and real_review["ready"]"""),
    ("code", """real_sens = sensitivity(real, prem, 0.88, {"ELR +5 points": ("elr", 0.93), "ELR -5 points": ("elr", 0.83),
                                              "12-24 factor +0.02": ("factor", "12-24", age_to_age(real)["12-24"] + 0.02)})
real_sens.round(0)"""),
    ("md", """Read the last table as a presentation would: the range of the methods, the standard error, and which
single assumption moves the answer most. That is a reserve review.

## 3. Your turn

**Exercise 1.** Tiny Triangle: how many problems does `validate_triangle` find in the `neg` copy
(the negative incremental), with the control total? (Count the rows of the returned table.)"""),
    ("exercise", """n_problems = None
check("Problems found in `neg`", n_problems, len(cases["negative incremental"]))""",
     """n_problems = len(validate_triangle(neg, 2024, control))
check("Problems found in `neg`", n_problems, len(cases["negative incremental"]))"""),
    ("md", """**Exercise 2.** Tiny Triangle: how much does the chain-ladder total reserve rise if the 12-24 factor
is 1.55 instead of 1.50? (Use `sens`.)"""),
    ("exercise", """cl_move = None
check("Chain-ladder move for 12-24 at 1.55", cl_move, sens.loc["12-24 factor +0.05", "chain ladder"] - fig["paid_cl"]["total_reserve"], 0.001)""",
     """cl_move = sens.loc["12-24 factor +0.05", "CL move"]
check("Chain-ladder move for 12-24 at 1.55", cl_move, sens.loc["12-24 factor +0.05", "chain ladder"] - fig["paid_cl"]["total_reserve"], 0.001)"""),
    ("md", """**Exercise 3.** Company 620: by how much does the BF total reserve fall if the ELR is 5 points lower (0.83 rather than 0.88)?
Give a positive number."""),
    ("exercise", """bf_fall = None
check("BF fall for ELR -5 points", bf_fall, real_review["reserves"]["BF"] - real_sens.loc["ELR -5 points", "BF"], 0.5)""",
     """bf_fall = bf(real, prem, 0.88).reserve.sum() - bf(real, prem, 0.83).reserve.sum()
check("BF fall for ELR -5 points", bf_fall, real_review["reserves"]["BF"] - real_sens.loc["ELR -5 points", "BF"], 0.5)"""),
]
