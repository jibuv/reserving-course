// chapters_c.cjs — cram sheet chapters for episodes 11–14 and the capstone. Figures from F.
const n = (v, k = 0) => Number(v).toLocaleString("en-GB", { minimumFractionDigits: k, maximumFractionDigits: k });
const f4 = (v) => n(v, 4), m2 = (v) => n(v, 2);

module.exports = (F) => {
  const T = F.tiny, cl = T.paid_cl, mk = T.mack;
  const r11 = F.ep11.real, s11 = r11.stages[r11.stages.length - 1].summary, t11 = F.ep11.tiny;
  const perc = (q) => s11.percentiles.find((x) => x.p === q).value;
  const e12 = F.ep12, cf = T.cash_flows, pv = T.pv_end_year, e13 = F.ep13, back = e13.back, sens = F.ep14.sensitivity, memo = F.ep14.memo, CAP = F.ep15;
  return [
    {
      n: 11, sub: "Simulate the whole distribution of the reserve, not just one number",
      inThis: ["Simulation", "The ODP model", "The bootstrap and percentiles"],
      left: [
        ["h", "Simulation in one paragraph"],
        "Draw random numbers from a model many times, record each result, and read the **histogram**: its middle, its spread and its tails. A **seed** makes the random numbers repeat, so the result can be checked.",
        ["h", "The over-dispersed Poisson model"],
        "A **GLM** for incremental claims: expected incremental = e^(row effect + column effect). The **log link** means effects multiply. Its fitted reserve equals the chain-ladder reserve **exactly**.",
        ["box", "example", [`Tiny Triangle: fitted reserve ${m2(t11.cl_reserve)}; ${t11.cells} cells, ${t11.parameters} parameters, **${t11.dof} degrees of freedom**; dispersion φ = ${f4(t11.phi)}. Too small to bootstrap for real: it shows the mechanics only.`]],
        ["h", "The bootstrap"],
        ["b", "Fit the model; compute **Pearson residuals** = (actual − expected) ÷ √expected."],
        ["b", "Resample residuals to build a pseudo-triangle of other possible pasts."],
        ["b", "Refit it; project; add **process variance** for the future's own randomness."],
        ["b", "Repeat thousands of times."],
      ],
      right: [
        ["h", "A real motor book"],
        ["img", "histogram", 300, 153],
        ["box", "example", [`CAS company ${r11.grcode}, US$ thousands, ${n(r11.sims)} simulations: mean **${n(s11.mean)}**, standard deviation ${n(s11.sd)} (CV ${n(s11.cv, 1)}%). 50th ${n(perc(50))}, **75th ${n(perc(75))}**, 99.5th ${n(perc(99.5))}.`, `Mack's standard error on the same triangle: ${n(r11.mack_se)}. Two methods, one answer.`]],
        ["box", "remember", ["**Percentile** = the value a given share of outcomes fall below. 99.5% is the solvency standard: a 1-in-200-year outcome."]],
        ["box", "watch", ["Too few simulations make the tails noise. The mean is not \"safe\": half the outcomes are above it. Negative incrementals break the Poisson's √expected and need care."]],
        ["box", "try", ["The board asks for a reserve sufficient 75% of the time. Which number?", { text: `**Answer:** the 75th percentile, ${n(perc(75))}.`, grey: true }]],
      ],
      code: ["rng = np.random.default_rng(2026)", "draws = rng.choice(residuals, size=(10_000, n_cells))", "", "boot = cl.BootstrapODPSample(n_sims=1000, random_state=42).fit_transform(paid)", "sims = cl.Chainladder().fit(boot).ibnr_.sum(\"origin\").values.ravel()", "np.percentile(sims, [50, 75, 99.5])"],
      check: [["Actual 55, expected 50.6. Pearson residual?", "a) 0.62  b) 4.4  c) 0.087"], ["The ODP model's reserve equals…", "a) BF  b) the chain ladder  c) Mack"], ["A 99.5th percentile from 100 simulations is…", "a) reliable  b) noise  c) the mean"]],
      answers: "1 a (4.4 ÷ √50.6), 2 b, 3 b.",
    },
    {
      n: 12, sub: "Turn the estimate into the figure in the accounts and the solvency return",
      inThis: ["Cash flows and present value", "Expenses and margins", "IFRS 17 and Solvency II"],
      left: [
        ["h", "Cash flows"],
        "Each projected step of the ladder is a future payment, in calendar year = accident year + age ÷ 12 − 1. Add each calendar year's payments.",
        ["img", "cashflows", 300, 123],
        ["h", "Discounting"],
        `A dirham paid next year is worth less than a dirham today. **PV = Σ cash flow ÷ (1 + r)ᵗ**: at 3%, ${pv.terms.map((t) => `${m2(t.flow)} ÷ ${n(t.factor, 4)}`).join(" + ")} = **${m2(pv.pv)}**. Discount ${m2(pv.discount)}; mid-year payments ${m2(T.pv_mid_year.pv)}; **duration** ${n(T.duration.duration, 2)} years.`,
        ["h", "Expenses"],
        `**ALAE**: costs tied to one claim (lawyers, experts). **ULAE**: running the claims department. Illustration: ULAE ${m2(e12.lic.ulae_undiscounted)}, present value ${m2(e12.lic.ulae_pv)}.`,
      ],
      right: [
        ["h", "Margins above the best estimate"],
        ["b", `**IFRS 17 risk adjustment**: compensation for bearing non-financial risk, at a disclosed confidence level. Illustration at ${e12.ra.level_pct}%: ${m2(e12.ra.ra)}.`],
        ["b", `**Solvency II risk margin**: the cost of holding capital, at a cost-of-capital rate of 6% (4.75% from 30 January 2027). Illustration: ${m2(e12.coc.now.margin)}.`],
        ["box", "example", [`**IFRS 17 liability for incurred claims** (illustration): claims ${m2(e12.lic.claims_pv)} + ULAE ${m2(e12.lic.ulae_pv)} = best estimate ${m2(e12.lic.best_estimate)}, + risk adjustment ${m2(e12.lic.ra)} = **${m2(e12.lic.total)}**.`]],
        ["h", "The frameworks (as of " + F.as_of + ")"],
        ["b", "**IFRS 17**: discounted best estimate + risk adjustment; a **claims development table**, undiscounted, comparing actual claims with earlier estimates."],
        ["b", "**UAE**: the Central Bank regulates insurers; the financial regulations list the technical provisions (outstanding claims, IBNR, expense reserves…) and require an appointed actuary. Check the current rulebook before using any rule."],
        ["b", "**Solvency II**: technical provisions = best estimate + risk margin."],
        ["box", "watch", ["Discount only where the framework asks; never forget expenses; and keep calendar years and accident years apart in the cash-flow table."]],
      ],
      code: ["cf = proj.diff(axis=1)                        # future increments", "cf[\"cy\"] = ...                                 # accident year + age/12 - 1", "flows = cf.groupby(\"cy\").sum()", "t = flows.index - 2024", "pv = (flows / (1 + 0.03) ** t).sum()"],
      check: [["35.55 paid in 2026, valued end-2024 at 3%. PV?", "a) 33.51  b) 34.51  c) 36.62"], ["AY2023's payment at 36 months falls in…", "a) 2024  b) 2025  c) 2026"], ["IFRS 17 LIC = discounted best estimate +…", "a) risk adjustment  b) premium  c) IBNR"]],
      answers: "1 a (÷ 1.0609), 2 b, 3 a.",
    },
    {
      n: 13, sub: "Check the reserve against what actually happens, year by year",
      inThis: ["Actual versus expected", "Roll-forward and run-off", "Back-testing"],
      left: [
        ["h", "Actual versus expected"],
        "The selected pattern says what should be paid next period: **latest × (next factor − 1)**, one step. Compare with what arrives.",
        ["box", "example", [`Expected 2025 payments **${m2(T.ave.expected)}**: ${Object.entries(T.ave.by_accident_year).map(([y, v]) => `AY${y} ${m2(v)}`).join(", ")} (AY2024: 160 × 1.5 − 160). If ${T.ave.actual} arrives: **A − E = +${m2(T.ave.difference)}** (+${n(T.ave.percent, 1)}%), adverse.`]],
        ["h", "Between full reviews"],
        ["b", "**Roll-forward**: update last year's reserve with this year's payments and expected movements."],
        ["b", "**Run-off**: how last year's reserve turned out. **Favourable** development: it was more than enough; **adverse**: not enough."],
        ["b", "Insurers publish it in **claims development tables**."],
        ["box", "remember", ["The UAE financial regulations' own credibility test is an A vs E: how claims developed in the last twelve months against last year's projection."]],
      ],
      right: [
        ["h", "Noise or signal?"],
        "Judge a gap against its uncertainty. One quarter's difference is usually noise; the same direction quarter after quarter is a signal. Mack's standard error is for the whole reserve, so use it as a rough yardstick for one year's payments.",
        ["box", "example", [`**Back-test** on a real book (CAS company ${back.company}, US$ thousands), valued at ${back.valued}: expected ${back.next_year} payments **${n(back.expected_total)}**, actual **${n(back.actual_total)}**, A − E ${n(back.diff_total)} (${n(back.pct_total, 1)}%). Ultimates at ten years: projected ${n(back.projected_total)}, actual ${n(back.actual_ult_total)} (${n(back.ult_pct_total, 1)}%).`]],
        ["box", "watch", ["Re-reserving after one noisy quarter chases noise. Comparing against a pattern that has since changed makes every quarter look wrong."]],
        ["box", "try", ["Latest 203 at 36 months, next factor 1.05. Expected next-year payment?", { text: "**Answer:** 203 × 0.05 = **10.15**.", grey: true }]],
      ],
      code: ["expected = latest * (next_factor - 1)", "ave = pd.DataFrame({\"expected\": expected, \"actual\": actual})", "ave[\"A-E\"] = ave.actual - ave.expected", "ave[\"%\"] = 100 * ave[\"A-E\"] / ave.expected", "ave.to_csv(\"ave_q1.csv\")"],
      check: [["Expected 111.15, actual 120. A − E?", "a) +8.85  b) −8.85  c) +8.0"], ["Actual below expected is…", "a) adverse  b) favourable  c) an error"], ["Back-testing compares…", "a) two methods  b) an old projection with the outcome  c) paid and incurred"]],
      answers: "1 a, 2 b, 3 b.",
    },
    {
      n: 14, sub: "The classic ways reserving goes wrong, as cases to diagnose",
      inThis: ["Repair tickets", "One change at a time", "The reserve memo"],
      left: [
        ["h", "Repair tickets"],
        ["b", "**Paid against incurred** disagree (159.90 against 147.62): find what changed in claims handling."],
        ["b", "**Business mix**: a new, slower line mixed in raises young years' factors."],
        ["b", "**Large and catastrophe losses** (the 2024 UAE floods): take them out, reserve them separately."],
        ["b", "**Calendar-year effects**: a whole diagonal high; inflation, a new system, a court ruling."],
        ["b", "**Negative incrementals**: salvage from written-off cars and **subrogation** from the at-fault driver's insurer."],
        ["b", "**Data errors**: duplicated transactions, wrong dates, a missing diagonal."],
        ["box", "remember", [`Rising cost per claim ${m2(T.severity["2021"])} → ${m2(T.severity["2024"])} is partly inflation and partly something else: diagnose before you reserve.`]],
      ],
      right: [
        ["h", "Sensitivity: one change at a time"],
        `From the paid chain ladder's ${m2(sens.base)}: 12→24 factor 1.4500 / 1.5500 → ${m2(sens.factor[0].change)} / +${m2(sens.factor[1].change)}. BF ELR 75% / 85% → ${m2(sens.elr[0].change)} / +${m2(sens.elr[1].change)}. Adding the tail → +${m2(sens.tail_change)}.`,
        ["box", "watch", [`Changing two assumptions together moves the reserve by +${m2(sens.both.change)}, not the +${m2(sens.both.sum_alone)} of each alone: the effects interact and the cause is hidden. Never present one number without a range.`]],
        ["box", "example", [`**The memo**: best estimate **${m2(memo.best)}** (chain ladder AY2021–23, BF for AY2024), the range from the sensitivities, and each key judgement with its effect.`]],
        ["box", "try", ["A cumulative paid value falls from one age to the next. Two likely causes?", { text: "**Answer:** a recovery (salvage or subrogation), or a data error.", grey: true }]],
      ],
      code: ["checks = {", "    \"no future dates\": (tx.paid_on <= \"2024-12-31\").all(),", "    \"no duplicate ids\": tx.id.is_unique,", "    \"counts never fall\": (counts.diff(axis=1).fillna(0) >= 0).all().all(),", "    \"totals reconcile\": abs(tx.paid.sum() - inc.sum().sum()) < 0.01,", "}"],
      check: [["A new slower line is mixed in. Young factors…", "a) rise  b) fall  c) stay"], ["Best practice for assumptions?", "a) all at once  b) one at a time  c) never"], ["Subrogation is…", "a) recovery from another insurer  b) a reopened claim  c) a large loss"]],
      answers: "1 a, 2 b, 3 a.",
    },
    {
      n: 15, title: "Capstone: a real reserve review", sub: "Every method on a real motor book, then the outcome that was held back",
      inThis: ["Data, methods, uncertainty", "The memo", "What actually happened"],
      left: [
        ["h", "The book"],
        `${CAP.company}, US ${CAP.line}, from the CAS Loss Reserving Database. Valued at 31 December ${CAP.valuation}; US$ thousands. Data checks: positive values, paid never falls, paid below incurred: all pass.`,
        ["h", "The methods"],
        ["b", `Paid chain ladder: **${n(CAP.paid_cl.total)}** (the package at full precision: 70,571).`],
        ["b", `Bornhuetter-Ferguson, prior ${n(CAP.prior_elr * 100, 1)}% from 1988–1992: **${n(CAP.bf.total)}**.`],
        ["b", `Cape Cod, estimated ELR ${n(CAP.cape_cod.elr * 100, 1)}%: **${n(CAP.cape_cod.total)}**.`],
        ["b", `Incurred: ${n(CAP.case_total)} of case reserves and IBNR **${n(CAP.incurred_cl.total)}**: negative, so case reserves look more than adequate.`],
        ["box", "key", [`Chosen: chain ladder to 1994, BF from 1995: **${n(CAP.chosen.total)}**. Mack standard error ${n(CAP.mack_total_se)}; present value at 3% ${n(CAP.pv_3pct)}.`]],
      ],
      right: [
        ["h", "The outcome"],
        ["box", "example", [`Paid on these claims after ${CAP.valuation}: **${n(CAP.actual.future_paid)}**.`, `Chain ladder off by ${n(CAP.actual.error_cl)} (${n((CAP.actual.error_cl / CAP.paid_cl.total) * 100, 1)}%): ${n(CAP.actual.error_cl / CAP.mack_total_se, 2)} standard errors, ordinary noise. The chosen mix off by ${n(CAP.actual.error_chosen)}.`]],
        ["box", "remember", ["The negative incurred IBNR was the clue: cautious case reserves meant claims settled below their estimates. Read every method's answer as evidence."]],
        ["box", "watch", ["One back-test proves nothing about a method; many, across companies, are how the profession learns which methods to trust."]],
      ],
      code: ["real = load_cas(620, \"ppauto\")                 # as known at end-1997", "full = load_cas_full(620, \"ppauto\")            # with the held-back years", "reserve = chain_ladder(real).reserve.sum()", "actual = (full.iloc[:, -1] - real.ffill(axis=1).iloc[:, -1]).sum()"],
      check: [["Reserve 70,575, outcome 68,330. A − E?", "a) +2,245  b) −2,245  c) −3.2"], ["Negative incurred IBNR suggests…", "a) weak case reserves  b) cautious case reserves  c) a data error"], ["One outcome 0.5 s.e. from the estimate is…", "a) a failure  b) ordinary noise  c) impossible"]],
      answers: "1 b, 2 b, 3 b.",
    },
  ];
};
