"""Worked figures for the reserving syllabus: the Tiny Triangle, computed exactly.

Amounts in AED thousands (motor portfolio). Change log 2026-12-13: paid at 12 months for
AY2022/AY2023 moved from 120/140 to 125/135 (sum still 360, so f12-24 stays 1.5) so the
12-24 link ratios vary and the Mack variance is not zero.
"""
import math

years = [2021, 2022, 2023, 2024]
paid = {2021: [100, 150, 160, 168], 2022: [125, 180, 203], 2023: [135, 210], 2024: [160]}
incurred = {2021: [130, 165, 170, 172], 2022: [150, 195, 210], 2023: [170, 225], 2024: [190]}
counts = {2021: [20, 24, 25, 25], 2022: [22, 27, 28], 2023: [25, 30], 2024: [26]}
premium = {2021: 250, 2022: 280, 2023: 300, 2024: 320}
ELR = 0.80
ages = [12, 24, 36, 48]

def factors(tri):
    out = []
    for j in range(3):
        num = sum(tri[y][j + 1] for y in years if len(tri[y]) > j + 1)
        den = sum(tri[y][j] for y in years if len(tri[y]) > j + 1)
        out.append((num, den, num / den))
    return out

def cdfs(f):
    c = [1.0] * 4
    for j in range(2, -1, -1):
        c[j] = c[j + 1] * f[j][2]
    return c

def chain_ladder(tri, label):
    f = factors(tri); c = cdfs(f)
    print(f"\n== {label} chain ladder")
    for j, (n, d, v) in enumerate(f):
        print(f"  f{ages[j]}-{ages[j+1]} = {n}/{d} = {v:.4f}")
    print("  CDF to ultimate by age:", {ages[j]: round(c[j], 4) for j in range(4)})
    ults = {}
    for y in years:
        latest = tri[y][-1]; age = len(tri[y]) - 1
        ults[y] = latest * c[age]
        print(f"  {y}: latest {latest} x {c[age]:.4f} = ult {ults[y]:.2f}, reserve {ults[y]-latest:.2f}")
    tot = sum(ults[y] - tri[y][-1] for y in years)
    print(f"  total reserve {tot:.2f}")
    return f, c, ults

f, c, ults = chain_ladder(paid, "PAID")
# simple-average factors
print("\n== simple average 12-24:", round(sum(paid[y][1] / paid[y][0] for y in [2021, 2022, 2023]) / 3, 4), "(weighted 1.5000), links",
      [round(paid[y][1] / paid[y][0], 4) for y in [2021, 2022, 2023]])
print("== individual 24-36:", [round(paid[y][2] / paid[y][1], 4) for y in [2021, 2022]])
fi, ci, ui = chain_ladder(incurred, "INCURRED")
print("\n== case reserves (incurred - paid) latest:", {y: incurred[y][-1] - paid[y][-1] for y in years})
print("== paid/incurred ratio latest:", {y: round(paid[y][-1] / incurred[y][-1], 3) for y in years})
fc, cc, uc = chain_ladder(counts, "COUNTS")
print("\n== average ultimate cost per claim (paid ult / count ult):", {y: round(ults[y] / uc[y], 3) for y in years})

print("\n== Expected loss ratio method (ELR %.2f)" % ELR)
for y in years:
    e = ELR * premium[y]; print(f"  {y}: ult {e:.2f}, reserve {e - paid[y][-1]:.2f}")
print("  total ELR reserve", round(sum(ELR * premium[y] - paid[y][-1] for y in years), 2))

print("\n== Bornhuetter-Ferguson (ELR %.2f)" % ELR)
bf_tot = 0
for y in years:
    cdf = c[len(paid[y]) - 1]; unpaid = 1 - 1 / cdf
    res = unpaid * ELR * premium[y]; bf_tot += res
    print(f"  {y}: % unpaid 1-1/{cdf:.4f} = {unpaid:.4f}; reserve = {unpaid:.4f} x {ELR*premium[y]:.1f} = {res:.2f}; ult {paid[y][-1]+res:.2f}")
print(f"  total BF reserve {bf_tot:.2f}")
print("  credibility Z = 1/CDF:", {y: round(1 / c[len(paid[y]) - 1], 4) for y in years})

print("\n== Benktander (one more BF iteration using BF ult as prior) 2024:")
cdf = c[0]; bf_ult = paid[2024][-1] + (1 - 1 / cdf) * ELR * premium[2024]
gb = paid[2024][-1] + (1 - 1 / cdf) * bf_ult
print(f"  BF ult {bf_ult:.2f} -> GB ult {gb:.2f} (CL ult {ults[2024]:.2f})")

print("\n== Cape Cod")
used = {y: premium[y] / c[len(paid[y]) - 1] for y in years}
elr_cc = sum(paid[y][-1] for y in years) / sum(used.values())
print("  used-up premium:", {y: round(used[y], 2) for y in years}, "sum", round(sum(used.values()), 2))
print(f"  ELR_CC = {sum(paid[y][-1] for y in years)} / {sum(used.values()):.2f} = {elr_cc:.4f}")
cc_tot = sum((1 - 1 / c[len(paid[y]) - 1]) * elr_cc * premium[y] for y in years)
print("  reserves:", {y: round((1 - 1 / c[len(paid[y]) - 1]) * elr_cc * premium[y], 2) for y in years}, "total", round(cc_tot, 2))

print("\n== Tail: exponential fit to (f-1) for ages 12,24,36")
xs = [1, 2, 3]; ys = [math.log(fv[2] - 1) for fv in f]
n = 3; mx = sum(xs) / n; my = sum(ys) / n
b = sum((x - mx) * (y - my) for x, y in zip(xs, ys)) / sum((x - mx) ** 2 for x in xs); a = my - b * mx
print(f"  ln(f-1) = {a:.4f} + {b:.4f} k ; decay per period e^b = {math.exp(b):.4f}")
tail = 1.0
for k in range(4, 60):
    tail *= 1 + math.exp(a + b * k)
print(f"  tail factor beyond 48 months = {tail:.4f}")

print("\n== Future cash flows by calendar year (paid CL)")
cf = {2025: 0.0, 2026: 0.0, 2027: 0.0}
for y in years:
    tri = paid[y]; age = len(tri) - 1; cur = tri[-1]
    for j in range(age, 3):
        nxt = cur * f[j][2]; cy = y + j + 1
        cf[cy] += nxt - cur; cur = nxt
print("  ", {k: round(v, 2) for k, v in cf.items()}, "sum", round(sum(cf.values()), 2))
r = 0.03
pv = sum(v / (1 + r) ** (k - 2024) for k, v in cf.items())
print(f"  PV at 3% (end of year) = {pv:.2f}; discount = {sum(cf.values()) - pv:.2f}")
mid = sum(v / (1 + r) ** (k - 2024 - 0.5) for k, v in cf.items())
print(f"  PV at 3% (mid-year) = {mid:.2f}")
dur = sum((k - 2024) * v / (1 + r) ** (k - 2024) for k, v in cf.items()) / pv
print(f"  duration (years) = {dur:.2f}")

print("\n== A vs E: expected 2025 payments", round(cf[2025], 2), "; if actual = 120 then A-E =", round(120 - cf[2025], 2))
print("== expected 2025 payment for AY2024 =", round(paid[2024][0] * f[0][2] - paid[2024][0], 2))

print("\n== inflation: 5% a year, 2021 claim of 100 in 2024 money =", round(100 * 1.05 ** 3, 2))

print("\n== incremental paid AY2022:", [paid[2022][0]] + [paid[2022][j] - paid[2022][j - 1] for j in (1, 2)])

print("\n== Mack (paid): sigma^2 per period, then standard error by year")
s2 = []
for j in range(3):
    rows = [y for y in years if len(paid[y]) > j + 1]
    if len(rows) > 1:
        s2.append(sum(paid[y][j] * (paid[y][j + 1] / paid[y][j] - f[j][2]) ** 2 for y in rows) / (len(rows) - 1))
    else:
        s2.append(min(s2[-1] ** 2 / s2[-2], s2[-2], s2[-1]))
print("  sigma^2:", [round(v, 4) for v in s2])
tot_mse = 0.0
for y in years:
    age = len(paid[y]) - 1; ult = ults[y]; mse = 0.0; cur = paid[y][-1]
    for k in range(age, 3):
        colsum = sum(paid[z][k] for z in years if len(paid[z]) > k + 1)
        mse += s2[k] / f[k][2] ** 2 * (1 / cur + 1 / colsum)
        cur *= f[k][2]
    mse *= ult ** 2
    res = ult - paid[y][-1]
    print(f"  {y}: reserve {res:.2f}, s.e. {math.sqrt(mse):.2f}" + (f", CV {math.sqrt(mse)/res:.1%}" if res else ""))
print("  (total s.e. needs the covariance term; computed in the episode 10 figure plug-in)")

print("\n== teaching plants")
print("  AY2021 paid 168 x tail 1.0199 =", round(168 * tail, 2), "vs incurred 172 (case reserve 4 still open)")
print("  ELR method gives closed AY2021 a reserve of", ELR * premium[2021] - paid[2021][-1])
