"""mack.py: the Mack model's standard errors for the chain-ladder reserve (episode 10).

sigma^2 for step k = sum over years of (C[i,k+1] - f_k C[i,k])^2 / C[i,k], divided by (n - 1);
the last step (one ratio only) uses Mack's rule min(s_{k-1}^4 / s_{k-2}^2, s_{k-2}^2, s_{k-1}^2).
For each year:  mse = Cult^2 x sum over its future steps k of
                (sigma_k^2 / f_k^2) x (1 / C[i,k] + 1 / sum_j C[j,k]),
where C[i,k] is the year's value at age k (projected where needed, from the ladder), and the
column sum runs over years that have age k + 1 observed. The first part is process error, the
second parameter error. Total adds Mack's covariance term. Shown figures: sigma^2 to 4 dp,
standard errors to 2 dp. Exception to the rounding rule: the formula runs on full-precision
sigma^2, because no learner does it by hand and the notebook checks it against the chainladder
package (rounded sigma^2 would move the total by 0.01).
"""
from rounding import D, factor, money, shown
from tiny_data import AGES, YEARS


def sigmas(tri, factors):
    """Full-precision sigma^2 per step (round with factor() to show)."""
    out = []
    for j, f in enumerate(factors):
        rows = [y for y in YEARS if len(tri[y]) > j + 1]
        if len(rows) > 1:
            out.append(sum((tri[y][j + 1] - f["f"] * tri[y][j]) ** 2 / tri[y][j] for y in rows) / (len(rows) - 1))
        else:
            a, b = out[-2], out[-1]
            out.append(min(b * b / a, a, b))
    return out


def column_sum(tri, k):
    return sum(tri[y][k] for y in YEARS if len(tri[y]) > k + 1)


def standard_errors(tri, factors, projected, ultimates):
    s2 = sigmas(tri, factors)
    rows, coef = [], {}
    for y in YEARS:
        age = len(tri[y]) - 1
        process = parameter = D(0)
        coef[y] = D(0)
        for k in range(age, len(AGES) - 1):
            w = s2[k] / factors[k]["f"] ** 2
            process += w / projected[y][k]
            parameter += w / column_sum(tri, k)
            coef[y] += 2 * w / column_sum(tri, k)
        ult = ultimates[y]
        mse = ult * ult * (process + parameter)
        reserve = ult - tri[y][-1]
        se = money(mse.sqrt())
        rows.append({"year": y, "reserve": reserve, "process_mse": shown(ult * ult * process, 2),
                     "parameter_mse": shown(ult * ult * parameter, 2), "se": se,
                     "cv": shown(se / reserve * 100, 1) if reserve else None, "_mse": mse})
    total_mse = sum(r["_mse"] for r in rows)
    for i, y in enumerate(YEARS):
        younger = sum(ultimates[z] for z in YEARS[i + 1:])
        total_mse += ultimates[y] * younger * coef[y]
    for r in rows:
        del r["_mse"]
    total_reserve = sum(r["reserve"] for r in rows)
    total_se = money(total_mse.sqrt())
    return {"sigma2": [factor(v) for v in s2], "rows": rows, "total_reserve": total_reserve, "total_se": total_se,
            "total_cv": shown(total_se / total_reserve * 100, 1)}
