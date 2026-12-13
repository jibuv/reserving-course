"""figures_ep13.py: episode 13's own figures (The Check-up: actual versus expected).

Tiny Triangle (AED thousands; rounding rule: factors 4 dp, amounts 2 dp, percentages 1 dp):
- quarters: the expected 2025 payments (111.15, bible `ave`) split into quarters by a stated
  pattern (28%, 26%, 24%, 22%; the last quarter takes the remainder, which equals its rounded
  share), illustrative actual payments per quarter that add up to the bible's actual 120, and
  the running A - E after each quarter.
- by_year: the expected 2025 payment of each accident year (latest x (factor - 1)), an
  illustrative actual per year adding up to 120, A - E, and Mack's standard error per year.
- yardstick: Mack's standard error is for the WHOLE future reserve (159.90), not for one
  year's payments. The episode uses a rough yardstick for 2025 alone: the same coefficient
  of variation (22.5%) applied to the 111.15 expected; and compares A - E with both.
- grid: the "what if" slider: actual 2025 payments from 90 to 180, A - E, % and the ratio to
  the yardstick.
- roll: roll-forward to 30 June 2025 and 31 December 2025 (ultimates held), the re-projection
  at end 2025 with the same factors, the run-off result and the claims development table rows.
- changed: the trap of comparing with a pattern that has since been changed (12-24 factor
  1.5000 -> 1.5500 at a later review).
- d1, d3: the figures and wrong answers of two decisions (AY2023's expected 2026 payment;
  AY2023's run-off in 2025).

Real data, back-testing (CAS Loss Reserving Database, private passenger auto, company GRCODE
620, cumulative paid, US$ thousands): read with the csv module from notebooks/data/ppauto_pos.csv.
The chain ladder made with what was known at the end of 1997 (volume-weighted factors, 4 dp;
amounts to the nearest US$ thousand, as the data is), the expected 1998 payments by accident year,
the ACTUAL 1998 payments from the held-back diagonal (accident year + lag - 1 = 1998), A - E;
and the projected ultimates against the actual values at lag 10 (all ten years have lag 10 in
the file). The company's name is not carried: the course names real companies only in dated data.
Standard library only. Run python3 tools/bible/make_figures.py; result: bibleFigures.ep13.
"""
import csv
import os

from rounding import D, factor, money, shown, to_json
import development as dev
import mack
import money_flows as mf
import tiny_data as td

HERE = os.path.dirname(os.path.abspath(__file__))
CSV_PATH = os.path.join(HERE, "..", "..", "notebooks", "data", "ppauto_pos.csv")
COMPANY = 620
VALUED = 1997          # the old valuation: end of 1997
LAGS = 10

QUARTER_SHARE = [D("0.28"), D("0.26"), D("0.24"), D("0.22")]   # stated pattern of 2025 payments
QUARTER_ACTUAL = [D("30.40"), D("33.80"), D("26.10"), D("29.70")]  # illustrative, sum 120
YEAR_ACTUAL = {2022: D("12.40"), 2023: D("23.10"), 2024: D("84.50")}  # illustrative, sum 120
GRID = list(range(90, 181, 10))   # the slider's actual-payment stops
CHANGED_FACTOR = D("1.5500")      # the 12-24 factor after a later review (illustration)
SIGNAL_LINE = 2                   # "about two yardsticks" as a rough line between noise and signal


def whole(value):
    """US$ thousands to the nearest thousand (the data's own unit)."""
    return shown(value, 0)


def pct(diff, base):
    return shown(diff / base * 100, 1)


# ---------------------------------------------------------------- Tiny Triangle

def _tiny():
    paid = td.triangle(td.PAID)
    cl = dev.chain_ladder(paid)
    projected = dev.ladder(paid, cl["factors"])
    cf = mf.cash_flows(projected, paid)
    ave = mf.actual_vs_expected(cf, td.AVE_ACTUAL_2025, 2025)
    ult = {r["year"]: r["ultimate"] for r in cl["rows"]}
    mk = mack.standard_errors(paid, cl["factors"], projected, ult)
    return paid, cl, cf, ave, mk


def quarters(ave):
    expected, shares = ave["expected"], QUARTER_SHARE
    exp_q = [money(expected * s) for s in shares[:-1]]
    exp_q.append(expected - sum(exp_q))
    out, cum_e, cum_a = [], D(0), D(0)
    for i, (e, a) in enumerate(zip(exp_q, QUARTER_ACTUAL)):
        cum_e += e
        cum_a += a
        out.append({"q": i + 1, "share": shares[i], "expected": e, "actual": a, "diff": a - e,
                    "cum_expected": cum_e, "cum_actual": cum_a, "cum_diff": cum_a - cum_e,
                    "cum_pct": pct(cum_a - cum_e, cum_e)})
    return {"shares": shares, "rows": out, "expected_total": cum_e, "actual_total": cum_a}


def by_year(paid, cl, ave, mk):
    se = {r["year"]: r for r in mk["rows"]}
    f = {r["year"]: r for r in cl["rows"]}
    rows = []
    for y in sorted(ave["by_accident_year"]):
        j = len(paid[y]) - 1
        fac = cl["factors"][j]["f"]
        e = ave["by_accident_year"][y]
        a = YEAR_ACTUAL[y]
        rows.append({"year": y, "latest": paid[y][-1], "age": td.AGES[j], "factor": fac,
                     "expected": e, "check": money(paid[y][-1] * (fac - 1)), "actual": a, "diff": a - e,
                     "pct": pct(a - e, e), "se": se[y]["se"], "cv": se[y]["cv"],
                     "reserve": f[y]["reserve"], "ratio": shown((a - e) / se[y]["se"], 2)})
    return rows


def yardstick(ave, mk):
    rough = money(mk["total_cv"] / 100 * ave["expected"])
    return {"total_se": mk["total_se"], "total_cv": mk["total_cv"], "total_reserve": mk["total_reserve"],
            "rough": rough, "share_2025": shown(ave["expected"] / mk["total_reserve"] * 100, 1),
            "ratio_total": shown(ave["difference"] / mk["total_se"], 2),
            "ratio_rough": shown(ave["difference"] / rough, 2), "signal_line": SIGNAL_LINE,
            "signal_amount": money(SIGNAL_LINE * rough)}


def grid(ave, rough):
    out = []
    for a in GRID:
        diff = D(a) - ave["expected"]
        out.append({"actual": a, "diff": diff, "pct": pct(diff, ave["expected"]),
                    "ratio": shown(diff / rough, 2)})
    return out


def roll(paid, cl, cf, q, yr):
    """Roll-forward and run-off. Mid-year: ultimates held, reserve = opening - paid so far."""
    opening = cl["total_reserve"]
    half = q["rows"][1]
    mid = {"opening": opening, "paid": half["cum_actual"], "held": opening - half["cum_actual"],
           "expected_paid": half["cum_expected"], "expected_left": opening - half["cum_expected"]}
    later = sum(v for k, v in cf["flows"].items() if k > 2025)
    year_end_held = opening - q["actual_total"]
    # Re-projection at end 2025 with the same factors (a roll-forward, not a full review).
    cdf = cl["cdf"]
    rows, new_total_res = [], D(0)
    for r in cl["rows"]:
        y = r["year"]
        j = len(paid[y]) - 1
        paid_2025 = YEAR_ACTUAL.get(y, D(0))
        new_latest = paid[y][-1] + paid_2025
        new_j = min(j + 1, len(td.AGES) - 1)
        new_cdf = cdf[td.AGES[new_j]]
        new_ult = money(new_latest * new_cdf)
        rows.append({"year": y, "ult_2024": r["ultimate"], "paid_2025": paid_2025, "latest_2025": new_latest,
                     "age_2025": td.AGES[new_j], "cdf_2025": new_cdf, "ult_2025": new_ult,
                     "change": new_ult - r["ultimate"], "reserve_2025": new_ult - new_latest})
        new_total_res += new_ult - new_latest
    ult_2024 = sum(r["ult_2024"] for r in rows)
    ult_2025 = sum(r["ult_2025"] for r in rows)
    runoff = opening - (q["actual_total"] + new_total_res)
    return {"mid": mid, "expected_later": later, "year_end_held": year_end_held,
            "year_end_pattern": later, "pattern_ultimate_change": q["actual_total"] - q["expected_total"],
            "rows": rows, "ult_2024": ult_2024, "ult_2025": ult_2025, "ult_change": ult_2025 - ult_2024,
            "closing": new_total_res, "runoff": runoff,
            "runoff_held": opening - (q["actual_total"] + year_end_held)}


def changed(paid, ave):
    """Expected 2025 payments if the 12-24 factor had been changed to CHANGED_FACTOR."""
    old = ave["by_accident_year"][2024]
    new = money(paid[2024][-1] * (CHANGED_FACTOR - 1))
    total = ave["expected"] - old + new
    return {"factor": CHANGED_FACTOR, "old_factor": dev.volume_weighted(paid)[0]["f"], "ay2024_old": old,
            "ay2024_new": new, "expected_new": total, "diff_new": ave["actual"] - total,
            "pct_new": pct(ave["actual"] - total, total)}


# ---------------------------------------------------------------- real data: back-testing

def load_square(path=CSV_PATH, company=COMPANY):
    """{accident year: [cumulative paid at lags 1..10]} for one company, read with csv."""
    square = {}
    with open(path, newline="") as handle:
        for row in csv.DictReader(handle):
            if int(row["GRCODE"]) != company:
                continue
            square.setdefault(int(row["AccidentYear"]), {})[int(row["DevelopmentLag"])] = D(row["CumPaidLoss_B"])
    return {ay: [lags[k] for k in range(1, LAGS + 1)] for ay, lags in sorted(square.items())}


def known_at(square, year):
    """The triangle as known at the end of `year`: cells with accident year + lag - 1 <= year."""
    return {ay: row[:year - ay + 1] for ay, row in square.items() if year - ay + 1 >= 1}


def chain_ladder_real(tri):
    years = sorted(tri)
    factors = []
    for j in range(LAGS - 1):
        rows = [y for y in years if len(tri[y]) > j + 1]
        num = sum(tri[y][j + 1] for y in rows)
        den = sum(tri[y][j] for y in rows)
        factors.append({"from": j + 1, "to": j + 2, "num": num, "den": den, "f": factor(num / den)})
    cdf = [D(1)] * LAGS
    for j in range(LAGS - 2, -1, -1):
        cdf[j] = factor(factors[j]["f"] * cdf[j + 1])
    rows = []
    for y in years:
        lag = len(tri[y])
        rows.append({"year": y, "lag": lag, "latest": tri[y][-1], "cdf": cdf[lag - 1],
                     "ultimate": whole(tri[y][-1] * cdf[lag - 1])})
    return {"factors": factors, "cdf": cdf, "rows": rows}


def back_test():
    square = load_square()
    tri = known_at(square, VALUED)
    cl = chain_ladder_real(tri)
    rows = []
    for r in cl["rows"]:
        y, lag = r["year"], r["lag"]
        if lag >= LAGS:
            continue
        f = cl["factors"][lag - 1]["f"]
        expected = whole(r["latest"] * f) - r["latest"]
        actual = square[y][lag] - square[y][lag - 1]     # the 1998 diagonal: lag + 1, minus lag
        rows.append({"year": y, "lag": lag, "latest": r["latest"], "factor": f, "expected": expected,
                     "actual": actual, "diff": actual - expected, "pct": pct(actual - expected, expected)})
    exp_total = sum(r["expected"] for r in rows)
    act_total = sum(r["actual"] for r in rows)
    ults = []
    for r in cl["rows"]:
        actual_ult = square[r["year"]][LAGS - 1]
        ults.append({"year": r["year"], "projected": r["ultimate"], "actual": actual_ult,
                     "diff": actual_ult - r["ultimate"], "pct": pct(actual_ult - r["ultimate"], r["ultimate"])})
    proj_total = sum(u["projected"] for u in ults)
    act_ult_total = sum(u["actual"] for u in ults)
    reserve = sum(u["projected"] - r["latest"] for u, r in zip(ults, cl["rows"]))
    return {
        "source": "CAS Loss Reserving Database (Meyers and Shi), private passenger auto, company code 620",
        "units": "US$ thousands", "company": COMPANY, "valued": VALUED, "next_year": VALUED + 1,
        "triangle_1997": tri, "factors": cl["factors"], "cdf": cl["cdf"], "projection": cl["rows"],
        "rows": rows, "expected_total": exp_total, "actual_total": act_total,
        "diff_total": act_total - exp_total, "pct_total": pct(act_total - exp_total, exp_total),
        "ultimates": ults, "projected_total": proj_total, "actual_ult_total": act_ult_total,
        "ult_diff_total": act_ult_total - proj_total, "ult_pct_total": pct(act_ult_total - proj_total, proj_total),
        "reserve_1997": reserve, "ult_pct_reserve": pct(act_ult_total - proj_total, reserve),
        "worst": max(rows, key=lambda r: abs(r["pct"]))["year"],
    }


def d1(paid, cl, cf):
    """Decision 1: AY2023's expected 2026 payment = projected 36-month value x (f36-48 - 1)."""
    projected = dev.ladder(paid, cl["factors"])
    cell = projected[2023][2]
    f = cl["factors"][2]["f"]
    row = next(r for r in cl["rows"] if r["year"] == 2023)
    right = money(cell * (f - 1))
    return {"cell": cell, "from_cell": paid[2023][-1], "factor": f, "right": right,
            "bible": cf["by_accident_year"][2026][2023], "wrong_ultimate": money(row["ultimate"] * (f - 1)),
            "ultimate": row["ultimate"], "wrong_2025": cf["by_accident_year"][2025][2023], "wrong_reserve": row["reserve"]}


def d3(rolled):
    """Decision 3: AY2023's run-off in 2025: opening reserve - (paid in 2025 + closing reserve)."""
    r = next(x for x in rolled["rows"] if x["year"] == 2023)
    opening = r["ult_2024"] - (r["latest_2025"] - r["paid_2025"])
    runoff = opening - (r["paid_2025"] + r["reserve_2025"])
    return {"opening": opening, "paid": r["paid_2025"], "closing": r["reserve_2025"], "runoff": runoff,
            "no_closing": opening - r["paid_2025"]}


def extra():
    paid, cl, cf, ave, mk = _tiny()
    q = quarters(ave)
    yr = by_year(paid, cl, ave, mk)
    ys = yardstick(ave, mk)
    rolled = roll(paid, cl, cf, q, yr)
    half = q["rows"][1]
    ys["ratio_half"] = shown(half["cum_diff"] / ys["rough"], 2)
    return to_json({
        "d1": d1(paid, cl, cf), "d3": d3(rolled), "quarters": q, "by_year": yr, "yardstick": ys, "grid": grid(ave, ys["rough"]),
        "grid_stops": GRID, "roll": rolled, "changed": changed(paid, ave),
        "back": back_test(),
    })


if __name__ == "__main__":
    import json
    print(json.dumps(extra(), indent=1))
