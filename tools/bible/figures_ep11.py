"""figures_ep11.py: episode 11's own figures (The Thousand Futures: simulation, the
over-dispersed Poisson (ODP) model and the bootstrap). Standard library only.

Two parts, on purpose:

1. The Tiny Triangle shows the mechanics only (SYLLABUS episode 11). The ODP fitted
   incrementals come from the chain ladder, backing out from the latest diagonal with the
   shown factors (fitted cumulative = later fitted cumulative / factor, 2 dp), so the future
   fitted cells add up to the chain-ladder reserve 159.90 exactly. Pearson residuals
   r = (actual - expected) / sqrt(expected) and the dispersion phi = sum r^2 / (n - p) follow
   the rounding rule (sqrt and residuals to 4 dp). The Tiny Triangle has 10 cells and 7
   parameters (3 degrees of freedom) and its two corner residuals are always zero, so no
   bootstrap figure is taken from it; one pseudo-triangle is built by hand to show the steps.

2. A real ODP bootstrap on a real motor triangle: CAS Loss Reserving Database, private
   passenger auto, company GRCODE 620, cumulative paid, as known at the end of 1997 (accident
   year + development lag - 1 <= 1997), US$ thousands, read from notebooks/data/ppauto_pos.csv.
   Full precision (floats), like Mack: the simulation cannot be redone by hand. Fixed seed
   random.Random(2026); N_SIMS simulations. Steps per simulation: resample the stretched
   Pearson residuals (r x sqrt(n / (n - p)), corners left out of the pool) with replacement,
   rebuild a pseudo-triangle E + r* x sqrt(E), refit the chain ladder, project its future
   incrementals, and add process variance (each future cell drawn from a gamma distribution
   with mean m and variance phi x m). Also: the Mack standard error for the same triangle,
   and a dice simulation that introduces simulation from scratch.

Run python3 tools/bible/make_figures.py; the result appears as bibleFigures.ep11.
"""
import csv
import math
import os
import random

from rounding import D, factor, money, shown, to_json
import development as dev
import tiny_data as td

SEED = 2026
N_SIMS = 10000
CHECKPOINTS = [10, 100, 1000, 10000]
PERCENTILES = [5, 10, 25, 50, 75, 90, 95, 99, 99.5]
FLICKER = 12            # pseudo-triangles shown one by one in the showpiece
BIN_WIDTH = 1000        # histogram bin width, US$ thousands
GRCODE = "620"
AS_AT = 1997
DATA = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "notebooks", "data", "ppauto_pos.csv"))


# ---------------------------------------------------------------- part 0: dice
def dice(n=1000, seed=SEED):
    """Throw two dice n times: the counts of each total after 10, 100 and n throws."""
    rng = random.Random(seed)
    throws = [rng.randint(1, 6) + rng.randint(1, 6) for _ in range(n)]
    stages = []
    for k in [10, 100, n]:
        counts = {t: 0 for t in range(2, 13)}
        for t in throws[:k]:
            counts[t] += 1
        stages.append({"throws": k, "counts": [counts[t] for t in range(2, 13)]})
    first = throws[:10]
    full = stages[-1]["counts"]
    at_most = []
    run = 0
    for c in full:
        run += c
        at_most.append(run)
    p75 = next(t for t, c in zip(range(2, 13), at_most) if c >= 0.75 * n)
    return {"n": n, "first": first, "stages": stages, "at_most": at_most, "p75": p75,
            "share_at_most_p75": shown(D(at_most[p75 - 2]) / n * 100, 1),
            "share_at_most_below": shown(D(at_most[p75 - 3]) / n * 100, 1)}


# ------------------------------------------------------- part 1: Tiny Triangle
def tiny_odp():
    """ODP fitted values, Pearson residuals and dispersion on the Tiny Triangle."""
    paid = td.triangle(td.PAID)
    cl = dev.chain_ladder(paid)
    f = [x["f"] for x in cl["factors"]]
    inc = dev.incrementals(paid)
    fitted_cum, fitted_inc, sqrt_e, resid = {}, {}, {}, {}
    for y in td.YEARS:
        row = paid[y]
        cum = [None] * len(row)
        cum[-1] = row[-1]
        for j in range(len(row) - 2, -1, -1):
            cum[j] = money(cum[j + 1] / f[j])
        fitted_cum[y] = cum
        fi = [cum[0]] + [cum[j] - cum[j - 1] for j in range(1, len(cum))]
        fitted_inc[y] = fi
        sqrt_e[y] = [factor(e.sqrt()) for e in fi]
        resid[y] = [factor((a - e) / s) for a, e, s in zip(inc[y], fi, sqrt_e[y])]
    n = sum(len(paid[y]) for y in td.YEARS)
    p = 2 * len(td.YEARS) - 1
    squares = {y: [factor(r * r) for r in resid[y]] for y in td.YEARS}
    sum_sq = sum(sum(v) for v in squares.values())
    phi = factor(sum_sq / (n - p))
    projected = dev.ladder(paid, cl["factors"])
    future = {y: [projected[y][j] - projected[y][j - 1] for j in range(len(paid[y]), len(td.AGES))] for y in td.YEARS}
    future_total = sum(sum(v) for v in future.values())
    # The GLM form on AY2021: expected = row effect x column effect (ultimate x share paid in the period).
    ult = cl["rows"][0]["ultimate"]
    dev_share = [factor(1 / cl["cdf"][a]) for a in td.AGES]
    shares = [dev_share[0]] + [dev_share[j] - dev_share[j - 1] for j in range(1, len(td.AGES))]
    glm_row = [money(ult * s) for s in shares]
    ln_row = shown(D(math.log(float(ult)).__repr__()), 4)
    ln_col = shown(D(math.log(float(shares[0])).__repr__()), 4)
    log_sum = ln_row + ln_col
    glm = {"year": 2021, "row_effect": ult, "shares": shares, "fitted": glm_row,
           "ln_row": ln_row, "ln_col": ln_col, "log_sum": log_sum,
           "exp_log_sum": money(D(math.exp(float(log_sum)).__repr__()))}
    corners = [[td.YEARS[0], len(td.AGES) - 1], [td.YEARS[-1], 0]]
    adj = factor(D(n) / D(n - p)).sqrt()
    return {"incremental": inc, "fitted_cumulative": fitted_cum, "fitted": fitted_inc, "sqrt_expected": sqrt_e,
            "residuals": resid, "squares": squares, "sum_squares": sum_sq, "cells": n, "parameters": p,
            "dof": n - p, "phi": phi, "future": future, "future_total": future_total,
            "cl_reserve": cl["total_reserve"], "factors": f, "glm": glm, "corners": corners,
            "stretch": factor(adj), "stretch_ratio": factor(D(n) / D(n - p))}


def tiny_pseudo(odp, seed=SEED):
    """One pseudo-triangle by hand: a stretched residual drawn for every cell (corners left out of
    the pool), pseudo incremental = E + r* x sqrt(E) (2 dp), cumulate, refit the chain ladder."""
    rng = random.Random(seed)
    pool = []
    for y in td.YEARS:
        for j, r in enumerate(odp["residuals"][y]):
            if [y, j] not in odp["corners"]:
                pool.append({"year": y, "age": td.AGES[j], "r": r, "stretched": factor(r * odp["stretch"])})
    draws, pseudo_inc, pseudo_cum = {}, {}, {}
    for y in td.YEARS:
        draws[y], pseudo_inc[y] = [], []
        for j, e in enumerate(odp["fitted"][y]):
            pick = pool[rng.randrange(len(pool))]
            draws[y].append(pick["stretched"])
            pseudo_inc[y].append(money(e + pick["stretched"] * odp["sqrt_expected"][y][j]))
        run, cum = D(0), []
        for v in pseudo_inc[y]:
            run += v
            cum.append(run)
        pseudo_cum[y] = cum
    cl = dev.chain_ladder(pseudo_cum)
    return {"pool": pool, "draws": draws, "incremental": pseudo_inc, "cumulative": pseudo_cum,
            "factors": [x["f"] for x in cl["factors"]], "reserves": [r["reserve"] for r in cl["rows"]],
            "reserve": cl["total_reserve"]}


# --------------------------------------------------- part 2: the real triangle
def real_triangle(path=DATA, grcode=GRCODE, as_at=AS_AT):
    """Cumulative paid by accident year as known at the end of as_at: {year: [lag 1, lag 2, ...]}."""
    rows = {}
    with open(path, newline="") as handle:
        for rec in csv.DictReader(handle):
            if rec["GRCODE"] != grcode:
                continue
            ay, lag = int(rec["AccidentYear"]), int(rec["DevelopmentLag"])
            if ay + lag - 1 <= as_at:
                rows.setdefault(ay, {})[lag] = float(rec["CumPaidLoss_B"])
    return {ay: [lags[k] for k in sorted(lags)] for ay, lags in sorted(rows.items())}


def cl_factors(tri):
    """Volume-weighted factors at full precision."""
    years = sorted(tri)
    n = len(years)
    out = []
    for j in range(n - 1):
        ys = [y for y in years if len(tri[y]) > j + 1]
        out.append(sum(tri[y][j + 1] for y in ys) / sum(tri[y][j] for y in ys))
    return out


def future_means(tri, f):
    """Projected future incrementals (chain ladder from each latest value), by year."""
    n = len(f) + 1
    out = {}
    for y, row in tri.items():
        cum, cells = row[-1], []
        for j in range(len(row) - 1, n - 1):
            nxt = cum * f[j]
            cells.append(nxt - cum)
            cum = nxt
        out[y] = cells
    return out


def odp_fit(tri):
    """Fitted incrementals (back out from the latest diagonal), Pearson residuals, phi."""
    f = cl_factors(tri)
    fitted, resid = {}, {}
    for y, row in tri.items():
        cum = [0.0] * len(row)
        cum[-1] = row[-1]
        for j in range(len(row) - 2, -1, -1):
            cum[j] = cum[j + 1] / f[j]
        fitted[y] = [cum[0]] + [cum[j] - cum[j - 1] for j in range(1, len(cum))]
        inc = [row[0]] + [row[j] - row[j - 1] for j in range(1, len(row))]
        resid[y] = [(a - e) / math.sqrt(e) for a, e in zip(inc, fitted[y])]
    years = sorted(tri)
    n = sum(len(tri[y]) for y in years)
    p = 2 * len(years) - 1
    phi = sum(r * r for y in years for r in resid[y]) / (n - p)
    reserve = sum(sum(v) for v in future_means(tri, f).values())
    return {"factors": f, "fitted": fitted, "residuals": resid, "n": n, "p": p, "phi": phi, "reserve": reserve}


def mack_se(tri):
    """Mack's standard error of the total reserve, full precision (as episode 10's mack.py)."""
    years = sorted(tri)
    n = len(years)
    f = cl_factors(tri)
    s2 = []
    for j in range(n - 1):
        ys = [y for y in years if len(tri[y]) > j + 1]
        if len(ys) > 1:
            s2.append(sum(tri[y][j] * (tri[y][j + 1] / tri[y][j] - f[j]) ** 2 for y in ys) / (len(ys) - 1))
        else:
            s2.append(min(s2[-1] ** 2 / s2[-2], s2[-2], s2[-1]))
    col = [sum(tri[y][j] for y in years if len(tri[y]) > j + 1) for j in range(n - 1)]
    full, ult, mse, coef = {}, {}, {}, {}
    for y in years:
        row = list(tri[y])
        for j in range(len(row) - 1, n - 1):
            row.append(row[-1] * f[j])
        full[y], ult[y] = row, row[-1]
        age = len(tri[y]) - 1
        proc = par = c = 0.0
        for k in range(age, n - 1):
            w = s2[k] / f[k] ** 2
            proc += w / row[k]
            par += w / col[k]
            c += 2 * w / col[k]
        mse[y], coef[y] = ult[y] ** 2 * (proc + par), c
    total = sum(mse.values())
    for i, y in enumerate(years):
        total += ult[y] * sum(ult[z] for z in years[i + 1:]) * coef[y]
    return math.sqrt(total)


def _draw(rng, m, phi):
    """Process variance: a gamma draw with mean m and variance phi x m (sign kept for m < 0)."""
    if m == 0:
        return 0.0
    sign = 1.0 if m > 0 else -1.0
    return sign * rng.gammavariate(abs(m) / phi, phi)


def bootstrap(tri, n_sims=N_SIMS, seed=SEED, keep=FLICKER):
    """The ODP bootstrap: a list of simulated total reserves, and the first `keep` resampled grids."""
    fit = odp_fit(tri)
    years = sorted(tri)
    last, first = years[0], years[-1]
    corners = {(last, len(tri[last]) - 1), (first, 0)}
    stretch = math.sqrt(fit["n"] / (fit["n"] - fit["p"]))
    pool = [fit["residuals"][y][j] * stretch for y in years for j in range(len(tri[y])) if (y, j) not in corners]
    rng = random.Random(seed)
    totals, grids = [], []
    for s in range(n_sims):
        pseudo, grid = {}, {}
        for y in years:
            run, cum, rs = 0.0, [], []
            for e in fit["fitted"][y]:
                r = pool[rng.randrange(len(pool))]
                rs.append(r)
                run += e + r * math.sqrt(e)
                cum.append(run)
            pseudo[y], grid[y] = cum, rs
        means = future_means(pseudo, cl_factors(pseudo))
        total = sum(_draw(rng, m, fit["phi"]) for y in years for m in means[y])
        totals.append(total)
        if s < keep:
            grids.append({"residuals": {y: [round(r, 2) for r in grid[y]] for y in years},
                          "mean_reserve": round(sum(sum(v) for v in means.values())), "reserve": round(total)})
    return {"fit": fit, "pool": pool, "stretch": stretch, "totals": totals, "grids": grids}


def percentile(sorted_values, pct):
    """The value below which pct% of the simulations fall: nearest rank, ceil(pct/100 x N)-th smallest."""
    k = max(1, math.ceil(pct / 100 * len(sorted_values) - 1e-9))
    return sorted_values[k - 1]


def summary(totals):
    """Mean, standard deviation (n - 1), percentiles; whole US$ thousands."""
    n = len(totals)
    mean = sum(totals) / n
    sd = math.sqrt(sum((t - mean) ** 2 for t in totals) / (n - 1))
    s = sorted(totals)
    return {"n": n, "mean": round(mean), "sd": round(sd), "cv": round(sd / mean * 100, 1),
            "min": round(s[0]), "max": round(s[-1]),
            "percentiles": [{"p": p, "value": round(percentile(s, p))} for p in PERCENTILES],
            "p0_5": round(percentile(s, 0.5))}


def histogram(totals, lo, hi, width=BIN_WIDTH):
    edges = list(range(lo, hi + width, width))
    counts = [0] * (len(edges) - 1)
    for t in totals:
        k = min(len(counts) - 1, max(0, int((t - lo) // width)))
        counts[k] += 1
    return {"lo": lo, "width": width, "counts": counts}


def real_figures():
    tri = real_triangle()
    boot = bootstrap(tri)
    fit, totals = boot["fit"], boot["totals"]
    lo = int(min(totals) // BIN_WIDTH) * BIN_WIDTH
    hi = int(max(totals) // BIN_WIDTH + 1) * BIN_WIDTH
    years = sorted(tri)
    stages = [{"sims": k, "summary": summary(totals[:k]), "histogram": histogram(totals[:k], lo, hi)} for k in CHECKPOINTS]
    full = stages[-1]["summary"]
    # Too few simulations: five runs of 100 with five different seeds.
    small = []
    for seed in range(SEED, SEED + 5):
        s = summary(bootstrap(tri, n_sims=100, seed=seed, keep=0)["totals"])
        small.append({"seed": seed, "mean": s["mean"], "p995": next(x["value"] for x in s["percentiles"] if x["p"] == 99.5),
                      "max": s["max"]})
    mack = mack_se(tri)
    negatives = sum(1 for y in years for j in range(len(tri[y])) if (tri[y][j] - (tri[y][j - 1] if j else 0.0)) < 0)
    latest = {y: tri[y][-1] for y in years}
    return {
        "source": "CAS Loss Reserving Database, private passenger auto, company 620, paid, as at end-1997",
        "units": "US$ thousands", "grcode": int(GRCODE), "as_at": AS_AT, "years": years,
        "lags": list(range(1, len(years) + 1)),
        "triangle": {y: [round(v) for v in tri[y]] for y in years},
        "latest": {y: round(v) for y, v in latest.items()}, "latest_total": round(sum(latest.values())),
        "factors": [round(x, 4) for x in fit["factors"]],
        "cl_reserve": round(fit["reserve"], 1), "cells": fit["n"], "parameters": fit["p"],
        "dof": fit["n"] - fit["p"], "phi": round(fit["phi"], 1), "stretch": round(boot["stretch"], 4),
        "pool_size": len(boot["pool"]), "negative_cells": negatives,
        "residual_range": [round(min(boot["pool"]), 2), round(max(boot["pool"]), 2)],
        "seed": SEED, "sims": N_SIMS, "stages": stages, "summary": full,
        "flicker": boot["grids"], "first_totals": [round(t) for t in totals[:40]],
        "small_runs": small,
        "mack_se": round(mack), "mack_cv": round(mack / fit["reserve"] * 100, 1),
        # Cross-check only (not used to compute anything): chainladder 0.10.1 on the same triangle,
        # BootstrapODPSample(n_sims=1000, random_state=42) then Chainladder().ibnr_; and
        # MackChainladder with its default log-linear extrapolation of the last sigma.
        "chainladder_check": {"n_sims": 1000, "random_state": 42, "mean": 70972, "sd": 4318,
                              "p50": 70861, "p75": 73853, "p995": 81983, "version": "0.10.1",
                              "mack_loglinear": 4155},
    }


def negative_example():
    """A small row whose running total falls (a refund or recovery): one incremental below zero,
    so the model's square root of the expected value (and exp, which is never negative) cannot fit it."""
    cumulative = [100, 150, 145, 150]
    inc = [cumulative[0]] + [cumulative[j] - cumulative[j - 1] for j in range(1, len(cumulative))]
    return {"cumulative": cumulative, "incremental": inc, "negative_cells": [j for j, v in enumerate(inc) if v < 0]}


def extra():
    odp = tiny_odp()
    return to_json({
        "dice": dice(),
        "tiny": odp,
        "tiny_pseudo": tiny_pseudo(odp),
        "real": real_figures(),
        "negative": negative_example(),
    })


if __name__ == "__main__":
    import json
    import time
    t0 = time.time()
    out = extra()
    print("seconds", round(time.time() - t0, 1))
    r = out["real"]
    print(json.dumps({k: v for k, v in r.items() if k not in ("stages", "flicker", "triangle")}, indent=1))
    print(json.dumps(out["tiny"], indent=0)[:2500])
    print(json.dumps(out["tiny_pseudo"], indent=0)[:1500])
    print(out["dice"])
    for s in r["stages"]:
        print(s["sims"], s["summary"])
