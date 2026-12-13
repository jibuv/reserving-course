"""example.py: every Tiny Triangle figure the course shows, in one dictionary.

Assembles the methods (development, expected, tail, money_flows, mack) on the data in
tiny_data.py. make_figures.py writes the result to design/bible-figures.json and
src/content/bible/figures.js under the key "tiny".
"""
from rounding import factor, money, to_json
import development as dev
import expected as exp
import mack
import money_flows as mf
import tail
import tiny_data as td


def tiny_figures():
    paid, inc, counts = td.triangle(td.PAID), td.triangle(td.INCURRED), td.triangle(td.COUNTS)
    years = td.YEARS
    cl_paid = dev.chain_ladder(paid)
    cl_inc = dev.chain_ladder(inc)
    cl_cnt = dev.chain_ladder(counts)
    projected = dev.ladder(paid, cl_paid["factors"])
    ult = {r["year"]: r["ultimate"] for r in cl_paid["rows"]}
    cnt_ult = {r["year"]: r["ultimate"] for r in cl_cnt["rows"]}
    case = {y: inc[y][-1] - paid[y][-1] for y in years}
    bf = exp.bornhuetter_ferguson(paid, td.PREMIUM, cl_paid, td.ELR)
    tl = tail.tail_factor(cl_paid["factors"])
    cf = mf.cash_flows(projected, paid)
    pv_end = mf.present_value(cf, td.DISCOUNT_RATE, 2024)
    elr_m = exp.elr_method(paid, td.PREMIUM, td.ELR)
    figures = {
        "units": td.UNITS, "currency": td.CURRENCY, "valuation_date": td.VALUATION_DATE,
        "years": years, "ages": td.AGES,
        "data": {"paid": paid, "incurred": inc, "counts": counts, "premium": td.PREMIUM, "elr": td.ELR},
        "incremental_paid": dev.incrementals(paid),
        "link_ratios": {f"{y}_{td.AGES[j]}": r for (y, j), r in dev.link_ratios(paid).items()},
        "simple_average": {"12_24": dev.simple_average(paid, 0), "24_36": dev.simple_average(paid, 1)},
        "paid_cl": cl_paid, "projected_paid": projected,
        "incurred_cl": dict(cl_inc, case_reserves=case, case_total=sum(case.values()),
                            total_with_case=cl_inc["total_reserve"] + sum(case.values())),
        "paid_to_incurred": {y: factor(paid[y][-1] / inc[y][-1]) for y in years},
        "counts_cl": cl_cnt,
        "severity": {y: money(ult[y] / cnt_ult[y]) for y in years},
        "elr_method": elr_m,
        "bf": bf,
        "benktander": exp.benktander(paid, cl_paid, bf),
        "cape_cod": exp.cape_cod(paid, td.PREMIUM, cl_paid),
        "tail": dict(tl, cdf_with_tail={a: factor(c * tl["tail"]) for a, c in cl_paid["cdf"].items()}),
        "cash_flows": cf,
        "pv_end_year": pv_end,
        "pv_mid_year": mf.present_value(cf, td.DISCOUNT_RATE, 2024, mid_year=True),
        "duration": mf.duration(pv_end),
        "ave": mf.actual_vs_expected(cf, td.AVE_ACTUAL_2025, 2025),
        "inflation": mf.inflate(100, td.INFLATION_RATE, 3),
        "mack": mack.standard_errors(paid, cl_paid["factors"], projected, ult),
        "plants": {
            "ay2021_tail_ultimate": money(paid[2021][-1] * tl["tail"]),
            "ay2021_incurred": inc[2021][-1],
            "ay2021_elr_reserve": next(r["reserve"] for r in elr_m["rows"] if r["year"] == 2021),
        },
    }
    return to_json(figures)


if __name__ == "__main__":
    import json
    print(json.dumps(tiny_figures(), indent=1)[:4000])
