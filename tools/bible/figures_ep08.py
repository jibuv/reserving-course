"""figures_ep08.py: episode 8 (The Two Ledgers) figures that are not in the Tiny Triangle keys.

All on the Tiny Triangle, with the rounding rule (factors and ratios 4 dp, amounts 2 dp):

  case          the case-reserve triangle, incurred - paid, cell by cell;
  p2i           the paid-to-incurred ratio triangle, paid / incurred, 4 dp;
  compare       paid against incurred chain-ladder ultimates per year, the gap, the gap as a
                share of the incurred ultimate (1 dp %) and a flag above LIMIT; the average of
                the two totals (the trap: averaging without asking why);
  adequacy      AY2021's case reserve at 36 months against what it turned into a year later;
  full_precision_ibnr   the incurred IBNR with no rounding until the end (the notebook's 91.55);
  strengthen    a 10% case-reserve strengthening on the latest diagonal: the new incurred
                triangle, factors (numerators move, denominators do not), CDFs, IBNR, totals;
  link_2024     the link ratios ending on the 2024 diagonal, paid and incurred, before and after;
  ripple        the same strengthening at 0, 5, 10, 15 and 20% (the slider);
  berquist_sherman  every case reserve restated to today's adequacy (case x 1.10), then the
                chain ladder on the restated incurred triangle.
Standard library only.
"""
from rounding import D, factor, money, shown, to_json
import development as dev
import tiny_data as td

PCT = D("0.10")                  # the claims manager's strengthening
RIPPLE = ["0", "0.05", "0.10", "0.15", "0.20"]
LIMIT = D("0.05")                # flag a gap above 5% of the incurred ultimate


def ledgers():
    return td.triangle(td.PAID), td.triangle(td.INCURRED)


def case_triangle(paid, inc):
    return {y: [inc[y][j] - paid[y][j] for j in range(len(paid[y]))] for y in td.YEARS}


def strengthened(paid, case, pct):
    """Incurred with only the latest diagonal's case reserves x (1 + pct), 2 dp."""
    m = 1 + D(pct)
    return {y: [paid[y][j] + (money(case[y][j] * m) if j == len(case[y]) - 1 else case[y][j])
                for j in range(len(case[y]))] for y in td.YEARS}


def restated(paid, case, pct):
    """Berquist-Sherman: every case reserve at today's adequacy, case x (1 + pct), 2 dp."""
    m = 1 + D(pct)
    return {y: [paid[y][j] + money(case[y][j] * m) for j in range(len(case[y]))] for y in td.YEARS}


def run(tri, paid):
    """Chain ladder on an incurred triangle, with the open case reserves and the total reserve."""
    cl = dev.chain_ladder(tri)
    case_total = sum(tri[y][-1] - paid[y][-1] for y in td.YEARS)
    return dict(cl, case_total=case_total, total=cl["total_reserve"] + case_total)


def full_precision_ibnr(inc):
    f = []
    for j in range(len(td.AGES) - 1):
        rows = [y for y in td.YEARS if len(inc[y]) > j + 1]
        f.append(sum(inc[y][j + 1] for y in rows) / sum(inc[y][j] for y in rows))
    total = D(0)
    for y in td.YEARS:
        cdf = D(1)
        for k in range(len(inc[y]) - 1, len(f)):
            cdf *= f[k]
        total += inc[y][-1] * cdf - inc[y][-1]
    return money(total)


def compare(paid_cl, inc_cl, paid):
    rows = []
    for p, i in zip(paid_cl["rows"], inc_cl["rows"]):
        gap = p["ultimate"] - i["ultimate"]
        rows.append({"year": p["year"], "paid_ult": p["ultimate"], "inc_ult": i["ultimate"], "gap": gap,
                     "gap_pct": shown(gap * 100 / i["ultimate"], 1), "flag": abs(gap) > LIMIT * i["ultimate"],
                     "paid_reserve": p["reserve"], "inc_reserve": i["ultimate"] - paid[p["year"]][-1]})
    return {"rows": rows, "total_gap": sum(r["gap"] for r in rows), "limit": LIMIT,
            "average_trap": money((paid_cl["total_reserve"] + sum(r["inc_reserve"] for r in rows)) / 2)}


def extra():
    paid, inc = ledgers()
    case = case_triangle(paid, inc)
    p2i = {y: [factor(paid[y][j] / inc[y][j]) for j in range(len(paid[y]))] for y in td.YEARS}
    paid_cl, inc_cl = dev.chain_ladder(paid), dev.chain_ladder(inc)
    base = run(inc, paid)
    strong_tri = strengthened(paid, case, PCT)
    strong = run(strong_tri, paid)
    strong["factors"] = [dict(f, f_before=b["f"], num_before=b["num"]) for f, b in zip(strong["factors"], base["factors"])]
    strong.update(pct=PCT, triangle=strong_tri, rise=strong["total"] - base["total"],
                  ultimate_rise=strong["total_ultimate"] - base["total_ultimate"],
                  case_rise=strong["case_total"] - base["case_total"],
                  diagonal=[{"year": y, "age": td.AGES[len(case[y]) - 1], "case_before": case[y][-1],
                             "case_after": strong_tri[y][-1] - paid[y][-1], "inc_before": inc[y][-1],
                             "inc_after": strong_tri[y][-1]} for y in td.YEARS])
    link_2024 = [{"year": y, "from": td.AGES[len(paid[y]) - 2], "to": td.AGES[len(paid[y]) - 1],
                  "paid": factor(paid[y][-1] / paid[y][-2]), "inc_before": factor(inc[y][-1] / inc[y][-2]),
                  "inc_after": factor(strong_tri[y][-1] / strong_tri[y][-2])} for y in td.YEARS if len(paid[y]) > 1]
    ripple = []
    for pct in RIPPLE:
        tri = strengthened(paid, case, pct)
        r = run(tri, paid)
        ripple.append({"pct": shown(D(pct) * 100, 0), "factors": [f["f"] for f in r["factors"]],
                       "diagonal": {y: tri[y][-1] for y in td.YEARS},
                       "case_total": r["case_total"], "ibnr": r["total_reserve"], "total": r["total"],
                       "total_ultimate": r["total_ultimate"]})
    bs_tri = restated(paid, case, PCT)
    bs = run(bs_tri, paid)
    bs.update(pct=PCT, triangle=bs_tri, case={y: [money(c * (1 + PCT)) for c in row] for y, row in case.items()},
              vs_original=base["total"] - bs["total"], vs_strengthened=strong["total"] - bs["total"])
    held, nxt = case[2021][2], case[2021][3]
    paid_next = paid[2021][3] - paid[2021][2]
    adequacy = {"year": 2021, "age": 36, "held": held, "paid_next": paid_next, "case_next": nxt,
                "became": paid_next + nxt, "ratio": factor(held / (paid_next + nxt)), "short": paid_next + nxt - held}
    columns = [{"age": a, "earlier": [p2i[y][j] for y in td.YEARS if len(p2i[y]) > j + 1],
                "latest": next(p2i[y][j] for y in td.YEARS if len(p2i[y]) == j + 1)} for j, a in enumerate(td.AGES)]
    return to_json({
        "case": case, "case_open": {y: case[y][-1] for y in td.YEARS}, "case_all_cells": sum(sum(r) for r in case.values()),
        "case_col12": sum(case[y][0] for y in td.YEARS),
        "p2i": p2i, "p2i_columns": columns,
        "compare": compare(paid_cl, inc_cl, paid), "adequacy": adequacy,
        "full_precision_ibnr": full_precision_ibnr(inc),
        "strengthen": strong, "link_2024": link_2024, "ripple": ripple, "berquist_sherman": bs,
    })

