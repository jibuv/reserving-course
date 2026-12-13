"""Notebook for episode 5, The Horizon: choosing factors and fitting a tail."""

TITLE = "Episode 5: Choosing factors and the tail"
FILENAME = "ep05_factors_and_tail"

# Functions of the learner's reserving module, reused by later notebooks.
F_A2A = '''def age_to_age(tri):
    """Volume-weighted age-to-age factors: column sum / column sum, over the years with both ages."""
    cols = tri.columns
    return pd.Series([tri[b].sum() / tri.loc[tri[b].notna(), a].sum() for a, b in zip(cols[:-1], cols[1:])],
                     index=[f"{a}-{b}" for a, b in zip(cols[:-1], cols[1:])])'''

F_CL = '''def chain_ladder(tri, factors=None, tail=1.0):
    """Chain ladder: latest x CDF at its own age. factors: your selection (default volume-weighted)."""
    f = age_to_age(tri) if factors is None else pd.Series(factors, dtype=float)
    cdf = np.append(np.cumprod(f.values[::-1])[::-1], 1.0) * tail
    age = tri.notna().sum(axis=1) - 1              # index of each row's latest age
    latest = tri.ffill(axis=1).iloc[:, -1]
    ultimate = latest * cdf[age.values]
    return pd.DataFrame({"latest": latest, "cdf": cdf[age.values], "ultimate": ultimate, "reserve": ultimate - latest})'''

F_PKG = '''def to_triangle(tri, name="values"):
    """A course triangle (AY x age) as a chainladder Triangle."""
    long = tri.stack().dropna().rename(name).reset_index()   # pandas 3 keeps blanks in stack(): drop them
    long["origin"] = long["AY"].astype(str)
    long["valuation"] = (long["AY"] + long["age"] // 12 - 1).astype(str) + "-12-31"
    return cl.Triangle(long, origin="origin", development="valuation", columns=name, cumulative=True)

def premium_triangle(premium):
    """Premium by accident year as a chainladder Triangle (for sample_weight)."""
    long = pd.DataFrame({"origin": premium.index.astype(str), "valuation": f"{premium.index.max()}-12-31",
                         "premium": premium.values})
    return cl.Triangle(long, origin="origin", development="valuation", columns="premium", cumulative=True)'''

F_SELECT = '''def select(tri, method="volume", n=None, exclude=()):
    """Selected factors and a record of the choice.
    method: "volume" (column sums), "simple" (mean of ratios) or "trimmed" (simple, without the
    highest and lowest); n: use only the latest n years of each step; exclude: accident years left out."""
    cols, factors, record = tri.columns, [], []
    for a, b in zip(cols[:-1], cols[1:]):
        rows = [y for y in tri.index[tri[b].notna()] if y not in exclude]
        if n:
            rows = rows[-n:]
        ratios = tri.loc[rows, b] / tri.loc[rows, a]
        if method == "volume":
            f = tri.loc[rows, b].sum() / tri.loc[rows, a].sum()
        elif method == "simple" or len(ratios) < 3:
            f = ratios.mean()
        elif method == "trimmed":
            f = ratios.sort_values().iloc[1:-1].mean()
        else:
            raise ValueError(method)
        factors.append(f)
        record.append({"step": f"{a}-{b}", "method": method, "years": f"{min(rows)}-{max(rows)}" if rows else "",
                       "n": len(rows), "excluded": ", ".join(str(y) for y in exclude if y in tri.index[tri[b].notna()]),
                       "factor": round(f, 4)})
    index = [f"{a}-{b}" for a, b in zip(cols[:-1], cols[1:])]
    return pd.Series(factors, index=index), pd.DataFrame(record).set_index("step")'''

F_TAIL = '''def exponential_tail(factors, extra=100):
    """Fit ln(f - 1) = a + b k by least squares; the tail is the product of the next `extra` fitted factors."""
    f = np.asarray(factors, dtype=float)
    k = np.arange(1, len(f) + 1)
    b, a = np.polyfit(k, np.log(f - 1), 1)          # polyfit returns the slope first
    later = 1 + np.exp(a + b * np.arange(len(f) + 1, len(f) + 1 + extra))
    return float(np.prod(later)), a, b'''

IMPORTS = '''import warnings
warnings.filterwarnings("ignore")
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
import chainladder as cl
from course_tools import load_tiny, load_cas, load_cas_full, cas_premium, check, course_round

paid, incurred, counts, premium, fig = load_tiny()'''

CELLS = [
    ("md", """# Episode 5 · Choosing factors and the tail

1. **The Tiny Triangle** — averages of link ratios, and the tail fitted on a log scale.
2. **A real motor triangle** — selections and a tail on company 620, checked against `chainladder`.
3. **Your turn** — short exercises with checks.

New Python: `np.log`, `np.polyfit`, plotting fitted against actual, a function that returns
selected factors *with a record of the choices*, and `chainladder.TailCurve`."""),
    ("code", IMPORTS),
    ("md", """**Your functions so far** (from episode 4), with `to_triangle` and `premium_triangle` to hand
data to the `chainladder` package. `chain_ladder` now also takes your own `factors` and a `tail`."""),
    ("code", F_A2A + "\n\n" + F_CL + "\n\n" + F_PKG),
    ("md", """## 1. The Tiny Triangle

### Selecting factors

`select` computes one factor per step by the method you choose and keeps a record: which years,
how many, what was left out. A selection without its record cannot be reviewed."""),
    ("code", F_SELECT + """

simple, simple_record = select(paid, "simple")
simple_record"""),
    ("code", """for step, key in [("12-24", "12_24"), ("24-36", "24_36")]:
    print(step, "simple average:", round(simple[step], 6), "| on screen:", fig["simple_average"][key]["average"])
    assert abs(simple[step] - fig["simple_average"][key]["average"]) <= 0.0001
volume, _ = select(paid, "volume")
assert np.allclose(volume.values, [x["f"] for x in fig["paid_cl"]["factors"]])
print("volume-weighted:", volume.round(4).tolist())"""),
    ("md", """At 24→36 the simple average is (1.066667 + 1.127778) ÷ 2 = 1.097222; the screen rounds the
ratios first, (1.0667 + 1.1278) ÷ 2 = 1.09725, and shows 1.0973. Python's full-precision answer rounds to 1.0972: the difference is rounding, not an error.

### The tail on a log scale

The excess of each factor over 1 (0.5, 0.1, 0.05) shrinks roughly by a constant ratio. Taking
logarithms turns that decay into a straight line, ln(f − 1) = a + b·k, which `np.polyfit` fits
by least squares (degree 1 = a straight line)."""),
    ("code", F_TAIL + """

tail, a, b = exponential_tail(volume)
print(f"a = {a:.4f}, b = {b:.4f}, decay = e^b = {np.exp(b):.4f}, tail = {tail:.6f}")
for name, ours, shown in [("a", a, fig["tail"]["a"]), ("b", b, fig["tail"]["b"]),
                          ("decay", np.exp(b), fig["tail"]["decay"]), ("tail", tail, fig["tail"]["tail"])]:
    assert course_round(ours, 4) == shown, name
for row in fig["tail"]["next_factors"]:
    assert course_round(1 + np.exp(a + b * row["k"]), 4) == row["f"]
print("a, b, decay, tail and the next three factors match the screen")"""),
    ("code", """k = np.arange(1, 4)
k_more = np.arange(1, 8)
plt.figure(figsize=(5, 3.2))
plt.plot(k, np.log(volume.values - 1), "o", label="actual ln(f - 1)")
plt.plot(k_more, a + b * k_more, "-", label="fitted line")
plt.xlabel("step k"); plt.ylabel("ln(f - 1)"); plt.legend(); plt.show()"""),
    ("md", """**CDFs with the tail, and the episode 4 puzzle.** The tail multiplies every CDF. AY2021 is
not quite closed: 168 × tail ≈ 171.3, close to its incurred 172."""),
    ("code", """with_tail = chain_ladder(paid, volume, tail)
cdf_tail = pd.Series(np.append(np.cumprod(volume.values[::-1])[::-1], 1.0) * tail, index=paid.columns)
for age, shown in fig["tail"]["cdf_with_tail"].items():
    ours = cdf_tail[int(age)]
    print(f"CDF at {age}: {ours:.6f}  on screen {shown}")
    assert abs(ours - shown) <= 0.0001
ult_2021 = with_tail.loc[2021, "ultimate"]
print("AY2021 ultimate with tail:", round(ult_2021, 2), "| on screen:", fig["plants"]["ay2021_tail_ultimate"])
assert abs(168 * course_round(tail, 4) - fig["plants"]["ay2021_tail_ultimate"]) < 0.005"""),
    ("md", """**Rounding.** The screen uses the tail rounded to 1.0199: 168 × 1.0199 = 171.34. Python keeps
1.019944, so 171.35; likewise the CDF at 12 is 1.76705 here and 1.7670 on screen (1.7325 × 1.0199).

**The package checks you.** `chainladder.TailCurve(curve="exponential")` fits the same line to the
factors and extrapolates 100 periods."""),
    ("code", """tiny_tri = to_triangle(paid, "paid")
pkg_tail = float(cl.TailCurve(curve="exponential").fit(tiny_tri).tail_.values.ravel()[0])
print("package tail:", round(pkg_tail, 6), "| ours:", round(tail, 6))
assert abs(pkg_tail - tail) < 1e-6"""),
    ("md", """## 2. A real motor triangle

Company 620, paid, at the end of 1997 (US dollars, thousands). Compare four selections side by
side, then check each against the package's `Development` estimator."""),
    ("code", """real = load_cas(620, "ppauto")
tri = to_triangle(real, "paid")
choices = {
    "volume, all years": select(real, "volume"),
    "simple, all years": select(real, "simple"),
    "volume, latest 3": select(real, "volume", n=3),
    "trimmed (no high/low)": select(real, "trimmed"),
}
pd.DataFrame({name: f for name, (f, rec) in choices.items()}).round(4)"""),
    ("code", """pkg = {
    "volume, all years": cl.Development(),
    "simple, all years": cl.Development(average="simple"),
    "volume, latest 3": cl.Development(n_periods=3),
}
for name, est in pkg.items():
    ldf = est.fit(tri).ldf_.values.ravel()
    assert np.allclose(ldf, choices[name][0].values), name
    print(f"{name:20s} matches chainladder.Development")
choices["volume, latest 3"][1]"""),
    ("md", """**The tail on the real triangle.** Fit the line to all nine factors, look at the fit, then
compare with `TailCurve`."""),
    ("code", """real_f = choices["volume, all years"][0]
real_tail, ra, rb = exponential_tail(real_f)
k = np.arange(1, len(real_f) + 1)
plt.figure(figsize=(5, 3.2))
plt.plot(k, np.log(real_f.values - 1), "o", label="actual")
plt.plot(k, ra + rb * k, "-", label="fitted")
plt.xlabel("step k"); plt.ylabel("ln(f - 1)"); plt.legend(); plt.show()

pkg_real_tail = float(cl.TailCurve(curve="exponential").fit(tri).tail_.values.ravel()[0])
print(f"tail: ours {real_tail:.6f} | package {pkg_real_tail:.6f}")
assert abs(real_tail - pkg_real_tail) < 1e-6"""),
    ("code", """no_tail = chain_ladder(real)
with_tail_real = chain_ladder(real, tail=real_tail)
pkg_reserve = float(cl.Chainladder().fit(cl.TailCurve(curve="exponential").fit_transform(tri)).ibnr_.sum())
print(f"reserve without tail {no_tail.reserve.sum():,.0f} | with tail {with_tail_real.reserve.sum():,.0f} | package {pkg_reserve:,.0f}")
assert abs(pkg_reserve - with_tail_real.reserve.sum()) < 0.5"""),
    ("md", """The fitted line misses the first steps (ln(f − 1) falls faster early on), so the exponential
tail is small here: worth a look at other curves (the episode's inverse power) before choosing.

## 3. Your turn

**Exercise 1.** With `select`, compute the Tiny Triangle's *simple average* factor from 24 to 36
months."""),
    ("exercise", """f_simple_24_36 = None
check("Simple average 24-36", f_simple_24_36, fig["simple_average"]["24_36"]["average"], 0.00015)""",
     """f_simple_24_36 = select(paid, "simple")[0]["24-36"]
check("Simple average 24-36", f_simple_24_36, fig["simple_average"]["24_36"]["average"], 0.00015)"""),
    ("md", """**Exercise 2.** Company 620: the volume-weighted 12→24 factor over the latest **3** years only."""),
    ("exercise", """f_latest3 = None
check("Latest-3 factor 12-24", f_latest3, cl.Development(n_periods=3).fit(tri).ldf_.values.ravel()[0], 1e-6)""",
     """f_latest3 = select(real, "volume", n=3)[0]["12-24"]
check("Latest-3 factor 12-24", f_latest3, cl.Development(n_periods=3).fit(tri).ldf_.values.ravel()[0], 1e-6)"""),
    ("md", """**Exercise 3.** Company 620: by how much (US$ thousands) does the exponential tail increase
the total reserve? Use `chain_ladder` with and without `tail=real_tail`."""),
    ("exercise", """tail_effect = None
check("Tail effect on the reserve", tail_effect, pkg_reserve - float(cl.Chainladder().fit(tri).ibnr_.sum()), 1.0)""",
     """tail_effect = chain_ladder(real, tail=real_tail).reserve.sum() - chain_ladder(real).reserve.sum()
check("Tail effect on the reserve", tail_effect, pkg_reserve - float(cl.Chainladder().fit(tri).ibnr_.sum()), 1.0)"""),
]
