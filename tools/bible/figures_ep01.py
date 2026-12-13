"""figures_ep01.py: episode 1's own figures, the crash of 3 March 2023 (course bible section 2).

A plausible illustration, not data: a car is hit at a junction in Dubai. Two claims follow,
own damage to the policyholder's car (short-tail, settled within two months) and a third-party
injury claim from the other driver (long-tail, payments over about three years). Amounts are in
AED (not thousands). The crash is a story thread only: its amounts are never added into the
Tiny Triangle.

Every event carries the payment made on that day and the case reserve left open after it. The
insurer's view at a valuation date is then: paid so far, case reserves open, and (with
hindsight, because we know the final cost) IBNR = ultimate - paid - case, split into IBNER
(more to come on reported claims) and pure IBNR (claims not reported yet).
"""
from datetime import date

from rounding import D, to_json

CRASH_DATE = date(2023, 3, 3)
PLACE = "a junction in Dubai"

# (part, iso date, kind, label, payment that day, case reserve open after the event)
EVENTS = [
    ("own_damage", "2023-03-03", "occurred", "Crash at the junction", 0, 0),
    ("own_damage", "2023-03-04", "reported", "Policyholder reports the damage", 0, 0),
    ("own_damage", "2023-03-06", "estimate", "Handler's first estimate", 0, 15000),
    ("own_damage", "2023-04-10", "payment", "Garage repair paid", 15000, 0),
    ("own_damage", "2023-05-02", "settled", "Car hire paid; claim closed", 1400, 0),
    ("injury", "2023-03-03", "occurred", "The other driver is hurt", 0, 0),
    ("injury", "2023-06-20", "reported", "Lawyer's letter arrives", 0, 0),
    ("injury", "2023-06-25", "estimate", "Handler's first estimate", 0, 60000),
    ("injury", "2023-10-15", "payment", "Medical bills paid", 22000, 38000),
    ("injury", "2024-03-10", "estimate", "Estimate raised after a medical report", 0, 88000),
    ("injury", "2024-08-20", "payment", "Loss of earnings paid", 30000, 58000),
    ("injury", "2026-02-14", "settled", "Court award paid; claim closed", 65000, 0),
]

# The dates at which the episode splits the insurer's view.
SNAPSHOTS = ["2023-03-31", "2023-12-31", "2024-12-31", "2026-02-14"]
PARTS = ["own_damage", "injury"]


def _d(iso):
    return date.fromisoformat(iso)


def events(part=None):
    """The events as dicts, in date order (optionally one part only)."""
    out = []
    for p, iso, kind, label, paid, case in EVENTS:
        if part is None or p == part:
            out.append({"part": p, "date": iso, "kind": kind, "label": label, "paid": D(paid), "case": D(case)})
    return out


def _first(part, kind):
    return next(e for e in events(part) if e["kind"] == kind)


def part_summary(part):
    """Dates, delays in days, payments and the final cost of one part of the claim."""
    evs = events(part)
    reported = _first(part, "reported")["date"]
    settled = _first(part, "settled")["date"]
    payments = [e for e in evs if e["paid"] > 0]
    return {
        "occurred": CRASH_DATE.isoformat(),
        "reported": reported,
        "first_estimate": _first(part, "estimate")["case"],
        "first_estimate_date": _first(part, "estimate")["date"],
        "settled": settled,
        "reporting_delay_days": (_d(reported) - CRASH_DATE).days,
        "settlement_delay_days": (_d(settled) - _d(reported)).days,
        "life_days": (_d(settled) - CRASH_DATE).days,
        "payments": [{"date": e["date"], "label": e["label"], "paid": e["paid"]} for e in payments],
        "ultimate": sum((e["paid"] for e in evs), D(0)),
    }


def view(part, iso):
    """One part's position at a date: reported or not, paid so far, case open, IBNER or pure IBNR."""
    at = _d(iso)
    seen = [e for e in events(part) if _d(e["date"]) <= at]
    ultimate = part_summary(part)["ultimate"]
    reported = any(e["kind"] == "reported" for e in seen)
    paid = sum((e["paid"] for e in seen), D(0))
    case = seen[-1]["case"] if seen else D(0)
    rest = ultimate - paid - case
    return {
        "reported": reported, "paid": paid, "case": case,
        "ibner": rest if reported else D(0), "pure_ibnr": D(0) if reported else rest,
    }


def snapshot(iso):
    """The whole crash at a date: each part, and paid + case + IBNR = ultimate."""
    parts = {p: view(p, iso) for p in PARTS}
    tot = {k: sum((parts[p][k] for p in PARTS), D(0)) for k in ("paid", "case", "ibner", "pure_ibnr")}
    tot["ibnr"] = tot["ibner"] + tot["pure_ibnr"]
    tot["incurred"] = tot["paid"] + tot["case"]
    tot["reserve"] = tot["case"] + tot["ibnr"]
    tot["ultimate"] = tot["incurred"] + tot["ibnr"]
    return {"date": iso, "parts": parts, **tot}


def dataframe_rows():
    """The own-damage claim's five events, as the episode's first pandas DataFrame holds them."""
    return [{"date": e["date"], "event": e["kind"], "paid": e["paid"], "case": e["case"]} for e in events("own_damage")]


def extra():
    od, inj = part_summary("own_damage"), part_summary("injury")
    return to_json({
        "crash": {
            "date": CRASH_DATE.isoformat(), "place": PLACE, "units": "AED",
            "events": events(),
            "own_damage": od, "injury": inj,
            "ultimate": od["ultimate"] + inj["ultimate"],
            "snapshots": {iso: snapshot(iso) for iso in SNAPSHOTS},
            "dataframe": dataframe_rows(),
            "dataframe_paid_total": sum((r["paid"] for r in dataframe_rows()), D(0)),
        },
    })
