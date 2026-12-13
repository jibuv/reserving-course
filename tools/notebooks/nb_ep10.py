"""Notebook for episode 10, The Fog: the Mack model."""
from nb_ep05 import F_A2A, F_CL, F_PKG, IMPORTS
from nb_ep09 import F_FULL

TITLE = "Episode 10: How sure are we? The Mack model"
FILENAME = "ep10_mack_model"

F_MACK = '''def mack_sigma2(tri):
    """Mack's sigma^2 for each step: weighted squared deviations of the link ratios from the selected
    factor, divided by (observations - 1). The last step has one observation, so Mack's rule
    extrapolates it: min(s[-1]^2 / s[-2], s[-2], s[-1])."""
    C, f = tri.values, age_to_age(tri).values
    out = []
    for k in range(C.shape[1] - 1):
        rows = ~np.isnan(C[:, k + 1])
        out.append((C[rows, k] * (C[rows, k + 1] / C[rows, k] - f[k]) ** 2).sum() / (rows.sum() - 1) if rows.sum() > 1 else np.nan)
    if np.isnan(out[-1]):
        out[-1] = min(out[-2] ** 2 / out[-3], out[-3], out[-2])
    return pd.Series(out, index=age_to_age(tri).index)

def mack(tri):
    """Mack standard errors by accident year and in total, from the formulas (no package)."""
    C, n = tri.values, tri.shape[1]
    f, s2 = age_to_age(tri).values, mack_sigma2(tri).values
    sq = full_square(tri).values                      # projected cumulative values C-hat
    latest = (~np.isnan(C)).sum(axis=1) - 1           # index of each year's latest age
    S = np.array([np.nansum(np.where(~np.isnan(C[:, k + 1]), C[:, k], 0.0)) for k in range(n - 1)])   # sum of C_jk where k+1 is observed
    rows = []
    for i, a in enumerate(latest):
        ult = sq[i, -1]
        ks = range(a, n - 1)
        process = ult ** 2 * sum(s2[k] / f[k] ** 2 / sq[i, k] for k in ks)
        parameter = ult ** 2 * sum(s2[k] / f[k] ** 2 / S[k] for k in ks)
        rows.append({"year": tri.index[i], "reserve": ult - sq[i, a], "process_mse": process, "parameter_mse": parameter})
    out = pd.DataFrame(rows).set_index("year")
    out["se"] = np.sqrt(out.process_mse + out.parameter_mse)
    out["cv"] = out.se / out.reserve.where(out.reserve > 0)
    cross = 0.0                                       # years are independent, but they share the same factors
    for i in range(len(latest)):
        for j in range(i + 1, len(latest)):
            old = max(latest[i], latest[j])         # the shared steps start at the older year latest age
            shared = sum(s2[k] / f[k] ** 2 / S[k] for k in range(old, n - 1))
            cross += 2 * sq[i, -1] * sq[j, -1] * shared
    total_se = float(np.sqrt(out.se.pow(2).sum() + cross))
    return out, total_se'''

CELLS = [
    ("md", """# Episode 10 · How sure are we? The Mack model

1. **The Tiny Triangle** — σ², process and parameter error, standard errors and coefficients of variation, built from the formulas.
2. **A real motor triangle** — the same on company 620, checked against `chainladder.MackChainladder`.
3. **Your turn** — short exercises with checks.

New Python: writing the Mack formulas from scratch (loops over steps and years, `np.sqrt`),
`chainladder.MackChainladder`, and residual plots."""),
    ("code", IMPORTS),
    ("md", "**Your functions so far.** `full_square` projects every blank cell (episode 9)."),
    ("code", F_A2A + "\n\n" + F_CL + "\n\n" + F_PKG + "\n\n" + F_FULL),
    ("md", """## 1. The Tiny Triangle

### Variance, standard deviation, coefficient of variation

**Variance** is the average squared distance from the mean; the **standard deviation** is its
square root, in the same units as the data. Worked on five numbers:"""),
    ("code", """x = np.array([4, 8, 6, 5, 12])
mean = x.mean()
print("mean", mean, "| deviations", (x - mean).tolist(), "| squared", ((x - mean) ** 2).tolist())
print("variance (divide by n):", ((x - mean) ** 2).sum() / len(x), "| sd:", round(float(np.sqrt(((x - mean) ** 2).mean())), 4))
print("sample variance (divide by n - 1):", x.var(ddof=1), "| sd:", round(float(x.std(ddof=1)), 4), "| coefficient of variation:", round(float(x.std(ddof=1) / mean), 3))"""),
    ("md", """### Mack's σ² for each step

σ²ₖ = 1/(n − 1) × Σ Cᵢₖ (link ratio − selected factor)², summed over the n years that have both
ages. The last step has a single year, so n − 1 = 0 and Mack's rule extrapolates it from the two
before: min(σ²₂²/σ²₁, σ²₁, σ²₂)."""),
    ("code", F_MACK + """

s2 = mack_sigma2(paid)
print(s2.round(4).to_dict(), "| on screen:", fig["mack"]["sigma2"])
assert [course_round(v, 4) for v in s2] == fig["mack"]["sigma2"]"""),
    ("md", """### Standard error by year

For each year, the mean squared error is Ĉ² × Σₖ (σ̂ₖ²/f̂ₖ²) × (1/Ĉᵢₖ + 1/Σⱼ Cⱼₖ), summed over the
steps still to come. The first term in the bracket is **process error**, the second **parameter
error**. The standard error is the square root; the coefficient of variation is the s.e. divided
by the reserve."""),
    ("code", """tiny_mack, tiny_total = mack(paid)
print(tiny_mack.round(2))
for row in fig["mack"]["rows"]:
    ours = tiny_mack.loc[row["year"]]
    print(f"AY{row['year']}: process {ours.process_mse:.2f} (screen {row['process_mse']}), parameter {ours.parameter_mse:.2f} ({row['parameter_mse']}), s.e. {ours.se:.2f} ({row['se']}), CV {100 * ours.cv:.1f}% ({row['cv']})" if row["year"] > 2021 else f"AY{row['year']}: nothing to come")
    assert abs(ours.se - row["se"]) < 0.0051
print("Total reserve", tiny_mack.reserve.sum().round(2), "| total s.e.", round(tiny_total, 4), "| on screen:", fig["mack"]["total_se"], "| CV", round(100 * tiny_total / tiny_mack.reserve.sum(), 1), "%")
assert abs(tiny_total - fig["mack"]["total_se"]) < 0.0051"""),
    ("md", """**The total** is not the sum of the years' standard errors: the years are independent given the
factors, but they *share* the estimated factors, so the total's mean squared error adds a covariance term for every pair of years.

**The youngest year has the largest standard error (20.59) but the smallest coefficient of variation (17.6%).** Absolute and relative uncertainty are different questions, and a decision must say which one it means.

**The package checks you.**"""),
    ("code", """tiny_tri = to_triangle(paid, "paid")
pkg = cl.MackChainladder().fit(tiny_tri)
print("package total s.e.:", round(float(pkg.total_mack_std_err_.values.ravel()[0]), 4), "| ours:", round(tiny_total, 4))
assert abs(float(pkg.total_mack_std_err_.values.ravel()[0]) - tiny_total) < 1e-6
pkg_se = np.nan_to_num(pkg.mack_std_err_.values[0, 0, :, -1])    # a finished year has nothing to come
assert np.allclose(pkg_se, tiny_mack["se"].values)
print("per-year s.e. agree:", pkg_se.round(2).tolist())"""),
    ("md", """### Do the assumptions hold? Residual plots

Mack's model says the next value is the factor times the current value, with variance
proportional to the current value. Standardised residuals, (Cᵢ,ₖ₊₁ − fₖ Cᵢₖ) ÷ (σₖ √Cᵢₖ), should
scatter around zero with no pattern. With three or four points per step the Tiny Triangle cannot
show much; the real triangle can."""),
    ("code", """def mack_residuals(tri):
    C, f, s2 = tri.values, age_to_age(tri).values, mack_sigma2(tri).values
    rows = []
    for k in range(C.shape[1] - 1):
        for i in range(C.shape[0]):
            if not np.isnan(C[i, k + 1]):
                rows.append({"year": tri.index[i], "age": tri.columns[k], "resid": (C[i, k + 1] - f[k] * C[i, k]) / np.sqrt(s2[k] * C[i, k])})
    return pd.DataFrame(rows)

res = mack_residuals(paid)
res.round(3).T"""),
    ("md", """## 2. A real motor triangle

Company 620 paid triangle (US dollars, thousands). Our formulas on ten years, then the package.
The package, by default, extrapolates the last σ² on a log-linear fit; setting
`sigma_interpolation="mack"` uses Mack's own rule, as we do."""),
    ("code", """real = load_cas(620, "ppauto")
real_mack, real_total = mack(real)
print(real_mack[["reserve", "se", "cv"]].round(3))
print(f"Total reserve {real_mack.reserve.sum():,.1f}, total s.e. {real_total:,.1f}, CV {100 * real_total / real_mack.reserve.sum():.1f}%")"""),
    ("code", """real_tri = to_triangle(real, "paid")
pkg_default = float(cl.MackChainladder().fit(real_tri).total_mack_std_err_.values.ravel()[0])
pkg_mack_rule = float(cl.MackChainladder().fit(cl.Development(sigma_interpolation="mack").fit_transform(real_tri)).total_mack_std_err_.values.ravel()[0])
print(f"total s.e.: ours {real_total:.1f} | package, Mack's rule {pkg_mack_rule:.1f} | package default {pkg_default:.1f}")
assert abs(real_total - pkg_mack_rule) < 0.05 and abs(pkg_default - 4154.8) < 0.1 and abs(pkg_mack_rule - 4152.5) < 0.1"""),
    ("code", """real_res = mack_residuals(real)
fig_, (a1, a2) = plt.subplots(1, 2, figsize=(10, 3.2), sharey=True)
a1.scatter(real_res["age"], real_res["resid"]); a1.axhline(0, color="grey"); a1.set_xlabel("age (months)"); a1.set_ylabel("standardised residual")
a2.scatter(real_res["year"] + real_res["age"] // 12 - 1, real_res["resid"]); a2.axhline(0, color="grey"); a2.set_xlabel("calendar year")
plt.show()"""),
    ("md", """A pattern by calendar year (a whole diagonal on one side of zero) would suggest an inflation or
settlement-speed change; a funnel by age would suggest the variance assumption is wrong. Always look.

**A range, not a number.** The standard error is not a maximum. Reserve ± 1 or 2 s.e. is a rough
range if the reserve is approximately normal (a simplification; episode 11 simulates the shape)."""),
    ("code", """best = real_mack.reserve.sum()
print(pd.DataFrame({"low": [best - 2 * real_total, best - real_total], "best estimate": best, "high": [best + 2 * real_total, best + real_total]},
                   index=["2 s.e.", "1 s.e."]).round(0))"""),
    ("md", """## 3. Your turn

**Exercise 1.** Tiny Triangle: the coefficient of variation (percent) of accident year 2023's reserve."""),
    ("exercise", """cv_2023 = None
check("CV AY2023 (%)", cv_2023, 47.3, 0.05)""",
     """cv_2023 = 100 * tiny_mack.loc[2023, "cv"]
check("CV AY2023 (%)", cv_2023, 47.3, 0.05)"""),
    ("md", """**Exercise 2.** Tiny Triangle: what share of accident year 2024's mean squared error is process
error (as a percentage)? Use the `process_mse` and `parameter_mse` columns."""),
    ("exercise", """process_share = None
check("Process share AY2024 (%)", process_share, 100 * 230.22 / (230.22 + 193.76), 0.05)""",
     """row = tiny_mack.loc[2024]
process_share = 100 * row.process_mse / (row.process_mse + row.parameter_mse)
check("Process share AY2024 (%)", process_share, 100 * 230.22 / (230.22 + 193.76), 0.05)"""),
    ("md", """**Exercise 3.** Company 620: the Mack standard error of accident year 1996's reserve, from the
package (with `sigma_interpolation="mack"`)."""),
    ("exercise", """se_1996 = None
pkg_real = cl.MackChainladder().fit(cl.Development(sigma_interpolation="mack").fit_transform(real_tri))
check("Mack s.e. AY1996", se_1996, float(pkg_real.mack_std_err_.values[0, 0, 8, -1]), 0.05)""",
     """se_1996 = real_mack.loc[1996, "se"]
pkg_real = cl.MackChainladder().fit(cl.Development(sigma_interpolation="mack").fit_transform(real_tri))
check("Mack s.e. AY1996", se_1996, float(pkg_real.mack_std_err_.values[0, 0, 8, -1]), 0.05)"""),
]
