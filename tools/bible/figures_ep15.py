"""figures_ep15.py: the capstone's figures, a full reserve review of a real motor book.

CAS Loss Reserving Database, private passenger auto (liability/medical), company GRCODE 620,
US dollars thousands (notebooks/data/ppauto_pos.csv; source in notebooks/data/README.md).
Valued at 31 December 1997 (upper triangle only), then compared with the held-back outcome
(development lag 10, known from later statements). Rounding rule: factors and ratios 4 dp,
amounts 0 dp (whole US$ thousands), each step from the shown figures; Mack at full precision.
The cash flows climb the ladder (each cell rounded), so they add up to a reserve a few
thousand dollars away from latest x CDF; scenes show one route each and say which.
Mack uses Mack's own rule for the last sigma^2 (chainladder: sigma_interpolation="mack",
4,152.5); the package's default log-linear extrapolation gives 4,154.8.
Exposed as bibleFigures.ep15. Standard library only.
"""
import csv
import os

from rounding import D, factor, shown, to_json

HERE = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(HERE, "..", "..", "notebooks", "data", "ppauto_pos.csv")
CODE = "620"
VALUATION = 1997
YEARS = list(range(1988, 1998))
LAGS = list(range(1, 11))


def amount(v):
    return shown(v, 0)


def load():
    rows = [r for r in csv.DictReader(open(DATA, newline="")) if r["GRCODE"] == CODE]
    full = {k: {y: {} for y in YEARS} for k in ("paid", "incurred")}
    premium, name = {}, rows[0]["GRNAME"]
    for r in rows:
        y, lag = int(r["AccidentYear"]), int(r["DevelopmentLag"])
        full["paid"][y][lag] = D(r["CumPaidLoss_B"])
        full["incurred"][y][lag] = D(r["IncurLoss_B"])
        premium[y] = D(r["EarnedPremNet_B"])
    known = {k: {y: [full[k][y][l] for l in LAGS if y + l - 1 <= VALUATION] for y in YEARS} for k in full}
    return name, full, known, premium


def factors(tri):
    out = []
    for j in range(len(LAGS) - 1):
        ys = [y for y in YEARS if len(tri[y]) > j + 1]
        num, den = sum(tri[y][j + 1] for y in ys), sum(tri[y][j] for y in ys)
        out.append(factor(num / den))
    return out


def cdfs(f):
    c = [D(1)] * len(LAGS)
    for j in range(len(f) - 1, -1, -1):
        c[j] = factor(f[j] * c[j + 1])
    return c


def chain_ladder(tri):
    f = factors(tri)
    c = cdfs(f)
    rows = []
    for y in YEARS:
        latest, age = tri[y][-1], len(tri[y]) - 1
        ult = amount(latest * c[age])
        rows.append({"year": y, "latest": latest, "cdf": c[age], "ultimate": ult, "reserve": ult - latest})
    return {"factors": f, "cdf": c, "rows": rows, "total": sum(r["reserve"] for r in rows)}


def bf(paid_cl, premium, elr):
    rows = []
    for r in paid_cl["rows"]:
        unpaid = 1 - factor(1 / r["cdf"])
        expected = amount(elr * premium[r["year"]])
        res = amount(unpaid * expected)
        rows.append({"year": r["year"], "unpaid": unpaid, "expected": expected, "reserve": res, "ultimate": r["latest"] + res})
    return {"elr": elr, "rows": rows, "total": sum(r["reserve"] for r in rows)}


def full_factors(tri):
    out = []
    for j in range(len(LAGS) - 1):
        ys = [y for y in YEARS if len(tri[y]) > j + 1]
        out.append(sum(tri[y][j + 1] for y in ys) / sum(tri[y][j] for y in ys))
    return out


def mack_total(tri, f):
    """Mack's total standard error at full precision (as tools/bible/mack.py, generalised)."""
    n = len(LAGS)
    s2 = []
    for j in range(n - 1):
        ys = [y for y in YEARS if len(tri[y]) > j + 1]
        if len(ys) > 1:
            s2.append(sum((tri[y][j + 1] - f[j] * tri[y][j]) ** 2 / tri[y][j] for y in ys) / (len(ys) - 1))
        else:
            s2.append(min(s2[-1] ** 2 / s2[-2], s2[-2], s2[-1]))
    colsum = [sum(tri[y][j] for y in YEARS if len(tri[y]) > j + 1) for j in range(n - 1)]
    proj, ult, coef, total = {}, {}, {}, D(0)
    for y in YEARS:
        row = list(tri[y])
        while len(row) < n:
            row.append(row[-1] * f[len(row) - 1])
        proj[y], ult[y] = row, row[-1]
    for y in YEARS:
        age = len(tri[y]) - 1
        s = sum(s2[k] / f[k] ** 2 * (1 / proj[y][k] + 1 / colsum[k]) for k in range(age, n - 1))
        coef[y] = sum(2 * s2[k] / f[k] ** 2 / colsum[k] for k in range(age, n - 1))
        total += ult[y] ** 2 * s
    for i, y in enumerate(YEARS):
        total += ult[y] * sum(ult[z] for z in YEARS[i + 1:]) * coef[y]
    return amount(total.sqrt())


def extra():
    name, full, known, premium = load()
    paid, inc = known["paid"], known["incurred"]
    checks = {
        "positive": all(v > 0 for y in YEARS for v in paid[y]),
        "paid_never_falls": all(paid[y][j] >= paid[y][j - 1] for y in YEARS for j in range(1, len(paid[y]))),
        "paid_below_incurred": all(paid[y][-1] <= inc[y][-1] for y in YEARS),
    }
    cl_paid, cl_inc = chain_ladder(paid), chain_ladder(inc)
    mature = [r for r in cl_paid["rows"] if r["year"] <= 1992]
    prior = factor(sum(r["ultimate"] for r in mature) / sum(premium[r["year"]] for r in mature))
    bf_res = bf(cl_paid, premium, prior)
    used = {r["year"]: amount(premium[r["year"]] / r["cdf"]) for r in cl_paid["rows"]}
    cc_elr = factor(sum(paid[y][-1] for y in YEARS) / sum(used.values()))
    cc = bf(cl_paid, premium, cc_elr)
    chosen = [r if r["year"] <= 1994 else b for r, b in zip(cl_paid["rows"], bf_res["rows"])]
    chosen_total = sum(x["reserve"] for x in chosen)
    actual_ult = {y: full["paid"][y][10] for y in YEARS}
    actual_future = sum(actual_ult[y] - paid[y][-1] for y in YEARS)
    flows = {}
    for y in YEARS:
        row = list(paid[y])
        for j in range(len(row), len(LAGS)):
            nxt = amount(row[-1] * cl_paid["factors"][j - 1])
            flows[y + j] = flows.get(y + j, D(0)) + nxt - row[-1]
            row.append(nxt)
    pv = sum(amount(v / D("1.03") ** (cy - VALUATION)) for cy, v in flows.items())
    return to_json({
        "company": name, "code": CODE, "line": "private passenger auto liability/medical", "units": "US$ thousands",
        "valuation": VALUATION, "years": YEARS, "paid": paid, "incurred": inc, "premium": premium, "checks": checks,
        "paid_cl": cl_paid, "incurred_cl": cl_inc,
        "paid_to_incurred": {y: factor(paid[y][-1] / inc[y][-1]) for y in YEARS},
        "case_total": sum(inc[y][-1] - paid[y][-1] for y in YEARS),
        "incurred_based_total": sum(inc[y][-1] - paid[y][-1] for y in YEARS) + cl_inc["total"],
        "prior_elr": prior, "bf": bf_res, "cape_cod": {"used": used, "elr": cc_elr, "total": cc["total"]},
        "chosen": {"rule": "chain ladder to 1994, BF from 1995", "total": chosen_total},
        "mack_total_se": mack_total(paid, full_factors(paid)),
        "cash_flows": {cy: flows[cy] for cy in sorted(flows)}, "cash_flow_total": sum(flows.values()), "pv_3pct": pv,
        "actual": {"ultimate_lag10": actual_ult, "future_paid": actual_future,
                   "error_cl": actual_future - cl_paid["total"], "error_chosen": actual_future - chosen_total},
    })
