"""tiny_data.py: the Tiny Triangle, the course's running example (SYLLABUS.md section 4).

A small motor book. Amounts in AED thousands; accident years 2021-2024; development ages in
months; valued 31 Dec 2024. Each triangle maps an accident year to its cumulative values at
ages 12, 24, 36, 48 (later years have fewer ages observed).

Change log 2026-12-13: paid at 12 months for AY2022/AY2023 is 125/135 (was 120/140), so the
12-24 link ratios vary while the 12-24 factor stays 540/360 = 1.5.
"""
from rounding import D

CURRENCY = "AED"
UNITS = "AED thousands"
VALUATION_DATE = "2024-12-31"
YEARS = [2021, 2022, 2023, 2024]
AGES = [12, 24, 36, 48]

PAID = {2021: [100, 150, 160, 168], 2022: [125, 180, 203], 2023: [135, 210], 2024: [160]}
INCURRED = {2021: [130, 165, 170, 172], 2022: [150, 195, 210], 2023: [170, 225], 2024: [190]}
COUNTS = {2021: [20, 24, 25, 25], 2022: [22, 27, 28], 2023: [25, 30], 2024: [26]}
PREMIUM = {2021: 250, 2022: 280, 2023: 300, 2024: 320}
ELR = D("0.80")          # prior expected loss ratio
DISCOUNT_RATE = D("0.03")
INFLATION_RATE = D("0.05")
AVE_ACTUAL_2025 = D(120)  # illustrative actual 2025 payments for the A vs E example


def triangle(raw):
    """A copy of a triangle with Decimal values."""
    return {year: [D(v) for v in row] for year, row in raw.items()}


def latest(tri, year):
    return tri[year][-1]


def latest_age_index(tri, year):
    return len(tri[year]) - 1
