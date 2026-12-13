"""figures_ep12.py: episode 12's own figures (The Balance Sheet: cash flows, discounting,
expenses, margins and the liability in the accounts). Everything is computed from the shown,
rounded numbers (rounding rule), from the Tiny Triangle's projected cash flows in the bible.

- school: 100 at 3% for one and two years (grows to 103.00; worth 97.09 and 94.26 today).
- wrong_year: the cash flows placed one calendar year late (AY + age/12, the trap), and their PV.
- d2: the wrong answers of the "present value of the 2026 payments" decision.
- rate_grid: the present value at flat rates 0% to 6% (the rate slider) and a 4% check.
- curve: an illustrative yield curve (one rate per maturity, not market rates) and its PV.
- ulae: the paid-to-paid ratio from illustrative ULAE payments, the ULAE reserve by calendar
  year and its present value; the classic half-for-case-reserves variant.
- coc: the cost-of-capital idea on illustrative capital (25% of what is still to pay), at 6%
  and at 4.75%, and the confidence level it corresponds to under a normal curve.
- ra: a risk adjustment at a 75% confidence level from the Mack standard error (normal curve).
- lic: the liability for incurred claims assembled for the accounts, and its reconciliation
  from the undiscounted claims.
Run python3 tools/bible/make_figures.py; the result appears as bibleFigures.ep12.
"""
import math

from rounding import D, factor, money, shown, to_json
import development as dev
import mack
import money_flows as mf
import tiny_data as td

VALUATION_YEAR = 2024
RATE_STOPS = [0, 1, 2, 3, 4, 5, 6]                       # slider stops, percent
CURVE = {1: D("0.025"), 2: D("0.03"), 3: D("0.0325")}    # illustrative yield curve by maturity (years)
ULAE_PAID = {2022: D("8.75"), 2023: D("10.40"), 2024: D("12.90")}   # illustrative ULAE paid
CAPITAL_SHARE = D("0.25")                                # illustrative capital: 25% of what is unpaid
COC_RATES = [D("0.06"), D("0.0475")]                     # Solvency II: 6% now, 4.75% from 30 Jan 2027
RA_LEVEL = D("0.75")                                     # the confidence level of the example
Z_75 = D("0.6745")                                       # standard normal 75th percentile, 4 dp


def _normal_cdf(x):
    return 0.5 * (1 + math.erf(x / math.sqrt(2)))


def _base():
    paid = td.triangle(td.PAID)
    cl = dev.chain_ladder(paid)
    projected = dev.ladder(paid, cl["factors"])
    cf = mf.cash_flows(projected, paid)
    pv = mf.present_value(cf, td.DISCOUNT_RATE, VALUATION_YEAR)
    ult = {r["year"]: r["ultimate"] for r in cl["rows"]}
    mk = mack.standard_errors(paid, cl["factors"], projected, ult)
    return paid, cf, pv, mk


def _shifted(cf, years):
    """The same flows placed `years` calendar years later."""
    ys = [y + years for y in cf["years"]]
    return {"years": ys, "flows": {y + years: cf["flows"][y] for y in cf["years"]}, "total": cf["total"]}


def calendar_paid(paid):
    """Claims paid in each calendar year: the sum of a diagonal of incrementals."""
    inc = dev.incrementals(paid)
    out = {}
    for y, row in inc.items():
        for j, v in enumerate(row):
            cy = y + j
            out[cy] = out.get(cy, D(0)) + v
    return out


def ulae(paid, cf, pv):
    by_cy = calendar_paid(paid)
    rows = [{"year": y, "ulae": u, "claims": by_cy[y], "ratio": factor(u / by_cy[y])} for y, u in ULAE_PAID.items()]
    total_u = sum(ULAE_PAID.values())
    total_c = sum(by_cy[y] for y in ULAE_PAID)
    ratio = factor(total_u / total_c)
    flows = []
    for term in pv["terms"]:
        amount = money(ratio * term["flow"])
        flows.append({"year": term["year"], "t": term["t"], "claims": term["flow"], "ulae": amount,
                      "factor": term["factor"], "pv": money(amount / ((1 + td.DISCOUNT_RATE) ** term["t"]))})
    reserve = sum(f["ulae"] for f in flows)
    case = sum(td.INCURRED[y][-1] - td.PAID[y][-1] for y in td.YEARS)
    rest = cf["total"] - case
    return {"rows": rows, "total_ulae": total_u, "total_claims": total_c, "ratio": ratio,
            "ratio_pct": shown(ratio * 100, 1), "flows": flows, "reserve": reserve,
            "direct": money(ratio * cf["total"]), "pv": sum(f["pv"] for f in flows),
            "classic": {"case": D(case), "rest": rest, "base": money(D("0.5") * case + rest),
                        "reserve": money(ratio * (D("0.5") * case + rest))}}


def coc(cf, pv, mk):
    outstanding, rows, left = [], [], cf["total"]
    for y in cf["years"]:
        outstanding.append((y, left))
        left -= cf["flows"][y]
    out = []
    for rate in COC_RATES:
        rows = []
        for (y, owed), term in zip(outstanding, pv["terms"]):
            capital = money(CAPITAL_SHARE * owed)
            cost = money(rate * capital)
            rows.append({"year": y, "owed": owed, "capital": capital, "cost": cost, "factor": term["factor"],
                         "pv": money(cost / ((1 + td.DISCOUNT_RATE) ** term["t"]))})
        margin = sum(r["pv"] for r in rows)
        z = factor(margin / D(str(mk["total_se"])))
        out.append({"rate": rate, "rate_pct": shown(rate * 100, 2), "rows": rows, "margin": margin,
                    "z": z, "level_pct": shown(D(str(_normal_cdf(float(z)))) * 100, 1)})
    return {"capital_share": CAPITAL_SHARE, "now": out[0], "from_2027": out[1]}


def extra():
    paid, cf, pv, mk = _base()
    se = mk["total_se"]

    school = {"amount": D(100), "rate": td.DISCOUNT_RATE, "grows": money(100 * (1 + td.DISCOUNT_RATE)),
              "f1": shown((1 + td.DISCOUNT_RATE), 6), "f2": shown((1 + td.DISCOUNT_RATE) ** 2, 6),
              "pv1": money(100 / (1 + td.DISCOUNT_RATE)), "pv2": money(100 / (1 + td.DISCOUNT_RATE) ** 2)}

    wrong = mf.present_value(_shifted(cf, 1), td.DISCOUNT_RATE, VALUATION_YEAR)

    t26 = pv["terms"][1]
    d2 = {"flow": t26["flow"], "t": t26["t"], "factor": t26["factor"], "right": t26["pv"],
          "one_year": money(t26["flow"] / (1 + td.DISCOUNT_RATE)),
          "times": money(t26["flow"] * t26["factor"]),
          "simple": money(t26["flow"] / (1 + 2 * td.DISCOUNT_RATE)), "simple_factor": 1 + 2 * td.DISCOUNT_RATE}

    grid = []
    for pct in RATE_STOPS:
        r = mf.present_value(cf, D(pct) / 100, VALUATION_YEAR)
        grid.append({"pct": pct, "pv": r["pv"], "discount": r["discount"], "terms": [t["pv"] for t in r["terms"]]})
    at4 = next(g for g in grid if g["pct"] == 4)

    cterms = []
    for term in pv["terms"]:
        rate = CURVE[int(term["t"])]
        f = shown((1 + rate) ** term["t"], 6)
        cterms.append({"year": term["year"], "t": term["t"], "rate": rate, "rate_pct": shown(rate * 100, 2),
                       "flow": term["flow"], "factor": f, "pv": money(term["flow"] / ((1 + rate) ** term["t"]))})
    curve = {"terms": cterms, "pv": sum(t["pv"] for t in cterms)}

    ul = ulae(paid, cf, pv)
    cc = coc(cf, pv, mk)
    ra = {"level_pct": shown(RA_LEVEL * 100, 0), "z": Z_75, "se": se, "ra": money(Z_75 * D(str(se)))}

    claims_pv = pv["pv"]
    best = claims_pv + ul["pv"]
    lic = {"claims_undiscounted": cf["total"], "discount": pv["discount"], "claims_pv": claims_pv,
           "ulae_undiscounted": ul["reserve"], "ulae_pv": ul["pv"], "best_estimate": best,
           "ra": ra["ra"], "total": best + ra["ra"], "undiscounted_total": cf["total"] + ul["reserve"],
           "sii_like": best + cc["now"]["margin"]}

    return to_json({
        "school": school,
        "wrong_year": {"flows": wrong["terms"], "pv": wrong["pv"], "gap": pv["pv"] - wrong["pv"]},
        "d2": d2,
        "rate_stops": RATE_STOPS,
        "rate_grid": grid,
        "rate_up": {"from": pv["pv"], "to": at4["pv"], "change": at4["pv"] - pv["pv"],
                    "pct": shown((at4["pv"] - pv["pv"]) / pv["pv"] * 100, 2)},
        "curve": curve,
        "ulae": ul,
        "coc": cc,
        "ra": ra,
        "lic": lic,
    })


if __name__ == "__main__":
    import json
    print(json.dumps(extra(), indent=1))
