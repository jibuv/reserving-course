"""tail.py: the tail factor by exponential decay (episode 5).

Take logarithms of the excess development (f - 1) at steps k = 1, 2, 3; fit the straight line
ln(f - 1) = a + b k by least squares; extend the fitted factors 1 + e^(a + b k) beyond the last
age and multiply them. a, b and the decay e^b are shown to 4 dp, and the tail is computed from
the shown a and b (the product of many factors is done by the computer, not by hand).
"""
from rounding import D, factor, shown

LAST_STEP = 60  # extend to k = 59 (fitted excess is below 1e-20 long before this)


def fit(factors):
    xs = [D(k) for k in range(1, len(factors) + 1)]
    ys = [(f["f"] - 1).ln() for f in factors]
    n = D(len(xs))
    mx, my = sum(xs) / n, sum(ys) / n
    b = sum((x - mx) * (y - my) for x, y in zip(xs, ys)) / sum((x - mx) ** 2 for x in xs)
    a = my - b * mx
    return {"x": xs, "ln_excess": [shown(y, 6) for y in ys], "a": factor(a), "b": factor(b)}


def tail_factor(factors):
    line = fit(factors)
    a, b = line["a"], line["b"]
    tail = D(1)
    first = len(factors) + 1
    fitted = []
    for k in range(first, LAST_STEP):
        step = 1 + (a + b * k).exp()
        tail *= step
        if k < first + 3:
            fitted.append({"k": k, "f": factor(step)})
    return dict(line, decay=factor(b.exp()), next_factors=fitted, tail=factor(tail))
