"""Notebook for episode 12, The Balance Sheet: cash flows and discounting."""
from nb_ep05 import F_A2A, F_CL, F_PKG, IMPORTS
from nb_ep09 import F_FULL
from nb_ep10 import F_MACK

TITLE = "Episode 12: From reserve to balance sheet"
FILENAME = "ep12_balance_sheet"

F_PV = '''def present_value(flows, rates, mid_year=False):
    """PV = sum of flow / (1 + r_t)^t. flows: Series by calendar year (first year = t 1); rates: one rate, or one per year (a yield curve)."""
    t = np.arange(1, len(flows) + 1) - (0.5 if mid_year else 0.0)
    r = np.broadcast_to(np.asarray(rates, dtype=float), len(flows))
    discount = (1 + r) ** t
    return pd.DataFrame({"t": t, "flow": flows.values, "factor": discount, "pv": flows.values / discount}, index=flows.index)

def duration(table):
    """Weighted average time to payment: sum of t x PV / sum of PV."""
    return float((table["t"] * table["pv"]).sum() / table["pv"].sum())

def accounts_summary(best_estimate, flows, rate, risk_adjustment, ulae_rate=0.0):
    """A short table for the accounts: undiscounted, discounted, plus an expense load and a risk adjustment."""
    pv = present_value(flows, rate)["pv"].sum()
    return pd.Series({"best estimate, undiscounted": best_estimate, "unallocated expense load": ulae_rate * best_estimate,
                      "discount": pv - best_estimate, "best estimate, discounted": pv,
                      "risk adjustment (illustrative)": risk_adjustment,
                      "liability, discounted + expenses + risk adjustment": pv + ulae_rate * pv + risk_adjustment})'''

CELLS = [
    ("md", """# Episode 12 · From reserve to balance sheet

1. **The Tiny Triangle** — a cash-flow table from the projection, present values, duration and a table for the accounts.
2. **A real motor triangle** — the same on company 620; the cash flows are checked against `chainladder`.
3. **Your turn** — short exercises with checks.

New Python: building a cash-flow table from the projected triangle (accident year × calendar year),
vectorised discounting with a yield curve, and a summary table. The loss-reserve rules of IFRS 17, the UAE
regulator and Solvency II are in the episode; this notebook does the arithmetic, and the
risk adjustment and expense load below are **illustrations**, not regulatory figures."""),
    ("code", IMPORTS),
    ("md", "**Your functions so far**, with `full_square` and `future_by_calendar_year` (episode 9)."),
    ("code", F_A2A + "\n\n" + F_CL + "\n\n" + F_PKG + "\n\n" + F_FULL + "\n\n" + F_MACK),
    ("md", """## 1. The Tiny Triangle

### The cash-flow pattern

Project the full square, take the incrementals, keep the cells that are still in the future, and
group them by **calendar** year. (Mixing up accident year and calendar year here is the episode's trap:
the table's rows are payment years and its columns are the accident years the money belongs to.)"""),
    ("code", """cash = future_by_calendar_year(paid)
cash.round(2)"""),
    ("code", """flows = cash.sum(axis=1)
print(flows.round(2).to_dict(), "| on screen:", fig["cash_flows"]["flows"])
for cy, row in fig["cash_flows"]["by_accident_year"].items():
    for ay, shown in row.items():
        assert abs(cash.loc[int(cy), int(ay)] - shown) < 0.0051
assert all(abs(flows[int(y)] - v) < 0.0051 for y, v in fig["cash_flows"]["flows"].items())
print("Total:", round(flows.sum(), 2), "= the chain-ladder reserve", fig["paid_cl"]["total_reserve"])
assert abs(flows.sum() - fig["paid_cl"]["total_reserve"]) < 0.005"""),
    ("md", """### Discounting

Present value = Σ cash flow ÷ (1 + r)ᵗ, with t = 1, 2, 3 for payments at the end of 2025, 2026, 2027.
Money paid later is worth less today, so the discounted reserve is smaller. `present_value` takes
one rate or a whole **yield curve** (one rate per year) because NumPy applies the arithmetic to every year at once."""),
    ("code", F_PV + """

end = present_value(flows, 0.03)
print(end.round(4))
print("PV:", round(end.pv.sum(), 2), "| on screen:", fig["pv_end_year"]["pv"], "| discount:", round(flows.sum() - end.pv.sum(), 2), "(screen", fig["pv_end_year"]["discount"], ")")
assert abs(end.pv.sum() - fig["pv_end_year"]["pv"]) < 0.0051
for ours, shown in zip(end["pv"], fig["pv_end_year"]["terms"]):
    assert abs(ours - shown["pv"]) < 0.0051"""),
    ("md", """**Mid-year timing** (payments spread through the year, so t = 0.5, 1.5, 2.5) discounts less:"""),
    ("code", """mid = present_value(flows, 0.03, mid_year=True)
print("PV mid-year:", round(mid.pv.sum(), 2), "| on screen:", fig["pv_mid_year"]["pv"])
assert abs(mid.pv.sum() - fig["pv_mid_year"]["pv"]) < 0.0051"""),
    ("md", """**A yield curve** (an illustration: 2% at one year rising to 4% at three) discounts each year at its own rate. **Duration** is the weighted average time to payment."""),
    ("code", """curve = present_value(flows, [0.02, 0.03, 0.04])
print("PV on the curve:", round(curve.pv.sum(), 2))
print("duration (3% flat):", round(duration(end), 4), "| on screen:", fig["duration"]["duration"], "| weighted sum", round((end.t * end.pv).sum(), 2), "(screen", fig["duration"]["weighted"], ")")
assert abs(duration(end) - fig["duration"]["duration"]) < 0.0051"""),
    ("md", """### A table for the accounts

Best estimate undiscounted, the discount, the discounted best estimate, then a **risk adjustment**
(here an illustration: the 75th percentile less the mean, with a normal curve and the Mack standard
error of episode 10) and an **expense load** (an assumed 5% for unallocated expenses; in practice from the
paid-to-paid ratio method of the episode). A framework fixes the real definitions."""),
    ("code", """tiny_se = mack(paid)[1]
risk_adj = 0.6745 * tiny_se
accounts_summary(flows.sum(), flows, 0.03, risk_adj, ulae_rate=0.05).round(2)"""),
    ("md", """## 2. A real motor triangle

Company 620, paid, at the end of 1997 (US dollars, thousands). Future payments by calendar year,
1998 to 2006, with the package's own cash-flow table as a check."""),
    ("code", """real = load_cas(620, "ppauto")
real_cash = future_by_calendar_year(real)
real_flows = real_cash.sum(axis=1)
print(real_flows.round(0).astype(int).to_dict())
print("Total", round(real_flows.sum(), 1), "= chain-ladder reserve", round(chain_ladder(real).reserve.sum(), 1))
real_cash.plot.bar(stacked=True, figsize=(8, 3.5), legend=False, xlabel="calendar year of payment", ylabel="US$ thousands"); plt.show()"""),
    ("code", """model = cl.Chainladder().fit(to_triangle(real, "paid"))
future = model.full_triangle_.cum_to_incr().dev_to_val().to_frame()
future = future.loc[:, [c for c in future.columns if str(c)[:4].isdigit() and 1998 <= int(str(c)[:4]) <= 2006]]
pkg_flows = future.sum()
pkg_flows.index = [int(str(c)[:4]) for c in pkg_flows.index]
print("package cash flows:", pkg_flows.round(0).astype(int).to_dict())
assert np.allclose(pkg_flows.sort_index().values, real_flows.sort_index().values, atol=0.5)"""),
    ("code", """flat = present_value(real_flows, 0.03)
rising = present_value(real_flows, np.linspace(0.03, 0.05, len(real_flows)))
print(f"undiscounted {real_flows.sum():,.0f} | 3% flat {flat.pv.sum():,.0f} | rising curve {rising.pv.sum():,.0f} | duration {duration(flat):.2f} years")
accounts_summary(real_flows.sum(), real_flows, 0.03, 0.6745 * mack(real)[1], ulae_rate=0.05).round(0)"""),
    ("md", """Reserves that pay out over nine years are discounted more than the Tiny Triangle's three: the
longer the duration, the larger the effect of the rate.

## 3. Your turn

**Exercise 1.** Tiny Triangle: the present value if the discount rate is **2%** (end-of-year payments)."""),
    ("exercise", """pv_2 = None
check("PV at 2%", pv_2, 111.15 / 1.02 + 35.55 / 1.02 ** 2 + 13.2 / 1.02 ** 3, 0.001)""",
     """pv_2 = present_value(flows, 0.02)["pv"].sum()
check("PV at 2%", pv_2, 111.15 / 1.02 + 35.55 / 1.02 ** 2 + 13.2 / 1.02 ** 3, 0.001)"""),
    ("md", """**Exercise 2.** Tiny Triangle: how much of the 2026 cash flow belongs to accident year 2024?
(Use the `cash` table: rows are calendar years, columns accident years.)"""),
    ("exercise", """ay2024_in_2026 = None
check("AY2024 paid in 2026", ay2024_in_2026, 24.0, 0.0051)""",
     """ay2024_in_2026 = cash.loc[2026, 2024]
check("AY2024 paid in 2026", ay2024_in_2026, 24.0, 0.0051)"""),
    ("md", """**Exercise 3.** Company 620: the discount (undiscounted minus present value) at 3% flat, in US$ thousands."""),
    ("exercise", """discount_620 = None
check("Discount at 3%, company 620", discount_620, real_flows.sum() - flat.pv.sum(), 0.5)""",
     """discount_620 = real_flows.sum() - present_value(real_flows, 0.03)["pv"].sum()
check("Discount at 3%, company 620", discount_620, real_flows.sum() - flat.pv.sum(), 0.5)"""),
]
