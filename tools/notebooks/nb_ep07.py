"""Notebook for episode 7, The Cape: Cape Cod (Stanard-Buhlmann)."""
from nb_ep05 import F_A2A, F_CL, F_PKG, IMPORTS
from nb_ep06 import F_BF

TITLE = "Episode 7: Cape Cod"
FILENAME = "ep07_cape_cod"

F_CC = '''def cape_cod_elr(tri, premium, factors=None, tail=1.0, on_level=None):
    """Cape Cod ELR = total paid to date / total used-up premium, with used-up = premium / CDF.
    on_level: optional Series multiplying each year's premium to today's rate level first."""
    base = chain_ladder(tri, factors, tail)
    prem = premium if on_level is None else premium * on_level
    used = prem / base["cdf"]
    return float(base["latest"].sum() / used.sum()), used

def cape_cod(tri, premium, factors=None, tail=1.0, on_level=None):
    """Cape Cod: BF with the pooled ELR estimated from the data (built from bf and cape_cod_elr)."""
    elr, used = cape_cod_elr(tri, premium, factors, tail, on_level)
    out = bf(tri, premium, elr, factors, tail)
    out["used_premium"] = used
    return elr, out'''

CELLS = [
    ("md", """# Episode 7 · Cape Cod

1. **The Tiny Triangle** — used-up premium, the pooled ELR and the Cape Cod reserve.
2. **A real motor triangle** — Cape Cod on company 620, checked against `chainladder.CapeCod`.
3. **Your turn** — short exercises with checks.

New Python: weighted averages with arrays (`(x * w).sum() / w.sum()` and `np.average`), building
one method out of another (`bf(..., elr=cape_cod_elr(...))`), and `chainladder.CapeCod`."""),
    ("code", IMPORTS),
    ("md", "**Your functions so far** (episodes 4 to 6)."),
    ("code", F_A2A + "\n\n" + F_CL + "\n\n" + F_PKG + "\n\n" + F_BF),
    ("md", """## 1. The Tiny Triangle

**Used-up premium** = premium ÷ CDF: the share of each year's premium whose claims have
emerged so far. The Cape Cod ELR is total paid ÷ total used-up premium, a weighted average of
the years' paid loss ratios in which mature years count for more."""),
    ("code", F_CC + """

tiny_cl = chain_ladder(paid)
used = premium / tiny_cl["cdf"]
print(used.round(4).to_string())
for y, shown in fig["cape_cod"]["used_premium"].items():
    print(f"AY{y}: used-up premium {used[int(y)]:.4f} | on screen {shown}")
    assert abs(used[int(y)] - shown) < 0.0051
print("total used-up:", round(used.sum(), 4), "| on screen:", fig["cape_cod"]["total_used"])"""),
    ("code", """elr_cc, cc_tiny = cape_cod(paid, premium)
print(f"Cape Cod ELR = {tiny_cl['latest'].sum():.0f} / {used.sum():.2f} = {elr_cc:.6f} | on screen {fig['cape_cod']['elr']}")
assert tiny_cl["latest"].sum() == fig["cape_cod"]["total_paid"]
assert abs(elr_cc - fig["cape_cod"]["elr"]) < 0.00051
for row in fig["cape_cod"]["rows"]:
    ours = cc_tiny.loc[row["year"], "reserve"]
    print(f"AY{row['year']}: reserve {ours:.4f} | on screen {row['reserve']}")
    assert abs(ours - row["reserve"]) <= 0.011
print("Total:", round(cc_tiny.reserve.sum(), 4), "| on screen:", fig["cape_cod"]["total_reserve"])
assert abs(cc_tiny.reserve.sum() - fig["cape_cod"]["total_reserve"]) < 0.011"""),
    ("md", """**Rounding.** The screen rounds the ELR to 77.1% before using it; Python keeps 0.770983.
The reserves differ in the second decimal at most.

**Why mature years weigh more, automatically.** In the weighted average, each year's weight is its
used-up premium. A year with 58% developed counts 58% as much as a finished one:"""),
    ("code", """paid_lr = tiny_cl["latest"] / premium
weights = used / used.sum()
print(pd.DataFrame({"paid loss ratio": paid_lr.round(4), "weight": weights.round(4)}))
assert abs(np.average(tiny_cl["latest"] / used, weights=used) - elr_cc) < 1e-12   # same number, another way
print("np.average of paid/used-up, weighted by used-up premium:", round(np.average(tiny_cl["latest"] / used, weights=used), 6))"""),
    ("md", """**The package checks you.** `chainladder.CapeCod` estimates the same pooled ELR (its `apriori_`)."""),
    ("code", """tiny_tri, tiny_prem = to_triangle(paid, "paid"), premium_triangle(premium)
pkg_cc = cl.CapeCod().fit(tiny_tri, sample_weight=tiny_prem)
print("package ELR:", round(float(pkg_cc.apriori_.values.ravel()[0]), 6), "| ours:", round(elr_cc, 6))
assert abs(float(pkg_cc.apriori_.values.ravel()[0]) - elr_cc) < 1e-9
assert np.allclose(pkg_ibnr(pkg_cc), cc_tiny["reserve"])"""),
    ("md", """### Adjusting premium to today's level

If older years were written at lower rates, their premium is not comparable. Multiplying each
year's premium by an on-level factor first, and pooling, gives a different ELR. The factors
below are an illustration only (older years under-priced by 5% a year); the Tiny Triangle has no rate history."""),
    ("code", """on_level = pd.Series({2021: 1.05 ** 3, 2022: 1.05 ** 2, 2023: 1.05, 2024: 1.0})
elr_adj, cc_adj = cape_cod(paid, premium, on_level=on_level)
print(f"Cape Cod ELR unadjusted {elr_cc:.4f} -> on-level {elr_adj:.4f}; reserve {cc_tiny.reserve.sum():.2f} -> {cc_adj.reserve.sum():.2f}")"""),
    ("md", """(The ELR now applies to on-level premium, so the BF step above still uses the *unadjusted*
premium; a full treatment would on-level and trend both. This is the intro the episode promises.)

## 2. A real motor triangle

Company 620, paid, with net earned premium. The ten years have different maturity, so the pooled
ELR leans on the older years."""),
    ("code", """real, prem = load_cas(620, "ppauto"), cas_premium(620, "ppauto")
real_elr, real_cc = cape_cod(real, prem)
print(f"Cape Cod ELR: {real_elr:.4f}")
real_cc[["latest", "cdf", "used_premium", "reserve", "ultimate"]].round(1)"""),
    ("code", """real_tri, real_prem = to_triangle(real, "paid"), premium_triangle(prem)
pkg_real = cl.CapeCod().fit(real_tri, sample_weight=real_prem)
pkg_elr = float(pkg_real.apriori_.values.ravel()[0])
print(f"ELR: ours {real_elr:.6f} | package {pkg_elr:.6f}")
print(f"Reserve: ours {real_cc.reserve.sum():,.1f} | package {np.nan_to_num(pkg_real.ibnr_.values.ravel()).sum():,.1f}")
assert abs(real_elr - pkg_elr) < 1e-9
assert np.allclose(np.nan_to_num(pkg_real.ibnr_.values.ravel()), real_cc["reserve"], atol=0.01)"""),
    ("md", """**Comparing BF and Cape Cod.** The only difference is where the ELR comes from."""),
    ("code", """bf_real = bf(real, prem, 0.88)
pd.DataFrame({"chain ladder": chain_ladder(real)["reserve"], "BF (ELR 0.88)": bf_real["reserve"],
              f"Cape Cod ({real_elr:.3f})": real_cc["reserve"]}).round(0).astype(int)"""),
    ("md", """**One bad year can drag the ELR.** Double the 1996 paid amounts (a pretend large loss) and watch
the pooled ELR and the reserve move:"""),
    ("code", """spiked = real.copy()
spiked.loc[1996] = spiked.loc[1996] * 2
elr_spiked, cc_spiked = cape_cod(spiked, prem)
print(f"ELR {real_elr:.4f} -> {elr_spiked:.4f}; reserve {real_cc.reserve.sum():,.0f} -> {cc_spiked.reserve.sum():,.0f}")"""),
    ("md", """## 3. Your turn

**Exercise 1.** Tiny Triangle: the used-up premium of accident year 2024."""),
    ("exercise", """used_2024 = None
check("Used-up premium AY2024", used_2024, 320 / 1.7325, 0.001)""",
     """used_2024 = cape_cod_elr(paid, premium)[1][2024]
check("Used-up premium AY2024", used_2024, 320 / 1.7325, 0.001)"""),
    ("md", """**Exercise 2.** Tiny Triangle: the Cape Cod reserve for AY2024 (full precision)."""),
    ("exercise", """cc_2024 = None
check("Cape Cod reserve AY2024", cc_2024, float(pkg_cc.ibnr_.values.ravel()[3]), 0.001)""",
     """cc_2024 = cape_cod(paid, premium)[1].loc[2024, "reserve"]
check("Cape Cod reserve AY2024", cc_2024, float(pkg_cc.ibnr_.values.ravel()[3]), 0.001)"""),
    ("md", """**Exercise 3.** Company 620: the Cape Cod ELR if only accident years **1993 onwards** are pooled.
(Hint: keep the rows from 1993 and only the columns that still have data, `.loc[1993:, :60]`; slice the premium with `.loc[1993:]`.)"""),
    ("exercise", """recent = real.loc[1993:, :60]\nelr_1993 = None
expected_elr = cl.CapeCod().fit(to_triangle(recent, "paid"), sample_weight=premium_triangle(prem.loc[1993:])).apriori_.values.ravel()[0]
check("Cape Cod ELR, 1993 on", elr_1993, float(expected_elr), 1e-6)""",
     """recent = real.loc[1993:, :60]
elr_1993 = cape_cod_elr(recent, prem.loc[1993:])[0]
expected_elr = cl.CapeCod().fit(to_triangle(recent, "paid"), sample_weight=premium_triangle(prem.loc[1993:])).apriori_.values.ravel()[0]
check("Cape Cod ELR, 1993 on", elr_1993, float(expected_elr), 1e-6)"""),
]
