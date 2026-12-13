"""figures_ep06.py: episode 6's own figures (The Compass: ELR method, Bornhuetter-Ferguson,
Benktander). Everything is computed from the shown, rounded numbers (rounding rule), from the
Tiny Triangle's data and the chain-ladder, BF and Benktander results in the bible.

- elr_grid: BF, ELR-method and chain-ladder ultimates for every ELR stop of the slider
  (60% to 100% in steps of 5 points), per accident year.
- shift: how a rise in the ELR from 80% to 90% moves each method's ultimate, per year.
- noise: AY2024's 12-month cell 10 higher, times its CDF.
- d2: the wrong answers of the "compute a BF reserve" decision (AY2023).
- proof: Z x chain-ladder ultimate gives back the paid amount, per year (the blend proof).
- benktander_blend: Benktander AY2024 as a blend with weight 1 - (1 - Z)^2.
- benktander_steps: AY2024 with BF repeated again and again (it creeps to the chain ladder).
- circular: an ELR read off the chain ladder returns the chain ladder.
- experience: AY2024 paid 200 instead of 160 (BF's reserve does not move).
- unreported: percentage unreported from the incurred CDFs.
Run python3 tools/bible/make_figures.py; the result appears as bibleFigures.ep06.
"""
from rounding import D, factor, money, shown, to_json
import development as dev
import expected as exp
import tiny_data as td

ELR_STOPS = list(range(60, 101, 5))   # the slider's stops, in percent
SHIFT = (80, 90)                      # the ELR change the episode discusses, in percent


def _base():
    paid = td.triangle(td.PAID)
    cl = dev.chain_ladder(paid)
    return paid, cl


def elr_grid(paid, cl):
    """One entry per ELR stop: every year's chain-ladder, BF and ELR-method figures."""
    grid = []
    for pct in ELR_STOPS:
        elr = D(pct) / 100
        bf = exp.bornhuetter_ferguson(paid, td.PREMIUM, cl, elr)
        em = exp.elr_method(paid, td.PREMIUM, elr)
        rows = []
        for b, e, c in zip(bf["rows"], em["rows"], cl["rows"]):
            rows.append({"year": b["year"], "paid": paid[b["year"]][-1], "expected": b["expected"],
                         "bf_reserve": b["reserve"], "bf_ultimate": b["ultimate"], "elr_ultimate": e["ultimate"],
                         "elr_reserve": e["reserve"], "cl_ultimate": c["ultimate"], "z": b["z"], "unpaid": b["unpaid"]})
        grid.append({"elr_pct": pct, "elr": elr, "rows": rows,
                     "bf_total": bf["total_reserve"], "elr_total": em["total_reserve"]})
    return grid


def shift(grid):
    """Change in each method's ultimate when the ELR rises from SHIFT[0]% to SHIFT[1]%."""
    lo = next(g for g in grid if g["elr_pct"] == SHIFT[0])
    hi = next(g for g in grid if g["elr_pct"] == SHIFT[1])
    rows = []
    for a, b in zip(lo["rows"], hi["rows"]):
        d_elr = b["elr_ultimate"] - a["elr_ultimate"]
        rows.append({"year": a["year"], "elr": d_elr, "bf": b["bf_ultimate"] - a["bf_ultimate"], "cl": D(0),
                     "wrong_z": money(a["z"] * d_elr), "unpaid": a["unpaid"], "z": a["z"]})
    return {"from_pct": SHIFT[0], "to_pct": SHIFT[1], "rows": rows,
            "bf_total": hi["bf_total"] - lo["bf_total"], "elr_total": hi["elr_total"] - lo["elr_total"]}


def extra():
    paid, cl = _base()
    rows = {r["year"]: r for r in cl["rows"]}
    bf = exp.bornhuetter_ferguson(paid, td.PREMIUM, cl, td.ELR)
    bfr = {r["year"]: r for r in bf["rows"]}
    grid = elr_grid(paid, cl)
    r24, b24, b23 = rows[2024], bfr[2024], bfr[2023]

    noisy = paid[2024][-1] + 10
    noisy_ult = money(noisy * r24["cdf"])

    proof = [{"year": y, "z": bfr[y]["z"], "cl_ultimate": rows[y]["ultimate"],
              "z_cl": money(bfr[y]["z"] * rows[y]["ultimate"]), "paid": paid[y][-1],
              "unpaid": bfr[y]["unpaid"], "expected": bfr[y]["expected"], "bf_reserve": bfr[y]["reserve"],
              "bf_ultimate": bfr[y]["ultimate"]} for y in td.YEARS]

    sq = factor(b24["unpaid"] * b24["unpaid"])
    zbk = 1 - sq
    part_cl, part_elr = money(zbk * r24["ultimate"]), money(sq * b24["expected"])

    steps, prior = [], b24["expected"]
    for _ in range(6):
        reserve = money(b24["unpaid"] * prior)
        ult = paid[2024][-1] + reserve
        steps.append({"prior": prior, "reserve": reserve, "ultimate": ult})
        prior = ult

    alt_paid = D(200)
    inc_cl = dev.chain_ladder(td.triangle(td.INCURRED))
    unreported = []
    for r in inc_cl["rows"]:
        z = factor(1 / r["cdf"])
        unreported.append({"year": r["year"], "cdf": r["cdf"], "reported": z, "unreported": 1 - z})

    return to_json({
        "elr_stops": ELR_STOPS,
        "elr_grid": grid,
        "shift": shift(grid),
        "noise": {"latest": paid[2024][-1], "noisy": noisy, "cdf": r24["cdf"], "ultimate": r24["ultimate"],
                  "noisy_ultimate": noisy_ult, "change": noisy_ult - r24["ultimate"]},
        "d2": {"year": 2023, "cdf": rows[2023]["cdf"], "z": b23["z"], "unpaid": b23["unpaid"],
               "premium": td.PREMIUM[2023], "expected": b23["expected"], "right": b23["reserve"],
               "used_developed": money(b23["z"] * b23["expected"]),
               "no_elr": money(b23["unpaid"] * td.PREMIUM[2023]),
               "cl_reserve": rows[2023]["reserve"],
               "elr_reserve": b23["expected"] - paid[2023][-1]},
        "proof": proof,
        "benktander_blend": {"year": 2024, "unpaid": b24["unpaid"], "unpaid_sq": sq, "weight": zbk,
                             "part_cl": part_cl, "part_elr": part_elr, "ultimate": part_cl + part_elr},
        "benktander_steps": steps,
        "circular": {"year": 2024, "elr_pct": shown(rows[2024]["ultimate"] / td.PREMIUM[2024] * 100, 1),
                     "prior": r24["ultimate"], "unpaid": b24["unpaid"],
                     "reserve": money(b24["unpaid"] * r24["ultimate"]), "cl_reserve": r24["reserve"]},
        "experience": {"year": 2024, "paid": alt_paid, "cl_ultimate": money(alt_paid * r24["cdf"]),
                       "bf_reserve": b24["reserve"], "bf_ultimate": alt_paid + b24["reserve"]},
        "unreported": unreported,
    })


if __name__ == "__main__":
    import json
    print(json.dumps(extra(), indent=1)[:3000])
