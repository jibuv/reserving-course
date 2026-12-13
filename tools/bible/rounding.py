"""rounding.py: exact decimal arithmetic and the course's rounding rule.

The rule (course bible, section 1): anything shown is computed from the rounded numbers shown
beside it, so a learner who redoes the sum by hand gets exactly the figure on screen. Every
calculation that produces a shown figure therefore rounds with `shown()` at each displayed step,
using half-up rounding (what a learner does by hand), never binary floating point.
"""
from decimal import ROUND_HALF_UP, Decimal, getcontext

getcontext().prec = 28

FACTOR_DP = 4   # development factors, CDFs, ratios, credibility weights
MONEY_DP = 2    # amounts in AED thousands


def D(value):
    """A Decimal from an int, a string or another Decimal (never from a float)."""
    if isinstance(value, float):
        raise TypeError("pass a string, not a float, to keep figures exact")
    return value if isinstance(value, Decimal) else Decimal(value)


def shown(value, dp):
    """Round half-up to dp decimals, as a learner would on paper."""
    return D(value).quantize(Decimal(1).scaleb(-dp), rounding=ROUND_HALF_UP)


def factor(value):
    return shown(value, FACTOR_DP)


def money(value):
    return shown(value, MONEY_DP)


def to_json(value):
    """Decimals to plain numbers for JSON; lists and dicts are converted recursively."""
    if isinstance(value, Decimal):
        return int(value) if value == value.to_integral_value() and value.as_tuple().exponent >= 0 else float(value)
    if isinstance(value, dict):
        return {str(k): to_json(v) for k, v in value.items()}
    if isinstance(value, (list, tuple)):
        return [to_json(v) for v in value]
    return value
