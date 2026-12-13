"""money_flows.py: cash flows by calendar year, discounting and duration (episode 12), actual
versus expected (episode 13) and inflation (episode 9).

Cash flows come from the ladder projection: each future cell minus the one before it falls in
calendar year = accident year + age in years - 1 (ages 12 to 24 months are the next year).
"""
from rounding import D, factor, money, shown
from tiny_data import AGES, YEARS


def cash_flows(projected, tri):
    flows = {}
    by_year = {}
    for y in YEARS:
        row = projected[y]
        for j in range(len(tri[y]), len(AGES)):
            cy = y + AGES[j] // 12 - 1  # paid between ages 12(j-1) and 12j months
            amount = row[j] - row[j - 1]
            flows[cy] = flows.get(cy, D(0)) + amount
            by_year.setdefault(cy, {})[y] = amount
    years = sorted(flows)
    return {"years": years, "flows": flows, "by_accident_year": by_year, "total": sum(flows.values())}


def present_value(cf, rate, valuation_year, mid_year=False):
    """PV = sum of cash flow / (1 + r)^t, each term shown to 2 dp; t from the valuation date."""
    terms = []
    for cy in cf["years"]:
        t = D(cy - valuation_year) - (D("0.5") if mid_year else 0)
        discount = (1 + rate) ** t if t == t.to_integral_value() else ((1 + rate).ln() * t).exp()
        terms.append({"year": cy, "t": t, "flow": cf["flows"][cy], "factor": shown(discount, 6),
                      "pv": money(cf["flows"][cy] / discount)})
    pv = sum(term["pv"] for term in terms)
    return {"rate": rate, "terms": terms, "pv": pv, "discount": cf["total"] - pv}


def duration(pv_result):
    """Weighted average time to payment, weights = the present values shown."""
    weighted = sum(term["t"] * term["pv"] for term in pv_result["terms"])
    return {"weighted": weighted, "pv": pv_result["pv"], "duration": shown(weighted / pv_result["pv"], 2)}


def actual_vs_expected(cf, actual, first_year):
    expected = cf["flows"][first_year]
    diff = actual - expected
    return {"year": first_year, "expected": expected, "actual": actual, "difference": diff,
            "percent": shown(diff / expected * 100, 1), "by_accident_year": cf["by_accident_year"][first_year]}


def inflate(amount, rate, years):
    return {"amount": D(amount), "rate": rate, "years": years, "index": factor((1 + rate) ** years),
            "result": money(D(amount) * (1 + rate) ** years)}
