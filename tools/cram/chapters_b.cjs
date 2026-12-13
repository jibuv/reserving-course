// chapters_b.cjs — cram sheet chapters for episodes 6–10. Every figure comes from F (bible-figures.json).
const n = (v, k = 0) => Number(v).toLocaleString("en-GB", { minimumFractionDigits: k, maximumFractionDigits: k });
const f4 = (v) => n(v, 4), m2 = (v) => n(v, 2);

module.exports = (F) => {
  const T = F.tiny, cl = T.paid_cl, bf = T.bf, cc = T.cape_cod, inc = T.incurred_cl, mk = T.mack;
  const ay = (y) => cl.rows.find((r) => r.year === y);
  const b24 = bf.rows.find((r) => r.year === 2024), b23 = bf.rows.find((r) => r.year === 2023);
  const e6 = F.ep06, e7 = F.ep07, e8 = F.ep08, e9 = F.ep09, e10 = F.ep10;
  const q = e10.quotes_a;
  return [
    {
      n: 6, sub: "When a year's own data say little, borrow a prior loss ratio",
      inThis: ["The ELR method", "Bornhuetter-Ferguson", "Credibility and Benktander"],
      left: [
        ["h", "Why the chain ladder wobbles"],
        `A young year's ultimate is one small, noisy cell times a big CDF. If AY2024's 160 had been ${e6.noise.noisy}, its ultimate would jump from ${m2(e6.noise.ultimate)} to ${m2(e6.noise.noisy_ultimate)} (+${m2(e6.noise.change)}).`,
        ["h", "The expected loss ratio method"],
        `Ultimate = **ELR × premium**; the ELR is set **a priori** from pricing, plans, older years or benchmarks. With ELR 80%, total reserve **${m2(T.elr_method.total_reserve)}**.`,
        ["box", "watch", [`The ELR method **ignores the year's own claims**: finished AY2021 still gets 0.80 × 250 − 168 = **${m2(T.plants.ay2021_elr_reserve)}**. That flaw is why Bornhuetter-Ferguson exists.`]],
        ["h", "Bornhuetter-Ferguson"],
        "Keep what has been paid; use the prior only for the part **still to come**: **reserve = percentage unpaid × ELR × premium**, with percentage unpaid = 1 − 1 ÷ CDF.",
        ["box", "example", [`AY2024: 1 − 1 ÷ ${f4(ay(2024).cdf)} = ${f4(b24.unpaid)}; ELR × premium = 0.80 × 320 = ${m2(b24.expected)}; reserve ${f4(b24.unpaid)} × ${m2(b24.expected)} = **${m2(b24.reserve)}**. AY2023: ${f4(b23.unpaid)} × ${m2(b23.expected)} = ${m2(b23.reserve)}.`, `Total BF **${m2(bf.total_reserve)}** against chain ladder ${m2(cl.total_reserve)} and ELR method ${m2(T.elr_method.total_reserve)}.`]],
      ],
      right: [
        ["h", "BF is a credibility blend"],
        `Ultimate = **Z × chain-ladder ultimate + (1 − Z) × ELR ultimate**, with **Z = 1 ÷ CDF**. Expand: Z × latest × CDF = latest, so the blend is latest + (1 − Z) × ELR × premium, exactly BF.`,
        `Z by year: ${bf.rows.map((r) => `${r.year} ${f4(r.z)}`).join(", ")}. Young years lean on the prior; mature years on their own data.`,
        ["h", "Benktander"],
        `Run BF again with the BF ultimate as the new prior. AY2024: ${m2(T.benktander.rows[3].bf_ultimate)} → **${m2(T.benktander.rows[3].ultimate)}**, between BF and the chain ladder (${m2(T.benktander.rows[3].cl_ultimate)}): weight ${f4(e6.benktander_blend.weight)} on the chain ladder.`,
        ["h", "Moving the prior"],
        `ELR from ${e6.shift.from_pct}% to ${e6.shift.to_pct}%: the ELR method's reserve rises by ${m2(e6.shift.elr_total)}, BF's by ${m2(e6.shift.bf_total)}, the chain ladder's by 0. BF only uses the prior for the unpaid share.`,
        ["box", "watch", [`An ELR taken from the same data is **circular**: BF then simply returns the chain ladder (AY2024 ${m2(e6.circular.reserve)}). An ELR that is just the plan silently drives the answer.`]],
        ["box", "try", ["Which method for AY2024 (57.7% developed) and which for AY2021 (fully developed)?", { text: "**Answer:** BF (or Benktander) for AY2024; the chain ladder for AY2021.", grey: true }]],
      ],
      code: ["def bf(latest, cdf, premium, elr):", "    unpaid = 1 - 1 / cdf", "    return unpaid * elr * premium          # reserve", "", "cl.BornhuetterFerguson(apriori=0.80).fit(paid, sample_weight=premium)", "cl.Benktander(apriori=0.80, n_iters=2).fit(paid, sample_weight=premium)"],
      check: [["CDF 1.155, premium 300, ELR 0.80. BF reserve?", "a) 32.21  b) 40.26  c) 30.00"], ["Z for a year with CDF 1.05?", "a) 0.0476  b) 0.9524  c) 1.05"], ["Raise the ELR. Which reserve does not move?", "a) BF  b) ELR method  c) chain ladder"]],
      answers: "1 a (0.1342 × 240), 2 b, 3 c.",
    },
    {
      n: 7, sub: "Estimate the loss ratio from the data instead of assuming it",
      inThis: ["Used-up premium", "The Cape Cod ELR", "On-level and decay"],
      left: [
        ["h", "The idea"],
        "Cape Cod (Stanard-Bühlmann) uses **one** loss ratio for every year, estimated from paid claims and the premium whose claims have already emerged.",
        ["h", "Used-up premium"],
        `**Used-up premium = premium ÷ CDF** (= premium × percentage developed). ${T.years.map((y) => `${y}: ${m2(cc.used_premium[String(y)])}`).join("; ")}. Total **${m2(cc.total_used)}**.`,
        ["box", "example", [`ELR_CC = total paid ÷ total used-up premium = ${cc.total_paid} ÷ ${m2(cc.total_used)} = **${f4(cc.elr)}**.`, `Then BF with that ELR: ${cc.rows.map((r) => m2(r.reserve)).join(" + ")} = **${m2(cc.total_reserve)}**.`]],
        ["box", "watch", [`Dividing paid by **all** premium gives ${f4(e7.naive.ratio)}: young years' claims have not emerged, so their premium must be shrunk first.`]],
      ],
      right: [
        ["h", "Why mature years weigh more"],
        `The Cape Cod ELR is a weighted average of each year's paid ÷ used-up, weighted by used-up premium. AY2024 has the most premium but the least used-up premium, so the least weight. Simple average of the ratios: ${f4(e7.averages.simple)}; Cape Cod: ${f4(cc.elr)}.`,
        ["h", "Adjust before you pool"],
        `**On-level premium**: restate old premium at today's rates. With a 5% rate rise in ${e7.on_level.year}, the older years' premium × 1.05 gives ELR **${f4(e7.on_level.elr)}** instead of ${f4(e7.on_level.elr_unadjusted)}, and AY2024's reserve ${m2(e7.on_level.reserve)} instead of ${m2(e7.on_level.reserve_unadjusted)}.`,
        "Claims may also need a **trend** adjustment. A **decay factor** below 1 gives nearby years more weight (generalised Cape Cod).",
        ["box", "watch", ["Pooling years with different rate levels, unadjusted, biases the ELR; one bad year can drag the pooled ratio for every year."]],
        ["box", "try", ["Premium 280, CDF 1.05. Used-up premium?", { text: `**Answer:** 280 ÷ 1.05 = **${m2(cc.used_premium["2022"])}**.`, grey: true }]],
      ],
      code: ["used = premium / cdf_at_latest", "elr_cc = latest.sum() / used.sum()", "reserve = (1 - 1 / cdf_at_latest) * elr_cc * premium", "", "cc = cl.CapeCod().fit(paid, sample_weight=premium)", "cc.apriori_                        # the estimated ELR"],
      check: [["Premium 320, CDF 1.7325. Used-up premium?", "a) 554.40  b) 184.70  c) 320"], ["Cape Cod ELR = …", "a) paid ÷ premium  b) paid ÷ used-up premium  c) ultimate ÷ premium"], ["Old years were priced 5% cheaper. Before pooling…", "a) ignore it  b) on-level their premium  c) drop them"]],
      answers: "1 b, 2 b, 3 b.",
    },
    {
      n: 8, sub: "Two views of the same claims, and what it means when they disagree",
      inThis: ["Paid and incurred", "Case-reserve changes", "Berquist-Sherman"],
      left: [
        ["h", "Two ledgers"],
        "**Paid**: cash out. Objective, but slow. **Incurred** = paid + case reserves: faster, but built on handlers' judgement.",
        ["box", "example", [`Incurred chain ladder: factors ${inc.factors.map((x) => f4(x.f)).join(", ")}; IBNR **${m2(inc.total_reserve)}** on top of case reserves ${Object.values(e8.case_open).join(" + ")} = ${m2(inc.case_total)}: total **${m2(inc.total_with_case)}**. Paid chain ladder: **${m2(cl.total_reserve)}**. Gap ${m2(e8.compare.total_gap)}.`, `Python at full precision gives IBNR ${m2(e8.full_precision_ibnr)}: the screen rounds factors to 4 decimals first.`]],
        ["h", "Paid-to-incurred"],
        `Latest diagonal: ${Object.entries(T.paid_to_incurred).map(([y, v]) => `${y} ${f4(v)}`).join(", ")}. Watch it by age: a rise means faster settlement or weaker case reserves.`,
        ["box", "remember", ["**Case reserve adequacy**: are the estimates enough? Compare what a case reserve became once the claim developed."]],
      ],
      right: [
        ["h", "When a policy changes"],
        `A claims manager raises case reserves **10%** on the latest diagonal. Every incurred factor that uses it rises: CDF(12) ${f4(inc.cdf["12"])} → ${f4(e8.strengthen.cdf["12"])}; IBNR ${m2(inc.total_reserve)} → ${m2(e8.strengthen.total_reserve)}. Nothing about the claims changed.`,
        ["box", "watch", ["Reading **case-reserve strengthening** as a rise in claims double-counts it. A faster **settlement rate** distorts paid the same way. Ask what changed in claims handling before trusting either ledger."]],
        ["h", "Fixes"],
        `**Berquist-Sherman**: restate the triangle to today's case-reserve adequacy (or settlement rate), then project. Here it brings the total back to ${m2(e8.berquist_sherman.total)}. **Munich chain ladder**: projects paid and incurred together using their ratio.`,
        ["box", "watch", [`Averaging the two answers (${m2(e8.compare.average_trap)}) hides the question: **why** do they differ?`]],
        ["box", "try", ["AY2024 paid 160, incurred 190. Case reserve open?", { text: "**Answer:** **30**.", grey: true }]],
      ],
      code: ["case = incurred - paid", "p2i = paid / incurred                    # a ratio triangle", "gap = (cl_paid - cl_incurred).abs() / cl_paid", "flag = gap > 0.05                        # look before averaging"],
      check: [["Incurred 172, paid 168. Case reserve?", "a) 340  b) 4  c) 1.02"], ["Case reserves strengthened last year. Incurred factors…", "a) rise  b) fall  c) stay"], ["Paid and incurred disagree by 12. First step?", "a) average  b) ask what changed  c) take the higher"]],
      answers: "1 b, 2 a, 3 b.",
    },
    {
      n: 9, sub: "Split the cost into how many and how much, and deal with inflation",
      inThis: ["Claim counts", "Frequency and severity", "Inflation by payment year"],
      left: [
        ["h", "Counts"],
        `Run the chain ladder on reported claim counts: factors ${T.counts_cl.factors.map((x) => f4(x.f)).join(", ")}; ultimate counts ${T.counts_cl.rows.map((r) => m2(r.ultimate)).join(", ")}.`,
        ["h", "Frequency and severity"],
        `**Frequency** = claims per unit of exposure (e.g. per vehicle-year). **Severity** = ultimate cost ÷ ultimate count: ${Object.entries(T.severity).map(([y, v]) => `${y} ${m2(v)}`).join(", ")} (AED thousands per claim).`,
        `Severity rose ${n(e9.severity_story.rise_pct, 1)}% from 2021 to 2024; about ${n(e9.severity_story.beyond_pct, 1)}% of that is beyond 5% a year of inflation.`,
        ["box", "remember", ["**Frequency-severity method**: ultimate = ultimate count × ultimate average cost. Useful when counts are stable but costs move."]],
      ],
      right: [
        ["h", "Claims inflation"],
        ["b", "Claims inflation is not general price inflation: repair labour, spare parts, court awards."],
        ["b", "**Superimposed inflation**: the part beyond general prices."],
        ["b", `An **index** restates money: ${T.inflation.amount} paid in 2021 at 5% a year is ${T.inflation.amount} × 1.05³ = **${m2(T.inflation.result)}** in 2024 money.`],
        ["h", "Deflate, project, re-inflate"],
        `Restate every incremental in 2024 money **by its payment year**, re-cumulate, run the chain ladder, then inflate each future payment to its own payment year: **${m2(e9.dpr.total)}** against the plain chain ladder's ${m2(e9.dpr.plain_total)}.`,
        ["box", "watch", [`**Double counting**: past inflation is already inside the factors. Adding 5% a year on top of the plain chain ladder gives ${m2(e9.dpr.twice_total)}, ${m2(e9.dpr.twice_extra)} too much. And index by **payment** year, never accident year.`]],
        ["box", "try", ["Ultimate 277.20, ultimate count 32.67. Severity?", { text: `**Answer:** **${m2(T.severity["2024"])}**.`, grey: true }]],
      ],
      code: ["index = pd.Series({2021: 100.0, 2022: 105.0, 2023: 110.25, 2024: 115.76})", "def adjust_for_inflation(inc, index, base=2024):", "    out = inc.copy()", "    for ay in inc.index:", "        for age in inc.columns:", "            pay = ay + age // 12 - 1                # payment year", "            if pay in index: out.loc[ay, age] *= index[base] / index[pay]", "    return out"],
      check: [["100 in 2022, 5% a year. In 2024 money?", "a) 110.25  b) 105.00  c) 115.76"], ["A payment at 24 months for AY2022 is indexed by…", "a) 2022  b) 2023  c) 2024"], ["Adding inflation to plain chain-ladder factors…", "a) is required  b) double-counts  c) has no effect"]],
      answers: "1 a, 2 b, 3 b.",
    },
    {
      n: 10, sub: "One number is not enough: Mack's standard error for the chain ladder",
      inThis: ["Variance from scratch", "Mack's assumptions", "Process and parameter error"],
      left: [
        ["h", "Spread from scratch"],
        `Five numbers ${q.values.join(", ")}: mean ${n(q.mean, 1)}; squared distances ${q.squares.join(", ")} sum to ${n(q.square_sum, 1)}.`,
        ["b", `**Variance**: divide by n → ${n(q.var_n, 1)} (the five numbers themselves); by n − 1 → ${n(q.var_n1, 1)} (an estimate from a sample). The course uses n − 1 for estimates.`],
        ["b", `**Standard deviation** = √variance: ${n(q.sd_n1, 2)}.`],
        ["b", "**Standard error**: the standard deviation of an **estimate**. **CV** = standard error ÷ estimate."],
        ["h", "Mack's three assumptions"],
        ["b", "Expected next value = factor × current value."],
        ["b", "Variance of the next value is proportional to the current value."],
        ["b", "Accident years are independent."],
        "Check them with **residual plots**: no pattern by age, accident year or calendar year.",
      ],
      right: [
        ["h", "σ², worked"],
        `For each step, σ² = Σ (C next − f × C)² ÷ C, divided by (n − 1). 12→24: (180 − 1.5 × 125)² ÷ 125 = 0.45 and (210 − 1.5 × 135)² ÷ 135 = 0.4167; sum 0.8667 ÷ 2 = **${f4(mk.sigma2[0])}**. Then ${f4(mk.sigma2[1])}, and ${f4(mk.sigma2[2])} by Mack's rule for the last step.`,
        ["box", "key", ["**Process error**: the future is random even with perfect factors. **Parameter error**: the factors are estimated from little data. mse(Rᵢ) = Ĉ² Σ (σ² ÷ f²)(1 ÷ Ĉₖ + 1 ÷ Σ Cₖ): the first term is process, the second parameter."]],
        ["box", "example", [mk.rows.slice(1).map((r) => `AY${r.year}: s.e. ${m2(r.se)}, CV ${n(r.cv, 1)}%`).join("; ") + ".", `Total **${m2(e10.total.se)}** (CV ${n(e10.total.cv, 1)}%): years share factors, so a covariance of ${m2(e10.total.covariance)} adds to the summed mse.`]],
        ["box", "watch", [`The youngest year has the largest **standard error**; AY2022 the largest **CV** (a small reserve). A standard error is **not a maximum**: ±2 s.e. is ${m2(e10.range.two_low)} to ${m2(e10.range.two_high)}.`]],
      ],
      code: ["def sigma2(tri, f, j):", "    rows = tri[tri.columns[j + 1]].notna()", "    c, nxt = tri.loc[rows, tri.columns[j]], tri.loc[rows, tri.columns[j + 1]]", "    return ((nxt - f[j] * c) ** 2 / c).sum() / (rows.sum() - 1)", "", "m = cl.MackChainladder().fit(cl.Development(sigma_interpolation=\"mack\").fit_transform(tri))", "m.summary_, m.total_mack_std_err_"],
      check: [["Squares sum to 10 for five numbers. Sample variance?", "a) 2.0  b) 2.5  c) 10"], ["Which error comes from estimating the factors?", "a) process  b) parameter  c) covariance"], ["s.e. 9.96 on a reserve of 10.15. CV?", "a) 98.1%  b) 1.02%  c) 9.96%"]],
      answers: "1 b, 2 b, 3 a.",
    },
  ];
};
