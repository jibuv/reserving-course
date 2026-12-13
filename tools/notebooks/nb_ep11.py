"""Notebook for episode 11, The Thousand Futures: the ODP bootstrap."""
from nb_ep05 import F_A2A, F_CL, F_PKG, IMPORTS
from nb_ep09 import F_FULL
from nb_ep10 import F_MACK

TITLE = "Episode 11: Bootstrapping a thousand futures"
FILENAME = "ep11_bootstrap"

F_ODP = '''def fitted_incrementals(tri, factors=None):
    """The chain ladder's fitted incrementals: start at each year's latest value and divide back by the factors."""
    f = age_to_age(tri).values if factors is None else np.asarray(factors, dtype=float)
    C = tri.values
    fit = np.full(C.shape, np.nan)
    for i in range(C.shape[0]):
        a = int(np.sum(~np.isnan(C[i]))) - 1
        fit[i, a] = C[i, a]
        for k in range(a - 1, -1, -1):
            fit[i, k] = fit[i, k + 1] / f[k]
    return np.diff(fit, axis=1, prepend=0.0)          # incrementals of the fitted cumulatives

def odp_residuals(tri):
    """Pearson residuals r = (actual - fitted) / sqrt(fitted), the dispersion (scale) parameter, and the degrees of freedom."""
    C = tri.values
    actual = np.diff(C, axis=1, prepend=0.0)
    actual[np.isnan(C)] = np.nan
    fitted = fitted_incrementals(tri)
    r = (actual - fitted) / np.sqrt(fitted)
    n_cells = int(np.sum(~np.isnan(C)))
    n_params = 2 * C.shape[0] - 1                     # one effect per accident year and per age, less one
    dof = n_cells - n_params
    phi = float(np.nansum(r ** 2) / dof)
    return r, fitted, phi, dof

def bootstrap_odp(tri, n_sims=1000, seed=42, process=True):
    """ODP bootstrap of the total reserve: resample residuals, rebuild the triangle, refit, add process variance."""
    rng = np.random.default_rng(seed)                  # a seeded generator: the same 1000 futures every run
    C = tri.values
    n_rows, n_cols = C.shape
    r, fitted, phi, dof = odp_residuals(tri)
    observed = ~np.isnan(C)
    pool = r[observed] * np.sqrt(observed.sum() / dof)     # degrees-of-freedom adjustment
    pool = pool - pool.mean()                               # centred, so the average pseudo-triangle stays on the fit
    reserves = np.empty(n_sims)
    for s in range(n_sims):
        star = np.where(observed, fitted + rng.choice(pool, size=C.shape) * np.sqrt(fitted), np.nan)   # pseudo incrementals
        cum = np.cumsum(np.where(observed, star, 0.0), axis=1)
        cum[~observed] = np.nan
        f = np.array([cum[observed[:, k + 1], k + 1].sum() / cum[observed[:, k + 1], k].sum() for k in range(n_cols - 1)])
        proj = cum.copy()                                   # project the pseudo-triangle forward
        for k in range(n_cols - 1):
            blank = np.isnan(proj[:, k + 1])
            proj[blank, k + 1] = proj[blank, k] * f[k]
        future = np.diff(proj, axis=1, prepend=0.0)[~observed]       # expected future incrementals
        if process:
            future = rng.gamma(np.maximum(future, 1e-9) / phi, phi)   # add process variance: gamma with variance = phi x mean
        reserves[s] = future.sum()
    return reserves'''

CELLS = [
    ("md", """# Episode 11 · Bootstrapping a thousand futures

1. **The Tiny Triangle** — the *mechanics* only (fitted incrementals, residuals, degrees of freedom, a resampling loop). Ten cells and seven parameters leave 3 degrees of freedom and zero corner residuals, so we draw no conclusions from a Tiny Triangle bootstrap.
2. **A real motor triangle** — the full bootstrap on company 620, our own against `chainladder.BootstrapODPSample` (1,000 simulations, `random_state=42`) and against Mack.
3. **Your turn** — short exercises with checks.

New Python: `numpy.random.default_rng` with a seed, loops versus vectorised simulation, histograms
and percentiles."""),
    ("code", IMPORTS),
    ("md", "**Your functions so far.**"),
    ("code", F_A2A + "\n\n" + F_CL + "\n\n" + F_PKG + "\n\n" + F_FULL + "\n\n" + F_MACK),
    ("md", """## 1. The Tiny Triangle

### Random numbers with a seed

`numpy.random.default_rng(seed)` makes a random number generator. With the same seed it gives the
same numbers every time, so a simulation can be re-run and checked. A **simulation** is many trials
of something random, then a look at the outcomes:"""),
    ("code", """rng = np.random.default_rng(42)
rolls = rng.integers(1, 7, size=10_000)            # 10,000 rolls of a die, as one array (vectorised: no loop)
print("mean:", rolls.mean().round(3), "(true 3.5) | first five rolls:", rolls[:5])
print("same seed, same numbers:", np.array_equal(np.random.default_rng(42).integers(1, 7, size=10_000), rolls))
loop_total = sum(rng.integers(1, 7) for _ in range(1000))      # the slow way: a Python loop
print("a loop does the same job one roll at a time:", loop_total)"""),
    ("md", """### The ODP model: the chain ladder in disguise

The over-dispersed Poisson (ODP) model says each incremental claim has mean mᵢⱼ = (row effect) ×
(column effect), written as a GLM with a log link: ln m = row effect + column effect, so effects
multiply. Its fitted values reproduce the chain-ladder reserve. We check by fitting the GLM
ourselves (Poisson, log link, by iteratively reweighted least squares), then comparing."""),
    ("code", F_ODP + """

C = paid.values
observed = ~np.isnan(C)
rows_i, cols_j = np.where(observed)
X = np.column_stack([(rows_i == i) for i in range(4)] + [(cols_j == j) for j in range(1, 4)]).astype(float)   # 4 + 3 = 7 parameters
y = np.diff(C, axis=1, prepend=0.0)[observed]
beta = np.zeros(7); beta[:4] = np.log(y.mean())
for _ in range(100):                                  # IRLS for a Poisson GLM
    mu = np.exp(X @ beta)
    z = X @ beta + (y - mu) / mu
    beta = np.linalg.solve(X.T @ (X * mu[:, None]), X.T @ (z * mu))
fut_i, fut_j = np.where(~observed)
Xf = np.column_stack([(fut_i == i) for i in range(4)] + [(fut_j == j) for j in range(1, 4)]).astype(float)
glm_reserve = np.exp(Xf @ beta).sum()
print("GLM reserve:", round(glm_reserve, 4), "| chain ladder:", fig["paid_cl"]["total_reserve"])
assert abs(glm_reserve - fig["paid_cl"]["total_reserve"]) < 0.005
print("The ODP GLM and the chain ladder give the same reserve.")"""),
    ("md", """### Residuals and degrees of freedom

Fitted incrementals come from dividing the latest values back by the factors; the **Pearson
residual** is r = (actual − fitted) ÷ √fitted. Ten cells, seven parameters: 3 degrees of freedom. The
**dispersion (scale) parameter** φ = Σr² ÷ degrees of freedom."""),
    ("code", """r, fitted, phi, dof = odp_residuals(paid)
print("fitted incrementals:\\n", np.round(fitted, 3))
print("residuals:\\n", np.round(r, 3))
print("degrees of freedom:", dof, "| dispersion:", round(phi, 4))
assert dof == 3
assert abs(r[0, 3]) < 1e-9 and abs(r[3, 0]) < 1e-9, "the two corner residuals are always zero"
print("corner residuals (AY2021 at 48, AY2024 at 12):", r[0, 3], r[3, 0], "- always zero: those cells are fitted exactly")"""),
    ("md", """### One loop of the bootstrap, by hand

**Resampling the residuals mimics "other possible pasts":** draw residuals with replacement, turn
them back into pseudo-incrementals (fitted + r × √fitted), rebuild the triangle, refit the factors,
project. Do that once, to see the machinery:"""),
    ("code", """rng = np.random.default_rng(1)
pool = r[observed]
star = np.where(observed, fitted + rng.choice(pool, size=C.shape) * np.sqrt(fitted), np.nan)
print("one pseudo-triangle of incrementals:\\n", np.round(star, 1))
cum = np.nancumsum(star, axis=1); cum[~observed] = np.nan
print("its chain-ladder reserve:", round(chain_ladder(pd.DataFrame(cum, index=paid.index, columns=paid.columns)).reserve.sum(), 2),
      "(the original was", fig["paid_cl"]["total_reserve"], ")")"""),
    ("code", """tiny_sims = bootstrap_odp(paid, n_sims=1000, seed=42)
print(f"1,000 simulated Tiny reserves: mean {tiny_sims.mean():.1f}, sd {tiny_sims.std():.1f} -- mechanics only: with 3 degrees of freedom this is not a result")
assert len(tiny_sims) == 1000 and np.isfinite(tiny_sims).all()"""),
    ("md", """## 2. A real motor triangle

Company 620's paid triangle: 55 cells, 19 parameters, 36 degrees of freedom. Now the bootstrap says something."""),
    ("code", """real = load_cas(620, "ppauto")
rr, rfit, rphi, rdof = odp_residuals(real)
print("degrees of freedom:", rdof, "| dispersion:", round(rphi, 1))
plt.figure(figsize=(5, 3.2)); plt.scatter(rfit[~np.isnan(rr)], rr[~np.isnan(rr)]); plt.axhline(0, color="grey")
plt.xlabel("fitted incremental"); plt.ylabel("Pearson residual"); plt.show()"""),
    ("code", """ours = bootstrap_odp(real, n_sims=1000, seed=42)
ours_param = bootstrap_odp(real, n_sims=1000, seed=42, process=False)
cl_reserve = chain_ladder(real).reserve.sum()
plt.figure(figsize=(6, 3.2)); plt.hist(ours, bins=40, color="#4a7"); plt.axvline(cl_reserve, color="black", label="chain ladder")
plt.xlabel("total reserve (US$ thousands)"); plt.ylabel("simulations"); plt.legend(); plt.show()
print(f"chain ladder {cl_reserve:,.0f} | bootstrap mean {ours.mean():,.0f}, sd {ours.std():,.0f} (parameter error only: sd {ours_param.std():,.0f})")"""),
    ("md", """**The package's bootstrap.** `BootstrapODPSample(n_sims=1000, random_state=42)` returns 1,000
pseudo-triangles; running the chain ladder on all of them gives 1,000 reserves. The package resamples
residuals only (parameter error). Different random streams, so the numbers agree in distribution, not digit by digit."""),
    ("code", """tri = to_triangle(real, "paid")
sims = cl.BootstrapODPSample(n_sims=1000, random_state=42).fit_transform(tri)
pkg_reserves = np.asarray(cl.Chainladder().fit(sims).ibnr_.sum(axis=2).values).ravel()
print(f"package: {len(pkg_reserves)} simulated reserves, mean {pkg_reserves.mean():,.0f}, sd {pkg_reserves.std():,.0f}")
assert len(pkg_reserves) == 1000
assert abs(pkg_reserves.mean() / cl_reserve - 1) < 0.03 and abs(ours.mean() / cl_reserve - 1) < 0.03
assert 0.7 < ours_param.std() / pkg_reserves.std() < 1.4, "same method, so a similar spread"
assert ours.std() > ours_param.std()"""),
    ("md", """### Reading the distribution: percentiles

A **percentile** is the value below which that share of simulations fall. The 99.5th matters for
solvency (a 1-in-200 outcome); the 75th is what a board might ask for as a prudent figure.
Compare with Mack, using a normal approximation (best estimate and Mack s.e.)."""),
    ("code", """from statistics import NormalDist
mack_total = mack(real)[1]
pcts = [50, 75, 99.5]
table = pd.DataFrame({
    "our bootstrap (with process)": np.percentile(ours, pcts),
    "package bootstrap": np.percentile(pkg_reserves, pcts),
    "Mack, normal approx.": [cl_reserve + NormalDist().inv_cdf(p / 100) * mack_total for p in pcts],
}, index=[f"{p}th" for p in pcts]).round(0)
table"""),
    ("md", """The mean is not "safe": a normal curve puts the 75th percentile about two thirds of a standard
deviation above the median and the 99.5th about two and a half; compare the table. Too few simulations make the tail jumpy; 1,000 is for learning, real
work uses more.

## 3. Your turn

**Exercise 1.** Tiny Triangle: the dispersion parameter φ (use `odp_residuals(paid)`)."""),
    ("exercise", """phi_tiny = None
check("Tiny dispersion", phi_tiny, float(np.nansum(r ** 2) / 3), 1e-9)""",
     """phi_tiny = odp_residuals(paid)[2]
check("Tiny dispersion", phi_tiny, float(np.nansum(r ** 2) / 3), 1e-9)"""),
    ("md", """**Exercise 2.** Company 620: the 95th percentile of **our** bootstrap reserves (`ours`), using `np.percentile`."""),
    ("exercise", """p95 = None
check("95th percentile", p95, float(np.sort(ours)[int(np.ceil(0.95 * 1000)) - 1]), 0.005 * cl_reserve)""",
     """p95 = np.percentile(ours, 95)
check("95th percentile", p95, float(np.sort(ours)[int(np.ceil(0.95 * 1000)) - 1]), 0.005 * cl_reserve)"""),
    ("md", """**Exercise 3.** The share of the package's 1,000 simulations whose reserve is **above the chain-ladder
reserve** (a number between 0 and 1)."""),
    ("exercise", """share_above = None
check("Share above chain ladder", share_above, float((pkg_reserves > cl_reserve).mean()), 0.0001)""",
     """share_above = (pkg_reserves > cl_reserve).mean()
check("Share above chain ladder", share_above, float((pkg_reserves > cl_reserve).mean()), 0.0001)"""),
]
