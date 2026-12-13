"""figures_ep10.py: episode 10 (The Fog) figures that are not in the Tiny Triangle's headline set.

1. Variance from scratch on five numbers: five garages' quotes for the same repair (AED
   thousands), set A, and a wider set B with the same mean. Mean, distances from the mean,
   squares, variance (divide by n and by n - 1), standard deviation, the standard error of
   the mean, and the coefficient of variation. Shown figures follow the rounding rule
   (amounts 2 dp, percentages 1 dp), each computed from the shown figures beside it.

2. Mack's sigma^2, worked: for each step and year, the expected next value f x C, the miss
   C' - f x C and its term miss^2 / C, shown to 4 dp. The sigma^2 values themselves come from
   the bible (tiny.mack.sigma2), which runs at full precision (the Mack exception to the
   rounding rule, tools/bible/mack.py); `term_sum_shown` is the sum of the 4 dp terms, kept so
   a page can say plainly that the rounded terms are rounded. Also the wrong answers a
   decision offers (dividing by n, forgetting to divide by C, one year only).

3. Mack's rule for the last step, with its three candidates (4 dp, from full precision).

4. Residuals: (C' - f x C) / sqrt(sigma^2 x C), 2 dp, for the Tiny Triangle and for episode 3's
   illustration triangle (normal, and with the 2023 calendar-year push), with the calendar
   year of each later value. The illustration is labelled as such.

5. The mse formula term by term, per year and future step: sigma^2, f, sigma^2 / f^2 (from the
   shown 4 dp sigma^2 and f^2, so a calculator agrees), the year's value at that age (projected
   where needed), the column sum; all labelled rounded on screen.
   The process and parameter parts and the standard errors are the bible's (full precision).

6. The total: the sum of the years' mse (from the bible's shown parts), the standard error the
   total would have if years shared nothing, the plain sum of the standard errors, the total
   mse and the covariance term (total mse - sum of the years' mse), and a range of one and
   two standard errors around the reserve.
Standard library only.
"""
from rounding import D, factor, money, shown, to_json
import development as dev
import example
import figures_ep03 as e3
import mack
import tiny_data as td

QUOTES_A = [8, 10, 12, 9, 11]
QUOTES_B = [6, 10, 14, 7, 13]
LABEL = "Illustration: a larger motor triangle, not the Tiny Triangle"


def spread(values):
    """Mean, distances, squares, variance (n and n - 1), standard deviations, from shown figures."""
    xs = [D(v) for v in values]
    n = len(xs)
    mean = money(sum(xs) / n)
    dist = [money(x - mean) for x in xs]
    sq = [money(d * d) for d in dist]
    total = sum(sq)
    var_n = money(total / n)
    var_n1 = money(total / (n - 1))
    sd_n = money(var_n.sqrt())
    sd_n1 = money(var_n1.sqrt())
    root_n = factor(D(n).sqrt())
    return {
        "values": xs, "n": n, "sum": sum(xs), "mean": mean, "dist": dist, "dist_sum": sum(dist),
        "abs_mean": money(sum(abs(d) for d in dist) / n), "squares": sq, "square_sum": total,
        "var_n": var_n, "var_n1": var_n1, "sd_n": sd_n, "sd_n1": sd_n1, "root_n": root_n,
        "se_mean": money(sd_n1 / root_n), "cv": shown(sd_n1 / mean * 100, 1),
        "beyond_sd": sum(1 for d in dist if abs(d) > sd_n1),
    }


def sigma_working(paid, factors, s2):
    """Each estimable step: the per-year terms, their 4 dp sum, n - 1 and the bible's sigma^2."""
    out = []
    for j, f in enumerate(factors):
        rows = [y for y in td.YEARS if len(paid[y]) > j + 1]
        if len(rows) < 2:
            continue
        terms = []
        for y in rows:
            c, nxt = paid[y][j], paid[y][j + 1]
            expected = money(f["f"] * c)
            miss = money(nxt - expected)
            terms.append({"year": y, "c": c, "next": nxt, "expected": expected, "miss": miss,
                          "miss_sq": money(miss * miss), "term": factor(miss * miss / c),
                          "term_6": shown(miss * miss / c, 6), "link": factor(nxt / c)})
        exact = sum(t["miss"] * t["miss"] / t["c"] for t in terms)
        out.append({"step": j, "from": td.AGES[j], "to": td.AGES[j + 1], "f": f["f"], "terms": terms,
                    "term_sum_shown": sum(t["term"] for t in terms), "term_sum_6": shown(exact, 6),
                    "n": len(rows), "divisor": len(rows) - 1, "sigma2": factor(s2[j]),
                    "wrong_divide_n": factor(exact / len(rows)),
                    "wrong_no_c": money(sum(t["miss"] * t["miss"] for t in terms) / (len(rows) - 1)),
                    "wrong_one_year": terms[0]["term"]})
    return out


def last_step_rule(s2):
    a, b = s2[-3], s2[-2]
    return {"s_first": factor(a), "s_second": factor(b), "ratio": factor(b * b / a),
            "b_squared": factor(b * b), "value": factor(s2[-1])}


def residual_cells(tri, years, ages):
    """Mack residuals for any triangle {year: [cumulative]} at full precision, shown to 2 dp."""
    fs, s2 = [], []
    for k in range(len(ages) - 1):
        rows = [y for y in years if len(tri[y]) > k + 1]
        f = sum(tri[y][k + 1] for y in rows) / sum(tri[y][k] for y in rows)
        fs.append(f)
        if len(rows) > 1:
            s2.append(sum((tri[y][k + 1] - f * tri[y][k]) ** 2 / tri[y][k] for y in rows) / (len(rows) - 1))
        else:
            a, b = s2[-2], s2[-1]
            s2.append(min(b * b / a, a, b))
    cells = []
    for k in range(len(ages) - 1):
        for y in years:
            if len(tri[y]) > k + 1:
                r = (tri[y][k + 1] - fs[k] * tri[y][k]) / (s2[k] * tri[y][k]).sqrt()
                cells.append({"year": y, "step": k, "from": ages[k], "to": ages[k + 1],
                              "calendar": y + k + 1, "current": tri[y][k], "residual": shown(r, 2) + 0})
    return cells


def mse_terms(paid, factors, projected, ultimates, s2, rows):
    """Per year, per future step: the inputs of the formula, rounded for display."""
    out = []
    for r in rows:
        y = r["year"]
        age = len(paid[y]) - 1
        steps = []
        for k in range(age, len(td.AGES) - 1):
            f = factors[k]["f"]
            col = mack.column_sum(paid, k)
            steps.append({"step": k, "from": td.AGES[k], "to": td.AGES[k + 1], "sigma2": factor(s2[k]), "f": f,
                          "f_sq": factor(f * f), "w": factor(factor(s2[k]) / factor(f * f)), "c": money(projected[y][k]),
                          "col": col, "col_years": [z for z in td.YEARS if len(paid[z]) > k + 1],
                          "inv_c": shown(1 / D(projected[y][k]), 6), "inv_col": shown(1 / col, 6)})
        ult = ultimates[y]
        mse = money(D(str(r["process_mse"])) + D(str(r["parameter_mse"])))
        out.append({"year": y, "ultimate": ult, "ult_sq": money(ult * ult), "steps": steps,
                    "process_mse": r["process_mse"], "parameter_mse": r["parameter_mse"], "mse": mse,
                    "se": r["se"], "reserve": r["reserve"], "cv": r["cv"]})
    return out


def full_mack():
    paid = td.triangle(td.PAID)
    cl = dev.chain_ladder(paid)
    projected = dev.ladder(paid, cl["factors"])
    ult = {r["year"]: r["ultimate"] for r in cl["rows"]}
    return paid, cl, projected, ult


def total_mse(paid, factors, projected, ult):
    """Mack's total mse at full precision (the same sum as mack.standard_errors)."""
    s2 = mack.sigmas(paid, factors)
    total = D(0)
    coef = {}
    for y in td.YEARS:
        age = len(paid[y]) - 1
        proc = par = coef[y] = D(0)
        for k in range(age, len(td.AGES) - 1):
            w = s2[k] / factors[k]["f"] ** 2
            proc += w / projected[y][k]
            par += w / mack.column_sum(paid, k)
            coef[y] += 2 * w / mack.column_sum(paid, k)
        total += ult[y] * ult[y] * (proc + par)
    years_only = total
    for i, y in enumerate(td.YEARS):
        total += ult[y] * sum(ult[z] for z in td.YEARS[i + 1:]) * coef[y]
    return years_only, total


def extra():
    figs = example.tiny_figures()
    bible = figs["mack"]
    paid, cl, projected, ult = full_mack()
    s2 = mack.sigmas(paid, cl["factors"])
    rows = bible["rows"]
    terms = mse_terms(paid, cl["factors"], projected, ult, s2, rows)
    sum_mse = sum(t["mse"] for t in terms)
    _, total_full = total_mse(paid, cl["factors"], projected, ult)
    total_mse_shown = money(total_full)
    total_se = D(str(bible["total_se"]))
    reserve = D(str(bible["total_reserve"]))
    ses = [D(str(r["se"])) for r in rows]
    young = next(t for t in terms if t["year"] == 2022)
    diag_tri = e3.cumulate(e3.diagonal_incremental())
    normal_tri = e3.cumulate(e3.INCREMENTAL)
    return to_json({
        "quotes_a": spread(QUOTES_A),
        "quotes_b": spread(QUOTES_B),
        "sigma": sigma_working(paid, cl["factors"], s2),
        "last_rule": last_step_rule(s2),
        "residuals_tiny": residual_cells(paid, td.YEARS, td.AGES),
        "illustration": {
            "label": LABEL, "years": e3.YEARS, "ages": e3.AGES, "push_year": e3.DIAGONAL_YEAR,
            "normal": residual_cells(normal_tri, e3.YEARS, e3.AGES),
            "diagonal": residual_cells(diag_tri, e3.YEARS, e3.AGES),
        },
        "mse": terms,
        "total": {
            "sum_mse": sum_mse, "se_if_unshared": money(sum_mse.sqrt()), "sum_se": money(sum(ses)),
            "total_mse": total_mse_shown, "covariance": money(total_mse_shown - sum_mse),
            "se": total_se, "reserve": reserve, "cv": bible["total_cv"],
        },
        "range": {
            "one_low": money(reserve - total_se), "one_high": money(reserve + total_se),
            "two_se": money(2 * total_se),
            "two_low": money(reserve - 2 * total_se), "two_high": money(reserve + 2 * total_se),
            "ay2022_two_se": money(2 * D(str(young["se"]))),
            "ay2022_two_low": money(D(str(young["reserve"])) - 2 * D(str(young["se"]))),
        },
    })


if __name__ == "__main__":
    import json
    print(json.dumps(extra(), indent=1))
