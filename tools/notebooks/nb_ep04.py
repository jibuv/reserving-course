"""Notebook for episode 4, The Ladder: the chain ladder by hand, in code, then with the package."""

TITLE = "Episode 4: The chain ladder"
FILENAME = "ep04_chain_ladder"

CELLS = [
    ("md", """# Episode 4 · The chain ladder

Three parts, as in every course notebook:

1. **The Tiny Triangle** — recompute the episode's figures in pandas and check them against the screen.
2. **A real motor triangle** — the same code on a US private passenger auto insurer from the CAS
   Loss Reserving Database (US dollars, thousands), checked against the `chainladder` package.
3. **Your turn** — short exercises; each check cell tells you if your answer is right.

Run the cells from top to bottom (Shift + Enter)."""),
    ("code", """import warnings
warnings.filterwarnings("ignore")
import numpy as np
import pandas as pd
from course_tools import load_tiny, load_cas, check, course_round

paid, incurred, counts, premium, fig = load_tiny()
paid"""),
    ("md", """## 1. The Tiny Triangle

**Age-to-age factors.** For each step, add the later column and the earlier column over the
years that have both ages, then divide. `tri[b].notna()` picks the rows where the later age exists."""),
    ("code", """def age_to_age(tri):
    cols = tri.columns
    return pd.Series([tri[b].sum() / tri.loc[tri[b].notna(), a].sum() for a, b in zip(cols[:-1], cols[1:])],
                     index=[f"{a}-{b}" for a, b in zip(cols[:-1], cols[1:])])

f = age_to_age(paid)
f"""),
    ("md", """**CDFs.** Multiply the remaining factors, from the oldest age down. `np.cumprod` on the
reversed list does exactly that; the last age gets 1 (no tail yet)."""),
    ("code", """cdf = pd.Series(np.append(np.cumprod(f.values[::-1])[::-1], 1.0), index=paid.columns)
cdf"""),
    ("md", """**Ultimate and reserve.** Each year's latest value sits at its own latest age; multiply it by
the CDF *at that age* (the off-by-one trap from the episode)."""),
    ("code", """def chain_ladder(tri):
    f = age_to_age(tri)
    cdf = np.append(np.cumprod(f.values[::-1])[::-1], 1.0)
    age = tri.notna().sum(axis=1) - 1            # index of each row's latest age
    latest = tri.ffill(axis=1).iloc[:, -1]
    ultimate = latest * cdf[age.values]
    return pd.DataFrame({"latest": latest, "cdf": cdf[age.values], "ultimate": ultimate, "reserve": ultimate - latest})

result = chain_ladder(paid)
result.round(4)"""),
    ("code", """total = result.reserve.sum()
print("Total paid chain-ladder reserve:", round(total, 2), "| on screen:", fig["paid_cl"]["total_reserve"])
assert abs(total - fig["paid_cl"]["total_reserve"]) < 0.005"""),
    ("md", """**Rounding.** The screen rounds every factor to 4 decimals before using it; Python keeps every
decimal. On the paid triangle the factors are exact, so both agree. On incurred data they do not quite:"""),
    ("code", """inc = chain_ladder(incurred)
print("Incurred IBNR at full precision:", round(inc.reserve.sum(), 2))
print("On screen (factors rounded to 4 dp first):", fig["incurred_cl"]["total_reserve"])"""),
    ("md", """## 2. A real motor triangle

Employers Mutual of Des Moines, private passenger auto (CAS code 620), as known at the end of
1997: ten accident years, development ages 12 to 120 months."""),
    ("code", """real = load_cas(620, "ppauto")
real"""),
    ("code", """real_result = chain_ladder(real)
print(age_to_age(real).round(4).to_string())
print("Total reserve (US$ thousands):", round(real_result.reserve.sum(), 1))"""),
    ("md", """**The package checks you.** `chainladder` wants a `Triangle` built from a long table (one row per
cell, with an origin and a valuation date). We build one from the same data, then compare its
reserve with ours. Note `.dropna()`: since pandas 3, `stack()` keeps blank cells, and the package
would read them as future years."""),
    ("code", """import chainladder as cl

long = real.stack().dropna().rename("paid").reset_index()   # pandas 3 keeps blank cells in stack(): drop them
long["origin"] = long["AY"].astype(str)
long["valuation"] = (long["AY"] + long["age"] // 12 - 1).astype(str) + "-12-31"
tri = cl.Triangle(long, origin="origin", development="valuation", columns="paid", cumulative=True)
package = cl.Chainladder().fit(tri)
pkg_reserve = float(package.ibnr_.sum())
print("package reserve:", round(pkg_reserve, 1), "| ours:", round(real_result.reserve.sum(), 1))
assert abs(pkg_reserve - real_result.reserve.sum()) < 0.5"""),
    ("md", """## 3. Your turn

**Exercise 1.** Using the Tiny Triangle's *incurred* triangle, compute the age-to-age factor from
12 to 24 months by column sums. Replace `None` with an expression (not a typed number)."""),
    ("exercise", """f_inc_12_24 = None   # e.g. incurred[24].sum() / ...
check("Incurred factor 12-24", f_inc_12_24, fig["incurred_cl"]["factors"][0]["f"], 0.00005)""",
     """f_inc_12_24 = incurred[24].sum() / incurred.loc[incurred[24].notna(), 12].sum()
check("Incurred factor 12-24", f_inc_12_24, fig["incurred_cl"]["factors"][0]["f"], 0.00005)"""),
    ("md", """**Exercise 2.** For the real triangle, what is the chain-ladder ultimate of accident year 1995?
Use your `chain_ladder` function."""),
    ("exercise", """ult_1995 = None
check("Ultimate AY1995", ult_1995, float(package.ultimate_.values[0, 0, 7, -1]), 0.5)""",
     """ult_1995 = chain_ladder(real).loc[1995, "ultimate"]
check("Ultimate AY1995", ult_1995, float(package.ultimate_.values[0, 0, 7, -1]), 0.5)"""),
    ("md", """**Exercise 3.** What percentage of its ultimate has accident year 1997 already paid?
(Percentage developed = 1 ÷ CDF, as a percentage.)"""),
    ("exercise", """pct_1997 = None
check("Percentage developed AY1997", pct_1997, 100 / real_result.loc[1997, "cdf"], 0.05)""",
     """pct_1997 = 100 / chain_ladder(real).loc[1997, "cdf"]
check("Percentage developed AY1997", pct_1997, 100 / real_result.loc[1997, "cdf"], 0.05)"""),
    ("md", """**Keep your code.** `age_to_age` and `chain_ladder` are the first two functions of your own
reserving module; later notebooks add selection, a tail, BF, Cape Cod and more."""),
]
