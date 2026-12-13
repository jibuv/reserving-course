"""Notebook for episode 13, The Check-up: actual versus expected and back-testing."""
from nb_ep05 import F_A2A, F_CL, F_PKG, IMPORTS
from nb_ep09 import F_FULL
from nb_ep10 import F_MACK

TITLE = "Episode 13: Monitoring: actual versus expected"
FILENAME = "ep13_actual_vs_expected"

F_AVE = '''def expected_next_year(tri, factors=None):
    """Payments the pattern expects in the next calendar year, by accident year: latest x (factor at its age - 1)."""
    f = age_to_age(tri) if factors is None else pd.Series(factors, dtype=float)
    f = np.append(f.values, 1.0)                       # a year at the last age has nothing more to come
    a = tri.notna().sum(axis=1).values - 1
    latest = tri.ffill(axis=1).iloc[:, -1]
    return pd.Series(latest.values * (f[a] - 1), index=tri.index, name="expected")

def ave_report(expected, actual):
    """Actual versus expected by accident year, with a total row. A - E > 0 means more was paid than expected (adverse)."""
    table = pd.DataFrame({"expected": expected, "actual": actual})
    table["A - E"] = table["actual"] - table["expected"]
    table["A - E %"] = 100 * table["A - E"] / table["expected"].where(table["expected"] > 0)
    total = table[["expected", "actual", "A - E"]].sum()
    total["A - E %"] = 100 * total["A - E"] / total["expected"]
    table.loc["Total"] = total
    return table'''

CELLS = [
    ("md", """# Episode 13 · Monitoring: actual versus expected

1. **The Tiny Triangle** — expected 2025 payments, A − E against an illustrative actual of 120, and the question of significance.
2. **A real motor triangle** — a **back-test**: project company 620 at the end of 1997, then compare with the 1998 diagonal that was held back in the CAS file, and with everything paid afterwards.
3. **Your turn** — short exercises with checks.

New Python: an A vs E report as a function (so a quarterly run is one call), reusing the functions of earlier
notebooks, and exporting tables and charts."""),
    ("code", IMPORTS),
    ("md", "**Your functions so far**, plus the new `expected_next_year` and `ave_report`."),
    ("code", F_A2A + "\n\n" + F_CL + "\n\n" + F_PKG + "\n\n" + F_FULL + "\n\n" + F_MACK + "\n\n" + F_AVE),
    ("md", """## 1. The Tiny Triangle

### What the pattern expects next year

For each accident year, expected payment = latest paid × (next age-to-age factor − 1). AY2024: 160 × 1.5 − 160 = 80."""),
    ("code", """expected = expected_next_year(paid)
print(expected.round(2).to_dict(), "| total", round(expected.sum(), 2))
assert abs(expected.sum() - fig["ave"]["expected"]) < 0.005
for ay, shown in fig["ave"]["by_accident_year"].items():
    assert abs(expected[int(ay)] - shown) < 0.005
print("matches the screen:", fig["ave"]["by_accident_year"])"""),
    ("md", """### Actual versus expected

The episode supposes 120 arrives in 2025. Then A − E = 120 − 111.15 = +8.85, which is +8.0% of expected:
more was paid than the pattern said (**adverse** development for this period)."""),
    ("code", """actual_total = fig["ave"]["actual"]            # illustrative: 120
diff = actual_total - expected.sum()
print(f"A - E = {actual_total} - {expected.sum():.2f} = {diff:.2f}  ({100 * diff / expected.sum():.1f}%) | on screen: {fig['ave']['difference']}, {fig['ave']['percent']}%")
assert abs(diff - fig["ave"]["difference"]) < 0.005 and abs(100 * diff / expected.sum() - fig["ave"]["percent"]) < 0.05"""),
    ("md", """### Noise or signal?

Compare the difference with the reserve's standard error from episode 10 (36.03 for the whole run-off).
8.85 is about a quarter of it: well inside the noise. (The standard error of **one year's** payments is smaller than that of the whole run-off, so this is a generous yardstick; with one quarter of data the answer is "wait", not "re-reserve".)"""),
    ("code", """se = mack(paid)[1]
print(f"A - E / Mack total s.e. = {diff:.2f} / {se:.2f} = {diff / se:.2f}")
assert abs(se - fig["mack"]["total_se"]) < 0.005"""),
    ("md", """## 2. A real motor triangle: back-testing

`load_cas(620)` is what was known at the end of 1997. `load_cas_full(620)` also holds the later diagonals.
We project from 1997, then look at what happened."""),
    ("code", """known = load_cas(620, "ppauto")
full = load_cas_full(620, "ppauto")
exp_real = expected_next_year(known)
act_real = pd.Series({ay: full.loc[ay, 12 * (1998 - ay + 1)] - full.loc[ay, 12 * (1997 - ay + 1)] for ay in known.index if 1998 - ay + 1 <= 10},
                     name="actual").reindex(known.index).fillna(0.0)
report = ave_report(exp_real, act_real)
report.round(1)"""),
    ("code", """model = cl.Chainladder().fit(to_triangle(known, "paid"))
nxt = model.full_triangle_.cum_to_incr().dev_to_val().to_frame()
col = [c for c in nxt.columns if str(c)[:4] == "1998"][0]
pkg_expected = np.nan_to_num(nxt[col].values)
print("package expected 1998 payments agree:", np.allclose(pkg_expected, exp_real.values, atol=0.01))
assert np.allclose(pkg_expected, exp_real.values, atol=0.01)
ax = report.drop(index="Total")[["expected", "actual"]].plot.bar(figsize=(8, 3.3), rot=0)
ax.set_ylabel("paid in 1998 (US$ thousands)"); plt.show()"""),
    ("md", """**Back-test of the whole reserve.** The 1997 reserve is the total the projection says is still to
be paid (to age 120). The CAS file shows what was paid. Development = reserve − actual subsequent
payments: positive is **favourable** (the reserve was more than needed), negative **adverse**."""),
    ("code", """cl_known = chain_ladder(known)
actual_runoff = full[120] - cl_known["latest"]                # what was in fact paid after 1997, to age 120
runoff = pd.DataFrame({"reserve at 1997": cl_known["reserve"], "paid since": actual_runoff})
runoff["development"] = runoff["reserve at 1997"] - runoff["paid since"]
runoff.loc["Total"] = runoff.sum()
print(runoff.round(0).astype(int))
mack_se = mack(known)[1]
dev_total = runoff.loc["Total", "development"]
print(f"Total development {dev_total:,.0f} = {dev_total / mack_se:.2f} Mack standard errors ({mack_se:,.0f})")"""),
    ("md", """Reading it: a difference of well under two standard errors would not, on its own, justify a change to the
pattern; a difference that is the same sign in *every* accident year suggests a systematic shift (a changed pattern or tail) rather than noise.

**Automate it.** The report is one function call; exporting is `to_csv`, `to_excel` or a saved chart.
Here the CSV goes to text and the chart to an in-memory image, so nothing is written to disk."""),
    ("code", """import io
csv_text = report.round(2).to_csv()
print(csv_text.splitlines()[0]); print(csv_text.splitlines()[-1])
buffer = io.BytesIO(); ax.figure.savefig(buffer, format="png", dpi=100)
print("chart image:", len(buffer.getvalue()), "bytes")"""),
    ("md", """## 3. Your turn

**Exercise 1.** Tiny Triangle: the expected 2025 payment for accident year 2023 (a function of its latest paid, 210, and the 24-36 factor 1.1)."""),
    ("exercise", """exp_2023 = None
check("Expected AY2023", exp_2023, 21.0, 0.0051)""",
     """exp_2023 = expected_next_year(paid)[2023]
check("Expected AY2023", exp_2023, 21.0, 0.0051)"""),
    ("md", """**Exercise 2.** If 100 instead of 120 arrived in 2025, what would A − E be as a percentage of expected?
(Negative means favourable.)"""),
    ("exercise", """ave_100 = None
check("A - E % with 100 paid", ave_100, 100 * (100 - 111.15) / 111.15, 0.01)""",
     """ave_100 = 100 * (100 - expected.sum()) / expected.sum()
check("A - E % with 100 paid", ave_100, 100 * (100 - 111.15) / 111.15, 0.01)"""),
    ("md", """**Exercise 3.** Company 620: the total actual payments in 1998 (all accident years), from the held-back diagonal."""),
    ("exercise", """actual_1998 = None
check("Actual paid in 1998", actual_1998, report.loc["Total", "actual"], 0.5)""",
     """actual_1998 = act_real.sum()
check("Actual paid in 1998", actual_1998, report.loc["Total", "actual"], 0.5)"""),
]
