"""figures_ep14.py: episode 14's own figures (The Repair Shop: traps and failures).

Every figure follows the rounding rule (factors 4 dp, amounts 2 dp, each step from the shown
numbers before it) and uses the bible's own methods (development.py, expected.py).

Repair tickets, each a symptom and its measured effect on the reserve:
- gap: paid chain ladder 159.90 against the incurred-based 147.62, year by year, with the
  paid-to-incurred ratio at 12 months (the plant from episode 8).
- severity: cost per claim 6.72 -> 8.48 on paid against the incurred-based cost per claim and
  5% claims inflation (the plant from episode 9).
- mix, large, calendar, recoveries, duplicate: small variants of the Tiny Triangle (or a
  two-line book), each labelled ILLUSTRATION, with the chain-ladder reserve before and after.
- plan: an ELR that is just the business plan (70%) against the older years' loss ratios.
Sensitivity tests, one change at a time: the 12-24 factor (1.4500, 1.5500), the ELR (75%,
85%) for BF, the tail (1.0199); and all methods side by side. Then the same tests on the
reserve memo's selected estimate (chain ladder for AY2021-2023, BF for AY2024), the range,
and the trap of changing two assumptions at once.
Run python3 tools/bible/make_figures.py; the result appears as bibleFigures.ep14.
"""
from rounding import D, factor, money, shown, to_json
import development as dev
import expected as exp
import tail as tl
import tiny_data as td

LABEL = "Illustration: a variant of the Tiny Triangle, not the Tiny Triangle itself"
F12_TESTS = ("1.45", "1.55")
ELR_TESTS = ("0.75", "0.85")
PLAN_ELR = D("0.70")

# Two lines in one book: private cars (fast) and a new fleet line (slow), AED thousands.
MIX_CARS = {2021: [100, 130, 137, 140], 2022: [100, 130, 136], 2023: [90, 117], 2024: [80]}
MIX_FLEET = {2021: [10, 16, 18, 19], 2022: [20, 32, 37], 2023: [40, 64], 2024: [70]}
LARGE = {"year": 2022, "age_index": 1, "amount": 30}          # one large injury claim, paid in full
BACKLOG = {2022: (2, 5), 2023: (1, 15), 2024: (0, 10)}         # 2024 payments made early: (age index, extra)
RECOVERY = {"year": 2021, "gross": 8, "salvage": 7, "subrogation": 5}  # AY2021, 36-48 months
DUPLICATE = {"year": 2023, "age_index": 1, "amount": 25, "id": "T-2024-0417"}


def _paid():
    return td.triangle(td.PAID)


def _rows(tri, cdf):
    """Latest x CDF = ultimate; reserve = ultimate - latest, per year (as in development.py)."""
    rows = []
    for y in td.YEARS:
        age = len(tri[y]) - 1
        ult = money(tri[y][-1] * cdf[age])
        rows.append({"year": y, "age": td.AGES[age], "latest": tri[y][-1], "cdf": cdf[age],
                     "ultimate": ult, "reserve": ult - tri[y][-1]})
    return rows


def ladder_with(tri, fvals, tail=None):
    """Chain ladder with the given factors (and an optional tail multiplying every CDF)."""
    cdf = dev.cdfs([{"f": f} for f in fvals])
    if tail is not None:
        cdf = [factor(c * tail) for c in cdf]
    rows = _rows(tri, cdf)
    return {"factors": fvals, "cdf": cdf, "rows": rows, "total_reserve": sum(r["reserve"] for r in rows)}


def _cl(tri):
    cl = dev.chain_ladder(tri)
    return {"factors": [f["f"] for f in cl["factors"]], "cdf": [cl["cdf"][a] for a in td.AGES],
            "rows": cl["rows"], "total_reserve": cl["total_reserve"]}


def _bf(cl, elr):
    return exp.bornhuetter_ferguson(_paid(), td.PREMIUM, cl, elr)


def _selected(cl, elr):
    """The memo's estimate: chain ladder for AY2021-2023, BF for AY2024."""
    bf = _bf(cl, elr)
    parts = [r["reserve"] for r in cl["rows"][:3]] + [bf["rows"][3]["reserve"]]
    return {"parts": parts, "total": sum(parts), "bf_2024": bf["rows"][3]}


def gap():
    paid, inc = _paid(), td.triangle(td.INCURRED)
    p_cl, i_cl = dev.chain_ladder(paid), dev.chain_ladder(inc)
    rows = []
    for p, i in zip(p_cl["rows"], i_cl["rows"]):
        y = p["year"]
        inc_res = i["ultimate"] - paid[y][-1]
        rows.append({"year": y, "paid_reserve": p["reserve"], "incurred_ultimate": i["ultimate"],
                     "incurred_reserve": inc_res, "difference": p["reserve"] - inc_res,
                     "p2i_12": factor(paid[y][0] / inc[y][0])})
    total_p = sum(r["paid_reserve"] for r in rows)
    total_i = sum(r["incurred_reserve"] for r in rows)
    return {"rows": rows, "paid_total": total_p, "incurred_total": total_i, "difference": total_p - total_i}


def _annual(ratio):
    """Average yearly rise over three years, in percent to 1 dp: ratio^(1/3) - 1."""
    return shown(((D(ratio).ln() / 3).exp() - 1) * 100, 1)


def severity():
    paid, inc, cnt = _paid(), td.triangle(td.INCURRED), td.triangle(td.COUNTS)
    p_ult = {r["year"]: r["ultimate"] for r in dev.chain_ladder(paid)["rows"]}
    i_ult = {r["year"]: r["ultimate"] for r in dev.chain_ladder(inc)["rows"]}
    c_ult = {r["year"]: r["ultimate"] for r in dev.chain_ladder(cnt)["rows"]}
    p_sev = {y: money(p_ult[y] / c_ult[y]) for y in td.YEARS}
    i_sev = {y: money(i_ult[y] / c_ult[y]) for y in td.YEARS}
    index = factor((1 + td.INFLATION_RATE) ** 3)
    return {"counts": c_ult, "paid_ultimate": p_ult, "incurred_ultimate": i_ult, "paid": p_sev,
            "incurred": i_sev, "index": index, "inflated": money(p_sev[2021] * index),
            "inflated_incurred": money(i_sev[2021] * index),
            "paid_rate": _annual(p_sev[2024] / p_sev[2021]), "incurred_rate": _annual(i_sev[2024] / i_sev[2021]),
            "rate": shown(td.INFLATION_RATE * 100, 1)}


def mix():
    cars, fleet = td.triangle(MIX_CARS), td.triangle(MIX_FLEET)
    both = {y: [a + b for a, b in zip(cars[y], fleet[y])] for y in td.YEARS}
    c_cars, c_fleet, c_both = _cl(cars), _cl(fleet), _cl(both)
    links = {name: [factor(t[y][1] / t[y][0]) for y in td.YEARS[:3]] for name, t in
             (("cars", cars), ("fleet", fleet), ("both", both))}
    separate = c_cars["total_reserve"] + c_fleet["total_reserve"]
    return {"label": LABEL, "cars": cars, "fleet": fleet, "both": both, "links": links,
            "fleet_share_12": [factor(fleet[y][0] / both[y][0]) for y in td.YEARS],
            "cl_cars": c_cars, "cl_fleet": c_fleet, "cl_both": c_both, "separate": separate,
            "understated": separate - c_both["total_reserve"]}


def large():
    tri = _paid()
    y, j, amount = LARGE["year"], LARGE["age_index"], D(LARGE["amount"])
    tri[y] = [v + amount if k >= j else v for k, v in enumerate(tri[y])]
    with_it = _cl(tri)
    base = _cl(_paid())
    return {"label": LABEL, "year": y, "age": td.AGES[j], "amount": amount, "paid": tri,
            "link": factor(tri[y][j] / tri[y][j - 1]), "normal_link": factor(_paid()[y][j] / _paid()[y][j - 1]),
            "cl": with_it, "separate": base["total_reserve"], "overstated": with_it["total_reserve"] - base["total_reserve"],
            "average_claim": money(base["rows"][0]["ultimate"] / td.COUNTS[2021][-1])}


def calendar():
    tri = _paid()
    extra = D(0)
    for y, (j, add) in BACKLOG.items():
        tri[y] = [v + add if k >= j else v for k, v in enumerate(tri[y])]
        extra += add
    cl = _cl(tri)
    base = _cl(_paid())
    links = {y: [factor(tri[y][k + 1] / tri[y][k]) for k in range(len(tri[y]) - 1)] for y in td.YEARS}
    right = base["total_reserve"] - extra
    return {"label": LABEL, "paid": tri, "links": links, "extra": extra, "cl": cl, "base": base["total_reserve"],
            "right": right, "overstated": cl["total_reserve"] - right, "rise": cl["total_reserve"] - base["total_reserve"]}


def recoveries():
    r = RECOVERY
    net = r["gross"] - r["salvage"] - r["subrogation"]
    tri = _paid()
    tri[r["year"]][3] = tri[r["year"]][2] + net
    cl = _cl(tri)
    base = _cl(_paid())
    return dict(r, label=LABEL, net=net, recovered=r["salvage"] + r["subrogation"], paid=tri, cl=cl,
                gross_total=base["total_reserve"], fall=base["total_reserve"] - cl["total_reserve"])


def duplicate():
    d = DUPLICATE
    tri = _paid()
    y, j = d["year"], d["age_index"]
    tri[y] = [v + d["amount"] if k >= j else v for k, v in enumerate(tri[y])]
    cl = _cl(tri)
    base = _cl(_paid())
    ledger = sum(_paid()[y2][-1] for y2 in td.YEARS)
    return dict(d, label=LABEL, paid=tri, cl=cl, link=factor(tri[y][j] / tri[y][j - 1]),
                triangle_total=sum(tri[y2][-1] for y2 in td.YEARS), ledger_total=ledger,
                rise=cl["total_reserve"] - base["total_reserve"])


def plan():
    paid = _paid()
    cl = dev.chain_ladder(paid)
    ratios = [{"year": r["year"], "ratio": factor(r["ultimate"] / td.PREMIUM[r["year"]])} for r in cl["rows"]]
    bf_plan = _bf(cl, PLAN_ELR)
    bf = _bf(cl, td.ELR)
    noisy = paid[2024][-1] + 10
    r24 = cl["rows"][3]
    return {"plan_elr": PLAN_ELR, "loss_ratios": ratios, "bf_plan": bf_plan["total_reserve"],
            "bf": bf["total_reserve"], "fall": bf["total_reserve"] - bf_plan["total_reserve"],
            "cape_cod_elr": exp.cape_cod(paid, td.PREMIUM, cl)["elr"],
            "noise": {"latest": paid[2024][-1], "noisy": noisy, "cdf": r24["cdf"],
                      "change": money(noisy * r24["cdf"]) - r24["ultimate"]}}


def sensitivity():
    paid = _paid()
    base = _cl(paid)
    f = base["factors"]
    tail = tl.tail_factor(dev.chain_ladder(paid)["factors"])["tail"]
    cl_base = dev.chain_ladder(paid)
    factor_tests = []
    for v in F12_TESTS:
        alt = ladder_with(paid, [D(v)] + f[1:])
        factor_tests.append({"f": D(v), "cdf_12": alt["cdf"][0], "reserve": alt["total_reserve"],
                             "change": alt["total_reserve"] - base["total_reserve"],
                             "ay2024": alt["rows"][3]["reserve"]})
    elr_tests = []
    for v in ELR_TESTS:
        b = _bf(cl_base, D(v))
        elr_tests.append({"elr": D(v), "reserve": b["total_reserve"], "rows": [r["reserve"] for r in b["rows"]],
                          "change": b["total_reserve"] - _bf(cl_base, td.ELR)["total_reserve"]})
    with_tail = ladder_with(paid, f, tail)
    both = ladder_with(paid, [D(F12_TESTS[1])] + f[1:], tail)
    alone = factor_tests[1]["change"] + (with_tail["total_reserve"] - base["total_reserve"])
    inc = dev.chain_ladder(td.triangle(td.INCURRED))
    case = sum(td.INCURRED[y][-1] - td.PAID[y][-1] for y in td.YEARS)
    methods = [
        {"name": "Paid chain ladder", "reserve": base["total_reserve"]},
        {"name": "Incurred chain ladder", "reserve": inc["total_reserve"] + case},
        {"name": "Bornhuetter-Ferguson", "reserve": _bf(cl_base, td.ELR)["total_reserve"]},
        {"name": "Cape Cod", "reserve": exp.cape_cod(paid, td.PREMIUM, cl_base)["total_reserve"]},
    ]
    return {"base": base["total_reserve"], "base_factor": f[0], "factor": factor_tests, "elr": elr_tests,
            "bf_base": _bf(cl_base, td.ELR)["total_reserve"], "tail": tail,
            "tail_reserve": with_tail["total_reserve"], "tail_change": with_tail["total_reserve"] - base["total_reserve"],
            "both": {"reserve": both["total_reserve"], "change": both["total_reserve"] - base["total_reserve"],
                     "sum_alone": alone, "interaction": both["total_reserve"] - base["total_reserve"] - alone},
            "methods": methods}


def memo():
    paid = _paid()
    cl = dev.chain_ladder(paid)
    f = [x["f"] for x in cl["factors"]]
    best = _selected(cl, td.ELR)
    tail = tl.tail_factor(cl["factors"])["tail"]
    tests = []
    for label, key, alt_f, elr, t in [
        ("12-24 factor 1.4500", "f_low", [D(F12_TESTS[0])] + f[1:], td.ELR, None),
        ("12-24 factor 1.5500", "f_high", [D(F12_TESTS[1])] + f[1:], td.ELR, None),
        ("ELR 75%", "elr_low", f, D(ELR_TESTS[0]), None),
        ("ELR 85%", "elr_high", f, D(ELR_TESTS[1]), None),
        ("tail 1.0199", "tail", f, td.ELR, tail),
    ]:
        alt = ladder_with(paid, alt_f, t)
        s = _selected(alt, elr)
        tests.append({"key": key, "label": label, "reserve": s["total"], "change": s["total"] - best["total"]})
    methods = sensitivity()["methods"]
    values = [t["reserve"] for t in tests] + [m["reserve"] for m in methods] + [best["total"]]
    return {"best": best["total"], "parts": best["parts"], "bf_2024": best["bf_2024"], "tests": tests,
            "low": min(values), "high": max(values)}


def extra():
    m = memo()
    return to_json({
        "label": LABEL, "gap": gap(), "severity": severity(), "mix": mix(), "large": large(),
        "calendar": calendar(), "recoveries": recoveries(), "duplicate": duplicate(), "plan": plan(),
        "sensitivity": sensitivity(), "memo": m,
    })


if __name__ == "__main__":
    import json
    print(json.dumps(extra(), indent=1))
