"""figures_ep09.py: episode 9 (The Price Tag) figures that are not in the bible's headline list.

1. Exposure (ILLUSTRATION): vehicle-years insured per accident year, so that frequency =
   ultimate claim count / exposure can be shown. Not part of the Tiny Triangle's data.
2. Closed claim counts (ILLUSTRATION): a closed-count triangle beside the Tiny Triangle's
   reported counts, and open = reported - closed.
3. Inflation at the bible's 5% a year: factors (1.05)^n to 4 dp; the price index 2021 = 100.
4. Deflate, project, re-inflate: the Tiny Triangle's paid incrementals restated in 2024 money
   by PAYMENT (calendar) year, re-cumulated, run through the chain ladder (volume-weighted
   factors, ladder cell by cell), and the future incrementals re-inflated by THEIR payment
   year (2025 x 1.0500, 2026 x 1.1025, 2027 x 1.1576), compared with the plain chain ladder.
5. The traps: inflation counted twice (plain chain-ladder cash flows inflated again), and a
   cell indexed by accident year instead of payment year.
6. Severity in 2024 money, the rise beyond inflation, a superimposed-inflation illustration,
   and the frequency-severity estimate for AY2024 (selected severity = average of the older
   years' severities trended to AY2024 at 5% a year).
7. A small date example for the Python card (stdlib datetime).

Rounding rule (bible section 1): every shown figure is computed from the shown figures beside
it: factors to 4 dp, amounts to 2 dp, percentages to 1 dp; half-up. Calendar-year totals are
re-inflated as totals (one route only: the per-cell route can differ by 0.01).
Standard library only.
"""
from datetime import date

from rounding import D, factor, money, shown, to_json
import development as dev
import money_flows as mf
import tiny_data as td

LABEL = "Illustration, not part of the Tiny Triangle's data"
BASE_YEAR = 2024
RATE = td.INFLATION_RATE  # 5% a year
EXPOSURE = {2021: 500, 2022: 560, 2023: 620, 2024: 650}  # vehicle-years (illustration)
CLOSED = {2021: [14, 21, 23, 24], 2022: [15, 23, 27], 2023: [17, 26], 2024: [18]}  # illustration
SUPERIMPOSED = D("0.03")  # illustration: claims inflation 3% a year above general inflation
DATES = [  # (accident date, payment date): the crash of 3 March 2023 and an older claim
    (date(2023, 3, 3), date(2023, 5, 14)),
    (date(2023, 3, 3), date(2024, 2, 9)),
    (date(2022, 11, 20), date(2024, 6, 30)),
]


def growth(n):
    """(1 + rate)^n to 4 dp: the factor for n years of inflation."""
    return factor((1 + RATE) ** n)


def pay_year(year, j):
    """The calendar year a payment between ages 12j and 12(j+1) months is made in."""
    return year + j


def cumulate(inc):
    out = {}
    for y, row in inc.items():
        total, cum = D(0), []
        for v in row:
            total += v
            cum.append(total)
        out[y] = cum
    return out


def deflate_project_reinflate(paid):
    inc = dev.incrementals(paid)
    to_base = {cy: growth(BASE_YEAR - cy) for cy in range(2021, BASE_YEAR + 1)}
    real_inc = {y: [money(v * to_base[pay_year(y, j)]) for j, v in enumerate(row)] for y, row in inc.items()}
    real_cum = cumulate(real_inc)
    cl = dev.chain_ladder(real_cum)
    full = dev.ladder(real_cum, cl["factors"])
    future = {}  # {year: {payment year: amount in 2024 money}}
    by_cy = {}
    for y in td.YEARS:
        for j in range(len(paid[y]), len(td.AGES)):
            amount = full[y][j] - full[y][j - 1]
            cy = pay_year(y, j)
            future.setdefault(y, {})[cy] = amount
            by_cy[cy] = by_cy.get(cy, D(0)) + amount
    years = sorted(by_cy)
    back = {cy: growth(cy - BASE_YEAR) for cy in years}
    nominal = {cy: money(by_cy[cy] * back[cy]) for cy in years}
    real_total = sum(by_cy.values())
    nominal_total = sum(nominal.values())
    plain = dev.chain_ladder(paid)
    plain_cf = mf.cash_flows(dev.ladder(paid, plain["factors"]), paid)
    twice = {cy: money(plain_cf["flows"][cy] * back[cy]) for cy in years}
    return {
        "to_base": to_base, "incremental": inc, "real_incremental": real_inc, "real_cumulative": real_cum,
        "factors": cl["factors"], "cdf": cl["cdf"], "projected": full,
        "future_by_year": future, "real_by_cy": by_cy, "real_total": real_total,
        "reinflate": back, "nominal_by_cy": nominal, "total": nominal_total,
        "reserve_by_year_real": {y: sum(future.get(y, {}).values(), D(0)) for y in td.YEARS},
        "plain_factors": [f["f"] for f in plain["factors"]], "plain_flows": plain_cf["flows"],
        "plain_total": plain["total_reserve"], "difference": plain["total_reserve"] - nominal_total,
        "twice_by_cy": twice, "twice_total": sum(twice.values()),
        "twice_extra": sum(twice.values()) - plain["total_reserve"],
    }


def severity_story(sev, counts_cl):
    real = {y: money(D(str(sev[y])) * growth(BASE_YEAR - y)) for y in td.YEARS}
    first, last = D(str(sev[2021])), D(str(sev[2024]))
    ult_counts = {r["year"]: r["ultimate"] for r in counts_cl["rows"]}
    trended = [real[y] for y in (2021, 2022, 2023)]
    selected = money(sum(trended) / len(trended))
    fs_ult = money(ult_counts[2024] * selected)
    claims_rate = factor((1 + RATE) * (1 + SUPERIMPOSED))
    return {
        "in_2024_money": real,
        "rise": factor(last / first), "rise_pct": shown((factor(last / first) - 1) * 100, 1),
        "beyond": factor(last / real[2021]), "beyond_pct": shown((factor(last / real[2021]) - 1) * 100, 1),
        "superimposed": {"general": RATE, "extra": SUPERIMPOSED, "claims": claims_rate,
                         "claims_pct": shown((claims_rate - 1) * 100, 1), "three_years": factor(claims_rate ** 3),
                         "label": LABEL},
        "freq_sev": {"year": 2024, "count": ult_counts[2024], "trended": trended, "sum": sum(trended),
                     "selected": selected, "ultimate": fs_ult, "latest": D(td.PAID[2024][-1]),
                     "reserve": fs_ult - D(td.PAID[2024][-1])},
    }


def extra():
    paid, counts = td.triangle(td.PAID), td.triangle(td.COUNTS)
    counts_cl = dev.chain_ladder(counts)
    plain = dev.chain_ladder(paid)
    ult = {r["year"]: r["ultimate"] for r in plain["rows"]}
    ult_counts = {r["year"]: r["ultimate"] for r in counts_cl["rows"]}
    sev = {y: money(ult[y] / ult_counts[y]) for y in td.YEARS}
    freq = {y: factor(ult_counts[y] / D(EXPOSURE[y])) for y in td.YEARS}
    closed = td.triangle(CLOSED)
    index = {y: money(100 * (1 + RATE) ** (y - 2021)) for y in range(2021, 2028)}
    dpr = deflate_project_reinflate(paid)
    one = {"year": 2022, "age": 24, "pay_year": pay_year(2022, 1), "amount": dpr["incremental"][2022][1]}
    one["right"] = dpr["to_base"][one["pay_year"]]
    one["wrong"] = growth(BASE_YEAR - one["year"])
    one["result"] = money(one["amount"] * one["right"])
    one["wrong_result"] = money(one["amount"] * one["wrong"])
    back = {"amount": D(160), "year": 2024, "to": 2021, "factor": growth(3), "result": money(D(160) / growth(3))}
    return to_json({
        "label": LABEL, "base_year": BASE_YEAR, "rate": RATE,
        "exposure": {"label": LABEL, "unit": "vehicle-years", "values": EXPOSURE},
        "frequency": {y: freq[y] for y in td.YEARS},
        "frequency_pct": {y: shown(freq[y] * 100, 1) for y in td.YEARS},
        "severity": sev,
        "count_ibnr": counts_cl["total_reserve"],
        "count_simple_12_24": dev.simple_average(counts, 0),
        "closed": {"label": LABEL, "values": closed,
                   "open": {y: [counts[y][j] - closed[y][j] for j in range(len(closed[y]))] for y in td.YEARS}},
        "growth": {n: growth(n) for n in range(0, 4)},
        "index": index,
        "one_cell": one,
        "deflate_back": back,
        "dpr": dpr,
        "severity_story": severity_story(sev, counts_cl),
        "dates": [{"accident": a.isoformat(), "paid": p.isoformat(), "ay": a.year, "cy": p.year,
                   "age": 12 * (p.year - a.year + 1), "days": (p - a).days} for a, p in DATES],
    })
