"""figures_ep05.py: episode 5's own figures (The Horizon: choosing factors and the tail).

1. Factor selection on an illustrative larger paid triangle (seven accident years, labelled
   "Illustration" on screen; the Tiny Triangle has too few link ratios per step to choose
   between averages). AY2020 holds one bodily-injury claim of 200 paid in its second year, so
   its 12-24 link ratio is an outlier with a known cause; AY2019's 36-48 ratio is high with no
   cause found (it stays). For every step: link ratios (4 dp), the simple average over all
   years, the volume-weighted average, the latest three years, the average without the highest
   and lowest, the average without AY2020, and the selected factor with its recorded reason.
   Every average is computed from the 4 dp ratios shown, as the rounding rule requires.
2. The least-squares fit behind the Tiny Triangle's tail, worked with the logarithms shown to
   6 dp (with 4 dp logarithms a hand calculation gives a = 0.3055, one unit off the bible's
   0.3054, so the episode shows 6 dp in the derivation; a and b match tiny.tail exactly).
3. The fitted factors beyond 48 months until they round to 1.0000, whose shown product is the
   tail 1.0199; ultimates and reserves with the tail; the AY2021 incurred-to-paid benchmark.
4. Two alternatives: the inverse power curve (cut off after 100 more years) and the trap of a
   line through only the last two points.
Standard library only; exact Decimal arithmetic with the course's half-up rounding.
"""
from rounding import D, factor, money, shown, to_json
import development as dev
import tail as tl
import tiny_data as td

ILLUSTRATION = "Illustration: a larger motor book, not the Tiny Triangle"
ILL_YEARS = [2018, 2019, 2020, 2021, 2022, 2023, 2024]
ILL_AGES = [12, 24, 36, 48, 60, 72, 84]
ILL_PAID = {
    2018: [400, 648, 745, 790, 814, 826, 830],
    2019: [430, 679, 781, 855, 881, 894],
    2020: [450, 925, 1034, 1085, 1111],
    2021: [470, 752, 867, 920],
    2022: [500, 785, 898],
    2023: [520, 837],
    2024: [540],
}
BIG_CLAIM = {"year": 2020, "amount": 200, "paid_in": 24,
             "cause": "one bodily-injury claim of 200 settled in its second year"}
NO_CAUSE = {"year": 2019, "step": 2}  # high 36-48 ratio; the claims file shows no one-off cause
LN_DP = 6  # logarithms in the least-squares derivation
POWER_EXTRA = 100  # inverse power curve: fitted factors for 100 more years, then stop


def _avg(values):
    return factor(sum(values) / len(values)) if values else None


def _ill():
    return {y: [D(v) for v in row] for y, row in ILL_PAID.items()}


def selection():
    tri = _ill()
    steps = []
    for j in range(len(ILL_AGES) - 1):
        years = [y for y in ILL_YEARS if len(tri[y]) > j + 1]
        ratios = {y: factor(tri[y][j + 1] / tri[y][j]) for y in years}
        vals = [ratios[y] for y in years]
        num, den = sum(tri[y][j + 1] for y in years), sum(tri[y][j] for y in years)
        trimmed = sorted(vals)[1:-1] if len(vals) >= 4 else None
        hi = max(vals) if trimmed else None
        lo = min(vals) if trimmed else None
        kept = [y for y in years if y != BIG_CLAIM["year"]]
        excl = BIG_CLAIM["year"] in years
        selected = _avg([ratios[y] for y in kept]) if excl else _avg(vals)
        reason = "all years kept"
        if excl:
            reason = "AY2020 excluded: " + (BIG_CLAIM["cause"] if j == 0 else "the same claim sits in its values from 24 months on")
        if j == NO_CAUSE["step"]:
            reason += "; AY2019 is high but no cause was found, so it stays"
        steps.append({
            "from": ILL_AGES[j], "to": ILL_AGES[j + 1], "years": years,
            "ratios": {str(y): ratios[y] for y in years},
            "all_simple": _avg(vals),
            "weighted": {"num": num, "den": den, "f": factor(num / den)},
            "latest3": {"years": years[-3:], "f": _avg(vals[-3:])} if len(vals) >= 3 else None,
            "trimmed": {"high": hi, "low": lo, "kept": trimmed, "f": _avg(trimmed)} if trimmed else None,
            "excluded": [BIG_CLAIM["year"]] if excl else [],
            "selected": selected, "reason": reason,
        })
    first = steps[0]
    as_if = factor((tri[2020][1] - BIG_CLAIM["amount"]) / tri[2020][0])
    sel = [s["selected"] for s in steps]
    plain = [s["all_simple"] for s in steps]
    cdf_sel, cdf_all = _cdf(sel), _cdf(plain)
    latest = tri[2024][0]
    return {
        "label": ILLUSTRATION, "years": ILL_YEARS, "ages": ILL_AGES, "paid": tri,
        "big_claim": dict(BIG_CLAIM, without=tri[2020][1] - BIG_CLAIM["amount"], as_if_ratio=as_if),
        "no_cause": dict(NO_CAUSE, ratio=steps[NO_CAUSE["step"]]["ratios"][str(NO_CAUSE["year"])]),
        "steps": steps,
        "sum_12_24": sum(first["ratios"].values()),
        "cdf_selected": cdf_sel, "cdf_all_simple": cdf_all,
        "ay2024": {"latest": latest, "ult_selected": money(latest * cdf_sel[0]),
                   "ult_all_simple": money(latest * cdf_all[0]),
                   "difference": money(latest * cdf_all[0]) - money(latest * cdf_sel[0])},
    }


def _cdf(fs):
    out = [D(1)]
    for f in reversed(fs):
        out.insert(0, factor(f * out[0]))
    return out


def _fit(xs, ys):
    """Least squares through (x, y): b = sum((x - mx)(y - my)) / sum((x - mx)^2), a = my - b mx,
    worked from the shown values; b is rounded to 4 dp before a is computed from it."""
    n = D(len(xs))
    mx, my = sum(xs) / n, sum(ys) / n
    sxy = sum((x - mx) * (y - my) for x, y in zip(xs, ys))
    sxx = sum((x - mx) ** 2 for x in xs)
    b = factor(sxy / sxx)
    a = factor(my - b * mx)
    return {"x": xs, "y": ys, "x_mean": shown(mx, LN_DP), "y_mean": shown(my, LN_DP),
            "sxy": shown(sxy, LN_DP), "sxx": shown(sxx, LN_DP), "b": b, "a": a}


def _misses(a, b, xs, ys):
    m = [factor(y) - factor(a + b * x) for x, y in zip(xs, ys)]  # shown y minus shown fitted value
    m = [v if v != 0 else D(0) for v in m]  # no "-0.0000" on screen
    sq = [shown(v * v, 4) for v in m]
    return {"fitted": [factor(a + b * x) for x in xs], "misses": m, "squares": sq, "total": sum(sq)}


def least_squares(factors):
    excess = [f["f"] - 1 for f in factors]
    ks = [D(k) for k in range(1, len(excess) + 1)]
    ys = [shown(e.ln(), LN_DP) for e in excess]
    line = _fit(ks, ys)
    a, b = line["a"], line["b"]
    through = factor((ys[-1] - ys[0]) / (ks[-1] - ks[0]))
    a_through = factor(ys[0] - through * ks[0])
    return dict(line, excess=excess, ln4=[factor(y) for y in ys],
                best=_misses(a, b, ks, ys),
                up=_misses(a + D("0.1"), b, ks, ys), down=_misses(a - D("0.1"), b, ks, ys),
                through_ends={"a": a_through, "b": through, **_misses(a_through, through, ks, ys)},
                check_e=shown(D(1).exp(), 4))


def tail_steps(a, b, first):
    """Fitted factors 1 + e^(a + b k) from k = first until they show as 1.0000, and the
    product of the shown factors (equal to the bible's tail)."""
    shown_f, k, prod = [], first, D(1)
    while True:
        f = factor(1 + (a + b * k).exp())
        if f == 1:
            break
        shown_f.append({"k": k, "age": 12 * (k + 1), "excess": shown((a + b * k).exp(), 6), "f": f})
        prod = prod * f
        k += 1
    return {"factors": shown_f, "product": factor(prod), "first_unit": k}


def inverse_power(factors):
    """f - 1 = c k^(-d): ln(f - 1) = ln c - d ln k, a straight line against ln k."""
    excess = [f["f"] - 1 for f in factors]
    xs = [shown(D(k).ln(), LN_DP) for k in range(1, len(excess) + 1)]
    ys = [shown(e.ln(), LN_DP) for e in excess]
    line = _fit(xs, ys)
    lnc, slope = line["a"], line["b"]
    c = factor(lnc.exp())
    first = len(excess) + 1
    tail, nxt = D(1), []
    for k in range(first, first + POWER_EXTRA):
        f = 1 + c * D(k) ** slope
        tail *= f
        if k < first + 3:
            nxt.append({"k": k, "f": factor(f)})
    return {"ln_k": xs, "ln_c": lnc, "slope": slope, "d": -slope, "c": c, "next_factors": nxt,
            "years_extended": POWER_EXTRA, "tail": factor(tail)}


def two_points(factors):
    """The trap: a line through the last two points only. It always fits them perfectly."""
    excess = [f["f"] - 1 for f in factors]
    y2, y3 = shown(excess[1].ln(), LN_DP), shown(excess[2].ln(), LN_DP)
    b = factor(y3 - y2)
    a = factor(y2 - 2 * b)
    tail = D(1)
    for k in range(len(excess) + 1, tl.LAST_STEP):
        tail *= 1 + (a + b * k).exp()
    return {"a": a, "b": b, "decay": factor(b.exp()), "tail": factor(tail)}


def tail_effect(cl, tail):
    paid = td.triangle(td.PAID)
    rows = []
    for r in cl["rows"]:
        cdf_t = factor(r["cdf"] * tail)
        ult = money(r["latest"] * cdf_t)
        rows.append({"year": r["year"], "latest": r["latest"], "cdf": r["cdf"], "cdf_tail": cdf_t,
                     "ultimate": ult, "reserve": ult - r["latest"], "reserve_no_tail": r["reserve"]})
    total = sum(r["reserve"] for r in rows)
    inc = td.triangle(td.INCURRED)
    return {"rows": rows, "total_reserve": total, "total_no_tail": cl["total_reserve"],
            "increase": total - cl["total_reserve"],
            "ay2021_incurred_to_paid": factor(inc[2021][-1] / paid[2021][-1])}


def extra():
    paid = td.triangle(td.PAID)
    cl = dev.chain_ladder(paid)
    ls = least_squares(cl["factors"])
    fitted = tl.tail_factor(cl["factors"])
    steps = tail_steps(ls["a"], ls["b"], len(cl["factors"]) + 1)
    return to_json({
        "selection": selection(),
        "least_squares": ls,
        "decay": factor(ls["b"].exp()),
        "tail_steps": steps,
        "tail": fitted["tail"],
        "effect": tail_effect(cl, fitted["tail"]),
        "inverse_power": inverse_power(cl["factors"]),
        "two_points": two_points(cl["factors"]),
    })


if __name__ == "__main__":
    import json
    print(json.dumps(extra(), indent=1))
