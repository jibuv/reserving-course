"""development.py: link ratios, age-to-age factors, CDFs and the chain ladder (episodes 3-4, 8-9).

Every function takes a triangle {year: [cumulative values]} of Decimals and returns shown
(rounded) figures, each computed from the rounded figures before it.
"""
from rounding import factor, money
from tiny_data import AGES, YEARS


def link_ratios(tri):
    """Individual later / earlier ratios: {(year, from_index): ratio}, 4 dp."""
    return {(y, j): factor(tri[y][j + 1] / tri[y][j]) for y in YEARS for j in range(len(tri[y]) - 1)}


def volume_weighted(tri):
    """Age-to-age factors as column sum / column sum, one per step (12-24, 24-36, 36-48)."""
    out = []
    for j in range(len(AGES) - 1):
        rows = [y for y in YEARS if len(tri[y]) > j + 1]
        num = sum(tri[y][j + 1] for y in rows)
        den = sum(tri[y][j] for y in rows)
        out.append({"from": AGES[j], "to": AGES[j + 1], "years": rows, "num": num, "den": den,
                    "f": factor(num / den)})
    return out


def simple_average(tri, j):
    """Mean of the shown link ratios for step j, from the 4 dp ratios on screen."""
    ratios = [r for (y, k), r in sorted(link_ratios(tri).items()) if k == j]
    return {"ratios": ratios, "average": factor(sum(ratios) / len(ratios))}


def cdfs(factors):
    """Cumulative development factor at each age, built from the oldest age down:
    CDF(48) = 1; CDF(age) = f(age) x CDF(next age), each product rounded to 4 dp."""
    out = [None] * len(AGES)
    out[-1] = factor(1)
    for j in range(len(AGES) - 2, -1, -1):
        out[j] = factor(factors[j]["f"] * out[j + 1])
    return out


def chain_ladder(tri):
    """Factors, CDFs, and per year: latest x CDF = ultimate; reserve = ultimate - latest."""
    f = volume_weighted(tri)
    c = cdfs(f)
    rows = []
    for y in YEARS:
        age = len(tri[y]) - 1
        ult = money(tri[y][-1] * c[age])
        rows.append({"year": y, "age": AGES[age], "latest": tri[y][-1], "cdf": c[age],
                     "ultimate": ult, "reserve": ult - tri[y][-1],
                     "developed": factor(1 / c[age])})
    return {"factors": f, "cdf": dict(zip(AGES, c)), "rows": rows,
            "total_reserve": sum(r["reserve"] for r in rows),
            "total_ultimate": sum(r["ultimate"] for r in rows)}


def ladder(tri, factors):
    """Project the lower triangle one step at a time (the ladder animation):
    {year: [values at every age]}, each new value = previous shown value x factor, 2 dp."""
    out = {}
    for y in YEARS:
        row = list(tri[y])
        for j in range(len(row) - 1, len(AGES) - 1):
            row.append(money(row[-1] * factors[j]["f"]))
        out[y] = row
    return out


def incrementals(tri):
    """Incremental triangle: the first value, then differences of cumulatives."""
    return {y: [row[0]] + [row[j] - row[j - 1] for j in range(1, len(row))] for y, row in tri.items()}
