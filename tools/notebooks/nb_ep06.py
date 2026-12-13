"""Notebook for episode 6, The Compass: the ELR method, Bornhuetter-Ferguson and Benktander."""
from nb_ep05 import F_A2A, F_CL, F_PKG, IMPORTS

TITLE = "Episode 6: Expected loss ratio and Bornhuetter-Ferguson"
FILENAME = "ep06_bornhuetter_ferguson"

F_BF = '''def elr_method(premium, elr):
    """ELR method: the ultimate is the expected loss ratio times premium; ignores the data."""
    return elr * premium

def bf(tri, premium, elr, factors=None, tail=1.0):
    """Bornhuetter-Ferguson: latest + (1 - 1/CDF) x ELR x premium."""
    base = chain_ladder(tri, factors, tail)
    z = 1 / base["cdf"]                              # share developed = credibility given to the data
    expected = elr * premium
    reserve = (1 - z) * expected
    return pd.DataFrame({"latest": base["latest"], "cdf": base["cdf"], "z": z, "unpaid": 1 - z,
                         "expected": expected, "reserve": reserve, "ultimate": base["latest"] + reserve})

def benktander(tri, premium, elr, factors=None, tail=1.0, n_iters=2):
    """Benktander: apply BF again, each time with the previous ultimate as the prior (n_iters=1 is BF)."""
    base = chain_ladder(tri, factors, tail)
    unpaid = 1 - 1 / base["cdf"]
    ultimate = elr * premium
    for _ in range(n_iters):
        ultimate = base["latest"] + unpaid * ultimate
    return pd.DataFrame({"latest": base["latest"], "ultimate": ultimate, "reserve": ultimate - base["latest"]})

def pkg_ibnr(model):
    """A chainladder model's IBNR by accident year as a plain array (blank = nothing to come)."""
    return np.nan_to_num(model.ibnr_.values.ravel())'''

CELLS = [
    ("md", """# Episode 6 · Expected loss ratio and Bornhuetter-Ferguson

1. **The Tiny Triangle** — the ELR method, BF, the credibility blend and Benktander, against the screen.
2. **A real motor triangle** — the same on company 620, checked against `chainladder`.
3. **Your turn** — short exercises with checks.

New Python: joining a premium table to a triangle (both are indexed by accident year, so pandas
lines them up for you), functions with parameters (the ELR), comparison tables and grouped bar
charts, and `chainladder.BornhuetterFerguson` and `Benktander`."""),
    ("code", IMPORTS),
    ("md", "**Your functions so far** (episodes 4 and 5)."),
    ("code", F_A2A + "\n\n" + F_CL + "\n\n" + F_PKG),
    ("md", """## 1. The Tiny Triangle

### The ELR method

Ultimate = ELR × premium. Both `premium` and the triangle have accident years as their index,
so `elr * premium` is a column of four numbers, one per year. The data is ignored entirely, which
is why AY2021 (already fully paid at 168) still gets a reserve of 32."""),
    ("code", F_BF + """

ELR = fig["elr_method"]["elr"]
elr_ult = elr_method(premium, ELR)
elr_reserve = elr_ult - paid.ffill(axis=1).iloc[:, -1]
print(pd.DataFrame({"premium": premium, "ELR ultimate": elr_ult, "reserve": elr_reserve}))
for row in fig["elr_method"]["rows"]:
    assert abs(elr_ult[row["year"]] - row["ultimate"]) < 0.005 and abs(elr_reserve[row["year"]] - row["reserve"]) < 0.005
print("Total ELR reserve:", elr_reserve.sum(), "| on screen:", fig["elr_method"]["total_reserve"])
assert abs(elr_reserve.sum() - fig["elr_method"]["total_reserve"]) < 0.005"""),
    ("md", """### Bornhuetter-Ferguson

Keep what has been paid; use the ELR only for the part still to come:
reserve = (1 − 1/CDF) × ELR × premium. The function `bf` takes the ELR as a parameter, so
changing the assumption is a one-word edit."""),
    ("code", """bf_tiny = bf(paid, premium, ELR)
bf_tiny.round(4)"""),
    ("code", """for row in fig["bf"]["rows"]:
    ours = bf_tiny.loc[row["year"], "reserve"]
    flag = "" if abs(ours - row["reserve"]) < 0.0051 else "  <- differs"
    print(f"AY{row['year']}: reserve {ours:.4f} | on screen {row['reserve']}{flag}")
    assert abs(ours - row["reserve"]) <= 0.0101
print("Total BF reserve:", round(bf_tiny.reserve.sum(), 4), "| on screen:", fig["bf"]["total_reserve"])
assert abs(bf_tiny.reserve.sum() - fig["bf"]["total_reserve"]) < 0.005"""),
    ("md", """**Rounding.** AY2022: (1 − 1/1.05) × 224 = 10.6667. The screen shows 10.66 (it rounds the
unpaid share to 0.0476 first, 0.0476 × 224 = 10.66); Python keeps every decimal and gets 10.67.
The total, 151.11, agrees either way.

### BF is a credibility blend

BF ultimate = Z × chain-ladder ultimate + (1 − Z) × ELR ultimate, with Z = 1/CDF. Check it
numerically, then read the credibility by year: it is just the percentage developed."""),
    ("code", """cl_tiny = chain_ladder(paid)
blend = bf_tiny["z"] * cl_tiny["ultimate"] + (1 - bf_tiny["z"]) * elr_ult
assert np.allclose(blend, bf_tiny["ultimate"])
print("Z by year:", bf_tiny["z"].round(3).tolist(), "-> blend equals BF for every year")
assert [course_round(z, 4) for z in bf_tiny["z"]] == [r["z"] for r in fig["bf"]["rows"]]"""),
    ("md", """### Benktander

Apply BF again, with the BF ultimate as the new prior. It lands between BF and the chain ladder."""),
    ("code", """bk_tiny = benktander(paid, premium, ELR)
print(pd.DataFrame({"BF": bf_tiny["ultimate"], "Benktander": bk_tiny["ultimate"], "chain ladder": cl_tiny["ultimate"]}).round(2))
for row in fig["benktander"]["rows"]:
    print(f"AY{row['year']}: reserve {bk_tiny.loc[row['year'], 'reserve']:.4f} | on screen {row['reserve']}")
    assert abs(bk_tiny.loc[row["year"], "reserve"] - row["reserve"]) <= 0.0101
print("Total:", round(bk_tiny.reserve.sum(), 4), "| on screen:", fig["benktander"]["total_reserve"])
assert abs(bk_tiny.reserve.sum() - fig["benktander"]["total_reserve"]) <= 0.01"""),
    ("md", """**The package checks you.** Both methods need premium as `sample_weight`, a one-column triangle."""),
    ("code", """tiny_tri, tiny_prem = to_triangle(paid, "paid"), premium_triangle(premium)
assert np.allclose(pkg_ibnr(cl.BornhuetterFerguson(apriori=ELR).fit(tiny_tri, sample_weight=tiny_prem)), bf_tiny["reserve"])
assert np.allclose(pkg_ibnr(cl.Benktander(apriori=ELR, n_iters=2).fit(tiny_tri, sample_weight=tiny_prem)), bk_tiny["reserve"])
print("chainladder agrees on the Tiny Triangle: BF and Benktander")"""),
    ("code", """methods = pd.DataFrame({"ELR method": elr_reserve, "chain ladder": cl_tiny["reserve"],
                        "BF": bf_tiny["reserve"], "Benktander": bk_tiny["reserve"]})
print(methods.round(2)); print(methods.sum().round(2).to_dict())
ax = methods.plot.bar(figsize=(7, 3.5), rot=0)       # grouped bars: one group per accident year
ax.set_ylabel("reserve (AED thousands)"); plt.show()"""),
    ("md", """## 2. A real motor triangle

Company 620 paid triangle and net earned premium (US dollars, thousands). **Where does the ELR
come from?** Not from the same triangle's young years (circular, the episode's trap). We take the
chain-ladder loss ratio of the five oldest accident years, which are nearly complete, as a stand-in
for "a pricing assumption", and say so."""),
    ("code", """real, prem = load_cas(620, "ppauto"), cas_premium(620, "ppauto")
real_cl = chain_ladder(real)
loss_ratio = real_cl["ultimate"] / prem
print(loss_ratio.round(3).to_string())
real_elr = float(round(loss_ratio.loc[1988:1992].mean(), 2))
print("Chosen a priori ELR (rounded):", real_elr)"""),
    ("code", """real_bf, real_bk = bf(real, prem, real_elr), benktander(real, prem, real_elr)
real_methods = pd.DataFrame({"ELR method": elr_method(prem, real_elr) - real_cl["latest"],
                             "chain ladder": real_cl["reserve"], "BF": real_bf["reserve"], "Benktander": real_bk["reserve"]})
print(real_methods.round(0).astype(int).to_string()); print(real_methods.sum().round(0).astype(int).to_dict())
real_methods.plot.bar(figsize=(9, 3.5), rot=0).set_ylabel("reserve (US$ thousands)"); plt.show()"""),
    ("code", """real_tri, real_prem = to_triangle(real, "paid"), premium_triangle(prem)
pkg_bf = cl.BornhuetterFerguson(apriori=real_elr).fit(real_tri, sample_weight=real_prem)
pkg_bk = cl.Benktander(apriori=real_elr, n_iters=2).fit(real_tri, sample_weight=real_prem)
assert np.allclose(pkg_ibnr(pkg_bf), real_bf["reserve"], atol=0.01)
assert np.allclose(pkg_ibnr(pkg_bk), real_bk["reserve"], atol=0.01)
print(f"BF: ours {real_bf.reserve.sum():,.1f}, package {pkg_ibnr(pkg_bf).sum():,.1f}")
print(f"Benktander: ours {real_bk.reserve.sum():,.1f}, package {pkg_ibnr(pkg_bk).sum():,.1f}")"""),
    ("md", """Read the table: for the old years the three methods agree (the data dominates); for AY1997 the
choice matters most, and it is the ELR that drives BF there.

## 3. Your turn

**Exercise 1.** Tiny Triangle: the BF reserve for AY2023 if the ELR were **75%** instead of 80%."""),
    ("exercise", """bf_2023_75 = None
check("BF AY2023 at ELR 75%", bf_2023_75, (1 - 1 / 1.155) * 0.75 * 300, 0.001)""",
     """bf_2023_75 = bf(paid, premium, 0.75).loc[2023, "reserve"]
check("BF AY2023 at ELR 75%", bf_2023_75, (1 - 1 / 1.155) * 0.75 * 300, 0.001)"""),
    ("md", """**Exercise 2.** Tiny Triangle: which accident year's BF reserve moves most when the ELR rises
from 80% to 85%, and by how much? Give the **amount** (AED thousands)."""),
    ("exercise", """biggest_move = None
check("Largest BF move for +5 points of ELR", biggest_move, (1 - 1 / 1.7325) * 0.05 * 320, 0.001)""",
     """moves = bf(paid, premium, 0.85)["reserve"] - bf(paid, premium, 0.80)["reserve"]
biggest_move = moves.max()
check("Largest BF move for +5 points of ELR", biggest_move, (1 - 1 / 1.7325) * 0.05 * 320, 0.001)"""),
    ("md", """**Exercise 3.** Company 620: the credibility Z (percent, one number) that BF gives to the data
for accident year 1997."""),
    ("exercise", """z_1997 = None
check("Z for AY1997 (%)", z_1997, 100 / real_cl.loc[1997, "cdf"], 0.001)""",
     """z_1997 = 100 * real_bf.loc[1997, "z"]
check("Z for AY1997 (%)", z_1997, 100 / real_cl.loc[1997, "cdf"], 0.001)"""),
]
