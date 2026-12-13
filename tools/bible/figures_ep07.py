"""figures_ep07.py: episode 7 (The Cape) figures that are not in the Tiny Triangle's headline set.

The Cape Cod method itself is in the bible (`tiny.cape_cod`). This plug-in adds what the
episode needs to explain it, all computed from the rounded figures shown beside them
(course bible rounding rule: ratios, weights and factors 4 dp; amounts 2 dp; half-up):

  naive       total paid / total premium (the first, too-low try);
  weights     each year's ratio paid / used-up premium, and its weight used-up / total used-up:
              the Cape Cod ELR is the weighted average of the year ratios;
  averages    the simple average of the year ratios and the premium-weighted one (total
              chain-ladder ultimate / total premium), for comparison;
  on_level    ILLUSTRATION: rates rose 5% on 1 January 2023. Premium of 2021 and 2022 is
              brought to today's rate level (x 1.05) before pooling; the unadjusted ELR is
              biased upwards for today's business;
  trend       ILLUSTRATION: claim costs grow 3% a year. Paid to date is brought to 2024 cost
              level (x 1.03 ** (2024 - year), factor 4 dp) and pooled over on-level used-up
              premium;
  bad_year    ILLUSTRATION: AY2021 with 40 more paid: one mature year drags the ELR;
  decay       generalised Cape Cod: when estimating year i's ELR, year j counts with weight
              used-up_j x D ** |i - j| (D = the decay factor). D = 1 is the Cape Cod; D = 0
              leaves each year alone (its own chain-ladder loss ratio). A worked example at
              D = 0.5 for every year, and AY2024's ELR and reserve for D = 0, 0.25, ..., 1.

Standard library only.
"""
from rounding import D, factor, money, to_json
import development as dev
import expected as exp
import tiny_data as td

LABEL = "Illustration on the Tiny Triangle, not part of its headline figures"
RATE_CHANGE_YEAR = 2023        # rates rose on 1 January of this year
RATE_CHANGE = D("0.05")        # by 5%
TREND = D("0.03")              # claim costs grow 3% a year (illustration)
TARGET_YEAR = 2024             # today's level: the latest accident year
BAD_YEAR = 2021
BAD_EXTRA = D(40)              # AY2021 paid 40 more in the "bad year" illustration
DECAY_EXAMPLE = D("0.5")
DECAY_STOPS = [D("0"), D("0.25"), D("0.5"), D("0.75"), D("1")]


def _base():
    paid = td.triangle(td.PAID)
    cl = dev.chain_ladder(paid)
    cdf = {r["year"]: r["cdf"] for r in cl["rows"]}
    latest = {y: paid[y][-1] for y in td.YEARS}
    premium = {y: D(td.PREMIUM[y]) for y in td.YEARS}
    return paid, cl, cdf, latest, premium


def unpaid_share(cdf):
    """Percentage unpaid 1 - 1/CDF, from the 4 dp percentage developed (as in the bible)."""
    return 1 - factor(1 / cdf)


def pooled(latest, premium, cdf):
    """Used-up premium per year (premium / CDF, 2 dp), totals and the pooled ratio (4 dp)."""
    used = {y: money(premium[y] / cdf[y]) for y in td.YEARS}
    total_paid = sum(latest.values())
    total_used = sum(used.values())
    return {"used": used, "total_paid": total_paid, "total_used": total_used,
            "elr": factor(total_paid / total_used)}


def weights(latest, used, total_used):
    """Year ratio paid / used-up and weight used-up / total used-up, each 4 dp; their products."""
    rows = []
    for y in td.YEARS:
        ratio = factor(latest[y] / used[y])
        weight = factor(used[y] / total_used)
        rows.append({"year": y, "ratio": ratio, "weight": weight, "product": factor(ratio * weight)})
    return {"rows": rows, "weight_total": sum(r["weight"] for r in rows),
            "weighted_sum": sum(r["product"] for r in rows)}


def bf_reserve(cdf, expected):
    """BF reserve per year: percentage unpaid x expected claims, 2 dp."""
    return money(unpaid_share(cdf) * expected)


def on_level(latest, premium, cdf):
    """Premium before the rate change x (1 + change): today's rate level. Then pool."""
    olf = {y: (1 + RATE_CHANGE) if y < RATE_CHANGE_YEAR else D(1) for y in td.YEARS}
    olp = {y: money(premium[y] * olf[y]) for y in td.YEARS}
    pool = pooled(latest, olp, cdf)
    plain = pooled(latest, premium, cdf)
    y = TARGET_YEAR
    reserve_plain = bf_reserve(cdf[y], money(plain["elr"] * premium[y]))
    reserve_level = bf_reserve(cdf[y], money(pool["elr"] * olp[y]))
    return {"year": RATE_CHANGE_YEAR, "change": RATE_CHANGE, "factor": olf, "premium": olp,
            "used": pool["used"], "total_used": pool["total_used"], "total_premium": sum(olp.values()),
            "elr": pool["elr"], "elr_unadjusted": plain["elr"], "bias": plain["elr"] - pool["elr"],
            "target_year": y, "expected_unadjusted": money(plain["elr"] * premium[y]),
            "expected": money(pool["elr"] * olp[y]),
            "reserve_unadjusted": reserve_plain, "reserve": reserve_level,
            "reserve_change": reserve_plain - reserve_level}


def trend(latest, premium, cdf, level):
    """Paid to date at today's cost level (x trend factor, 4 dp), pooled over on-level used-up premium."""
    tf = {y: factor((1 + TREND) ** (TARGET_YEAR - y)) for y in td.YEARS}
    trended = {y: money(latest[y] * tf[y]) for y in td.YEARS}
    total = sum(trended.values())
    elr = factor(total / level["total_used"])
    y = TARGET_YEAR
    expected = money(elr * level["premium"][y])
    return {"rate": TREND, "factor": tf, "paid": trended, "total_paid": total,
            "total_used": level["total_used"], "elr": elr, "target_year": y,
            "expected": expected, "reserve": bf_reserve(cdf[y], expected)}


def bad_year(latest, premium, cdf, plain_elr):
    hurt = dict(latest)
    hurt[BAD_YEAR] = latest[BAD_YEAR] + BAD_EXTRA
    pool = pooled(hurt, premium, cdf)
    y = TARGET_YEAR
    expected = money(pool["elr"] * premium[y])
    return {"year": BAD_YEAR, "extra": BAD_EXTRA, "paid": hurt[BAD_YEAR], "total_paid": pool["total_paid"],
            "total_used": pool["total_used"], "elr": pool["elr"], "elr_change": pool["elr"] - plain_elr,
            "target_year": y, "expected": expected, "reserve": bf_reserve(cdf[y], expected)}


def decay_elr(latest, used, cdf, premium, year, d):
    """Generalised Cape Cod ELR for one year: weights used-up x D^distance (2 dp), paid x D^distance (2 dp)."""
    rows = []
    for y in td.YEARS:
        k = abs(y - year)
        power = factor(d ** k) if k else D(1)
        rows.append({"year": y, "distance": k, "power": power,
                     "weight": money(used[y] * power), "paid": money(latest[y] * power)})
    num = sum(r["paid"] for r in rows)
    den = sum(r["weight"] for r in rows)
    elr = factor(num / den)
    expected = money(elr * premium[year])
    return {"year": year, "decay": d, "rows": rows, "paid_total": num, "weight_total": den,
            "elr": elr, "expected": expected, "reserve": bf_reserve(cdf[year], expected)}


def decay(latest, used, cdf, premium):
    example = [decay_elr(latest, used, cdf, premium, y, DECAY_EXAMPLE) for y in td.YEARS]
    stops = [decay_elr(latest, used, cdf, premium, TARGET_YEAR, d) for d in DECAY_STOPS]
    return {"example_decay": DECAY_EXAMPLE, "example": example,
            "example_total_reserve": sum(r["reserve"] for r in example),
            "stops": stops, "target_year": TARGET_YEAR}


def extra():
    paid, cl, cdf, latest, premium = _base()
    plain = pooled(latest, premium, cdf)
    cape = exp.cape_cod(paid, td.PREMIUM, cl)
    assert plain["elr"] == cape["elr"] and plain["total_used"] == cape["total_used"]
    total_premium = sum(premium.values())
    w = weights(latest, plain["used"], plain["total_used"])
    ratios = [r["ratio"] for r in w["rows"]]
    level = on_level(latest, premium, cdf)
    return to_json({
        "label": LABEL,
        "naive": {"total_paid": plain["total_paid"], "total_premium": total_premium,
                  "ratio": factor(plain["total_paid"] / total_premium)},
        "developed": {y: factor(1 / cdf[y]) for y in td.YEARS},
        "weights": w,
        "averages": {"simple": factor(sum(ratios) / len(ratios)),
                     "premium_weighted": factor(cl["total_ultimate"] / total_premium),
                     "total_ultimate": cl["total_ultimate"]},
        "on_level": level,
        "trend": trend(latest, premium, cdf, level),
        "bad_year": bad_year(latest, premium, cdf, plain["elr"]),
        "decay": decay(latest, plain["used"], cdf, premium),
    })


if __name__ == "__main__":
    import json
    print(json.dumps(extra(), indent=1))
