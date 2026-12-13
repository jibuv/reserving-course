"""expected.py: methods that use a prior loss ratio (episodes 6-7): expected loss ratio (ELR),
Bornhuetter-Ferguson, Benktander and Cape Cod. Inputs are the chain-ladder result from
development.py, the paid triangle and the premium; outputs are shown (rounded) figures.
"""
from rounding import D, factor, money
from tiny_data import YEARS


def elr_method(paid, premium, elr):
    rows = []
    for y in YEARS:
        ult = money(elr * premium[y])
        rows.append({"year": y, "expected": ult, "ultimate": ult, "reserve": ult - paid[y][-1]})
    return {"elr": elr, "rows": rows, "total_reserve": sum(r["reserve"] for r in rows)}


def credibility(cl):
    """Z = 1 / CDF (share developed), and percentage unpaid = 1 - Z, per year."""
    return {r["year"]: {"z": factor(1 / r["cdf"]), "unpaid": 1 - factor(1 / r["cdf"])} for r in cl["rows"]}


def bornhuetter_ferguson(paid, premium, cl, elr):
    """Reserve = percentage unpaid x (ELR x premium); ultimate = paid to date + reserve."""
    cred = credibility(cl)
    rows = []
    for y in YEARS:
        expected = money(elr * premium[y])
        reserve = money(cred[y]["unpaid"] * expected)
        rows.append({"year": y, "z": cred[y]["z"], "unpaid": cred[y]["unpaid"], "expected": expected,
                     "reserve": reserve, "ultimate": paid[y][-1] + reserve})
    return {"elr": elr, "rows": rows, "total_reserve": sum(r["reserve"] for r in rows)}


def benktander(paid, cl, bf):
    """One more BF step with the BF ultimate as the prior: paid + unpaid x BF ultimate."""
    rows = []
    for b in bf["rows"]:
        y = b["year"]
        reserve = money(b["unpaid"] * b["ultimate"])
        cl_ult = next(r["ultimate"] for r in cl["rows"] if r["year"] == y)
        rows.append({"year": y, "bf_ultimate": b["ultimate"], "reserve": reserve,
                     "ultimate": paid[y][-1] + reserve, "cl_ultimate": cl_ult})
    return {"rows": rows, "total_reserve": sum(r["reserve"] for r in rows)}


def cape_cod(paid, premium, cl):
    """Used-up premium = premium / CDF; ELR = total paid / total used-up premium; then BF."""
    used = {r["year"]: money(D(premium[r["year"]]) / r["cdf"]) for r in cl["rows"]}
    total_paid = sum(paid[y][-1] for y in YEARS)
    total_used = sum(used.values())
    elr = factor(total_paid / total_used)
    bf = bornhuetter_ferguson(paid, premium, cl, elr)
    return {"used_premium": used, "total_paid": total_paid, "total_used": total_used,
            "elr": elr, "rows": bf["rows"], "total_reserve": bf["total_reserve"]}
