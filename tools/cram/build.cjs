// build.cjs — the actuarial reserving cram sheet. Numbers come from the course's figure file.
const fs = require("fs");
const L = require("./lib.cjs");
const { d, C, W, p, bullet, h, cell, table, box, gap, columns, band, keyTerms, check, grid, image, pageBreak } = L;

const F = JSON.parse(fs.readFileSync(process.argv[2]));
const OUT = process.argv[3];
const IMG = __dirname;
const T = F.tiny, CAP = F.ep15, BOOT = F.ep11.real.stages[F.ep11.real.stages.length - 1].summary;
const n = (v, k = 0) => Number(v).toLocaleString("en-GB", { minimumFractionDigits: k, maximumFractionDigits: k });
const f4 = (v) => n(v, 4), m2 = (v) => n(v, 2);
const row = (key, y) => T[key].rows.find((r) => r.year === y);
const pct = (v) => T.mack.rows.find((r) => r.year === v);
const BW = W / 2 - 160;
const perc = (q) => BOOT.percentiles.find((x) => x.p === q).value;

/* ---------------------------------------------------------------- cover */
const tiles = [["PART 1", "Claims to triangles", "Episodes 1–3"], ["PART 2", "The chain ladder", "Episodes 4–5"], ["PART 3", "Priors: BF and Cape Cod", "Episodes 6–7"], ["PART 4", "All the data", "Episodes 8–9"],
  ["PART 5", "How sure are we?", "Episodes 10–11"], ["PART 6", "Accounts and monitoring", "Episodes 12–13"], ["PART 7", "Traps and the capstone", "Episode 14 + capstone"], ["EXTRAS", "Formula sheet", "Notes"]];
const tw = W / 4;
const white = { style: d.BorderStyle.SINGLE, size: 18, color: "FFFFFF" };
const tileRow = (items) => new d.TableRow({ children: items.map(([a, b, c]) => cell([p(a, { color: C.gold, size: 15, bold: true, after: 20 }), p(b, { color: "FFFFFF", size: 21, bold: true, after: 10 }), p(c, { color: "C9D6E8", size: 15, after: 0 })], tw, { fill: C.blue, margins: { top: 140, bottom: 140, left: 160, right: 120 }, borders: { top: white, bottom: white, left: white, right: white } })) });
const cover = [
  table([new d.TableRow({ children: [cell([
    p("ACTUARIAL RESERVING WITH PYTHON  |  SELF-STUDY", { color: C.gold, size: 17, bold: true, after: 500 }),
    p("Motor Reserving", { color: "FFFFFF", size: 76, bold: true, after: 0 }),
    p("Cram Sheet", { color: "FFFFFF", size: 76, bold: true, after: 240 }),
    new d.Paragraph({ children: [], border: { bottom: { style: d.BorderStyle.SINGLE, size: 12, color: C.gold, space: 1 } }, spacing: { after: 200 } }),
    p("From the road to the reserve report", { color: C.gold, size: 34, bold: true, after: 60 }),
    p("Companion to the 14-episode film-style course", { color: "E5ECF5", size: 20, after: 220 }),
    p("Every method, worked number and trap from the course on a few pages, for revision before an exam, an interview or a reserve review.", { color: "C9D6E8", size: 19, italics: true, after: 900 }),
  ], W, { fill: C.navy, margins: { top: 700, bottom: 400, left: 700, right: 700 } })] })], [W]),
  gap(),
  p("SEVEN PARTS AND A FORMULA SHEET", { color: C.navy, size: 17, bold: true, after: 60 }),
  table([tileRow(tiles.slice(0, 4)), tileRow(tiles.slice(4))], [tw, tw, tw, tw]),
  gap(),
  image(`${IMG}/journey.png`, 700, 100),
  p("[Your name]", { color: C.grey, size: 22, before: 160, after: 0 }),
  new d.Paragraph({ children: [], border: { bottom: { style: d.BorderStyle.SINGLE, size: 6, color: C.grey, space: 1 } }, spacing: { after: 60 } }),
  p("Write your name above. Keep this sheet with your course notes.", { size: 15, color: C.grey }),
];

/* ---------------------------------------------------------------- welcome and contents */
const titleBand = (title, sub) => [table([new d.TableRow({ children: [cell([p(title, { color: "FFFFFF", size: 32, bold: true, after: 20 }), p(sub, { color: "C9D6E8", size: 19, italics: true, after: 0 })], W, { fill: C.navy, margins: { top: 140, bottom: 140, left: 240, right: 200 } })] })], [W]), gap()];
const lw = W / 5;
const legend = table([new d.TableRow({ children: [["KEY IDEA", "The big point", C.navy, C.paleBlue], ["REMEMBER", "Worth learning by heart", C.amber, C.paleAmber], ["WORKED EXAMPLE", "Real numbers from the course", C.green, C.paleGreen], ["WATCH OUT", "A classic mistake", C.red, C.paleRed], ["TRY IT", "Self-check, answer below", C.sky, C.paleSky]]
  .map(([a, b, col, fill]) => cell([p(a, { color: col, size: 15, bold: true, after: 10 }), p(b, { size: 16, after: 0 })], lw, { fill, borders: { top: L.none, bottom: L.none, right: { style: d.BorderStyle.SINGLE, size: 12, color: "FFFFFF" }, left: { style: d.BorderStyle.SINGLE, size: 30, color: col } } })) })], [lw, lw, lw, lw, lw]);
const contents = [
  pageBreak(),
  ...titleBand("Welcome and contents", "Fourteen episodes of motor reserving, condensed for quick revision"),
  box("key", [p("HOW TO USE THIS CRAM SHEET", { bold: true, size: 17, color: C.navy, after: 40 }),
    bullet("Read one part at a time, then cover the **TRY IT** answers and work them out yourself."),
    bullet("Each part fits on one page: ideas in two columns, then **Key terms** and a short **Check yourself** quiz."),
    bullet("Every number is the course's own: the **Tiny Triangle** (a small motor book, AED thousands, by pencil) and a **real US motor book** from the CAS Loss Reserving Database (US$ thousands)."),
    bullet("Figures follow the course's **rounding rule**: factors to 4 decimals and amounts to 2 at every step, so a calculator gives exactly the figure shown."),
    bullet("The last page is a **formula sheet** with space for notes. Regulatory points are as of " + F.as_of + ".")], W),
  h("Your learning journey"),
  image(`${IMG}/journey.png`, 700, 100),
  p("You follow **one car crash** from the road to the board: why reserves exist and how claims become a **triangle** (Part 1), the **chain ladder** and its tail (Part 2), methods that use a **prior loss ratio** (Part 3), **paid against incurred** and **inflation** (Part 4), how **uncertain** the answer is (Part 5), the number in the **accounts** and how to **monitor** it (Part 6), and the classic **traps** plus a real back-tested review (Part 7)."),
  h("Contents"),
  grid(["Part", "Chapter", "What you will revise", "Page"], [
    ["PART 1", "Claims to triangles (1–3)", "Paid, case, IBNR, ultimate; incremental and cumulative; link ratios", "3"],
    ["PART 2", "The chain ladder (4–5)", "Factors, CDFs, ultimates, reserves; selecting factors; the tail", "4"],
    ["PART 3", "Priors (6–7)", "ELR method, Bornhuetter-Ferguson, credibility, Benktander, Cape Cod", "5"],
    ["PART 4", "All the data (8–9)", "Paid vs incurred, case reserves, counts, severity, inflation", "6"],
    ["PART 5", "How sure are we? (10–11)", "Variance, Mack's standard error, the ODP bootstrap, percentiles", "7"],
    ["PART 6", "Accounts and monitoring (12–13)", "Cash flows, discounting, IFRS 17, risk margin, A vs E, back-testing", "8"],
    ["PART 7", "Traps and the capstone (14)", "Diagnosis, sensitivity, the reserve memo, a real back-test", "9"],
    ["EXTRAS", "Formula sheet", "Every formula with a course example, notes", "10"],
  ], [1100, 2900, 5766, 700], { boldFirst: true }),
  h("How to read the boxes"),
  legend,
];

/* ---------------------------------------------------------------- part 1 */
const ay22inc = T.incremental_paid["2022"];
const part1 = [
  pageBreak(),
  ...band(1, "Claims to triangles", "Why reserves exist, how transactions become triangles, and how to read one", ["Ultimate = paid + case + IBNR", "Incremental and cumulative", "Link ratios and diagonals"]),
  columns([
    h("Why reserves exist"),
    p("Premium arrives **now**; claims are paid **later**. The **reserve** is what the insurer owes for claims that have already happened but are not yet fully paid, at the **valuation date**."),
    bullet("**Case reserve**: a handler's estimate on a reported claim."),
    bullet("**IBNR**: incurred but not reported; in practice it also covers **IBNER** (known claims still developing)."),
    bullet("**Incurred** = paid + case reserves. **Ultimate** = paid + case + IBNR."),
    box("example", [`One crash on 3 March 2023 in Dubai: own damage settles in weeks (short-tail); the other driver's injury runs about three years through doctors and court (long-tail). Ultimate cost AED ${n(F.ep01.crash.ultimate)}.`], BW),
    gap(),
    box("watch", ["**Incurred is not ultimate.** It leaves out claims nobody has reported yet. Holding only incurred under-reserves; holding too much over-states liabilities and hides profit. Both harm."], BW),
    h("From transactions to a triangle"),
    p("Row = **accident year** (when the crash happened); column = **development age** (12 months if paid in the same calendar year, 24 in the next…). A **diagonal** is one **calendar year**."),
    p(`**Cumulative** = running total; **incremental** = differences. AY2022: incremental ${ay22inc.join(", ")} ↔ cumulative ${T.data.paid["2022"].join(", ")}.`),
  ], [
    h("Reading a triangle"),
    p(`**Link ratio** = later ÷ earlier for one row. AY2021 24→36: 160 ÷ 150 = **${f4(T.link_ratios["2021_24"])}**; AY2022: 203 ÷ 180 = **${f4(T.link_ratios["2022_24"])}**.`),
    bullet("A **stable column** means a steady development pattern."),
    bullet("A **diagonal** out of line = a **calendar-year effect** (inflation, a new claims system, a court ruling)."),
    bullet("A **row** out of line = one big claim or a different mix."),
    bullet(`**Paid ÷ incurred** shows settlement: latest diagonal ${Object.values(T.paid_to_incurred).map(f4).join(", ")}.`),
    box("remember", ["Look **before** you calculate: rows, columns, diagonals, a heatmap of link ratios and development curves."], BW),
    gap(),
    box("try", ["A payment for an accident on 14 Sep 2022 is made on 18 Mar 2024. Which age column?", p("**Answer:** 2024 is the third calendar year of AY2022, so **36 months**.", { color: C.grey })], BW),
  ]),
  ...keyTerms([["Reserve", "owed for claims already happened, not yet paid."], ["Case reserve", "handler's estimate on a known claim."], ["IBNR", "incurred but not reported."], ["Ultimate", "paid + case + IBNR."], ["Diagonal", "one calendar year in a triangle."], ["Link ratio", "later ÷ earlier for one row."]]),
  ...check([["Paid 120, case 30, IBNR 15. Ultimate?", "a) 150  b) 165  c) 135"], ["Cumulative 125, 180, 203. Incremental at 36?", "a) 23  b) 55  c) 203"], ["One whole diagonal is high. Most likely?", "a) one big claim  b) calendar-year effect  c) normal"]], "1 b, 2 a (203 − 180), 3 b."),
];

/* ---------------------------------------------------------------- part 2 */
const cl = T.paid_cl, f1 = cl.factors[0], f2 = cl.factors[1], ay24 = row("paid_cl", 2024), ay23 = row("paid_cl", 2023);
const part2 = [
  pageBreak(),
  ...band(2, "The chain ladder", "Factors, CDFs and ultimates by hand, then the judgement: which factors, and how much tail", ["Volume-weighted factors", "CDF, ultimate, reserve", "Selection and the tail"]),
  columns([
    h("The method in four steps"),
    p(`**1. Factors** = sum of the later column ÷ sum of the earlier, rows with both ages: f₁₂₋₂₄ = ${f1.num} ÷ ${f1.den} = **${f4(f1.f)}**; f₂₄₋₃₆ = ${f2.num} ÷ ${f2.den} = **${f4(f2.f)}**; f₃₆₋₄₈ = **${f4(cl.factors[2].f)}**.`),
    p(`**2. CDF** = product of the remaining factors, oldest age first: ${f4(cl.cdf["36"])}, ${f4(cl.cdf["24"])}, **${f4(cl.cdf["12"])}**.`),
    p(`**3. Ultimate** = latest × CDF at **its own** latest age: AY2024 ${ay24.latest} × ${f4(ay24.cdf)} = **${m2(ay24.ultimate)}**.`),
    p(`**4. Reserve** = ultimate − latest: ${cl.rows.map((r) => m2(r.reserve)).join(" + ")} = **${m2(cl.total_reserve)}**.`),
    image(`${IMG}/ladder.png`, 300, 157),
    box("watch", [`**Off-by-one CDF.** AY2023 sits at 24 months: use ${f4(ay23.cdf)}, not ${f4(cl.cdf["12"])} (that counts 12→24 twice).`], BW),
  ], [
    h("Weighted or simple?"),
    p(`The column-sum factor is a **volume-weighted average** of link ratios. At 12→24 the link ratios ${T.simple_average["12_24"].ratios.map(f4).join(", ")} have a simple average of ${f4(T.simple_average["12_24"].average)}, against the weighted ${f4(f1.f)}.`),
    p(`**Percentage developed** = 1 ÷ CDF: AY2024 is **${n(100 / ay24.cdf, 1)}%** paid, so most of its reserve rests on one cell times a big factor.`),
    h("Choosing factors and the tail"),
    bullet("Averages: all years, the latest n, excluding high and low. **Record why** any point is left out."),
    bullet(`**Tail**: development after the last age. Fit ln(f − 1) = a + b·k by least squares: a = ${f4(T.tail.a)}, b = ${f4(T.tail.b)}, decay e^b = ${f4(T.tail.decay)}, tail **${f4(T.tail.tail)}**.`),
    box("example", [`The tail solves a puzzle: AY2021 shows a reserve of 0, yet 4.00 of case reserves are open. 168 × ${f4(T.tail.tail)} = **${m2(T.plants.ay2021_tail_ultimate)}**, close to the incurred ${T.plants.ay2021_incurred}.`], BW),
    gap(),
    box("try", ["Factors 1.5, 1.1, 1.05. A year at 24 months has 210 paid. Ultimate?", p(`**Answer:** 210 × 1.1550 = **${m2(ay23.ultimate)}**.`, { color: C.grey })], BW),
  ]),
  ...keyTerms([["Age-to-age factor", "growth from one age to the next, from column sums."], ["CDF", "product of the remaining factors."], ["Volume-weighted", "bigger years count for more."], ["Percentage developed", "1 ÷ CDF."], ["Selected factor", "the factor chosen, with reasons."], ["Tail factor", "development past the last age."]]),
  ...check([["Columns sum to 363 and 330. Factor?", "a) 1.0909  b) 1.1000  c) 0.9091"], ["CDF at 12 if factors are 1.5, 1.1, 1.05?", "a) 1.7325  b) 3.65  c) 1.155"], ["CDF 1.7325. Percentage developed?", "a) 42.3%  b) 57.7%  c) 73.3%"]], "1 b, 2 a, 3 b (1 ÷ 1.7325)."),
];

/* ---------------------------------------------------------------- part 3 */
const bf24 = T.bf.rows.find((r) => r.year === 2024), cc = T.cape_cod;
const part3 = [
  pageBreak(),
  ...band(3, "Priors: BF and Cape Cod", "When the data say little, borrow a prior loss ratio, and when you can, estimate it from the data", ["ELR method and its flaw", "BF as a credibility blend", "Cape Cod's used-up premium"]),
  columns([
    h("Expected loss ratio method"),
    p(`Ultimate = **ELR × premium**. With ELR 80%: total reserve **${m2(T.elr_method.total_reserve)}**. Its flaw: it ignores the year's own claims, so the finished AY2021 still gets a reserve of 0.80 × 250 − 168 = **${m2(T.plants.ay2021_elr_reserve)}**.`),
    h("Bornhuetter-Ferguson"),
    p("Keep what is paid; use the prior only for the part still to come: **reserve = (1 − 1 ÷ CDF) × ELR × premium**."),
    box("example", [`AY2024: unpaid = 1 − 1 ÷ ${f4(ay24.cdf)} = ${f4(bf24.unpaid)}; expected = 0.80 × 320 = ${m2(bf24.expected)}; reserve = ${f4(bf24.unpaid)} × ${m2(bf24.expected)} = **${m2(bf24.reserve)}**. Total BF reserve **${m2(T.bf.total_reserve)}** against the chain ladder's ${m2(cl.total_reserve)}.`], BW),
    gap(),
    box("key", [`BF is a **credibility blend**: ultimate = Z × chain ladder + (1 − Z) × ELR ultimate, with **Z = 1 ÷ CDF**. Young years lean on the prior (AY2024 Z = ${f4(bf24.z)}); mature years on their own data.`], BW),
  ], [
    h("Benktander"),
    p(`Run BF again with the BF ultimate as the new prior. AY2024: ${m2(T.benktander.rows[3].bf_ultimate)} → **${m2(T.benktander.rows[3].ultimate)}**, between BF and the chain ladder (${m2(T.benktander.rows[3].cl_ultimate)}).`),
    h("Cape Cod (Stanard-Bühlmann)"),
    p("Estimate **one** loss ratio from all years instead of assuming it. **Used-up premium** = premium ÷ CDF: the share of premium whose claims have emerged."),
    p(`Used-up: ${T.years.map((y) => m2(cc.used_premium[String(y)])).join(" + ")} = ${m2(cc.total_used)}. ELR = ${cc.total_paid} ÷ ${m2(cc.total_used)} = **${f4(cc.elr)}**; BF with it gives **${m2(cc.total_reserve)}**.`),
    image(`${IMG}/methods.png`, 300, 140),
    box("watch", ["Pool years at **today's rate level** (on-level premium); an ELR copied from the plan, or from the same data, makes BF circular."], BW),
  ]),
  ...keyTerms([["ELR", "expected loss ratio: claims ÷ premium, set in advance."], ["Bornhuetter-Ferguson", "paid + unpaid share × prior."], ["Credibility Z", "1 ÷ CDF in BF."], ["Benktander", "BF repeated with BF's ultimate."], ["Cape Cod", "one ELR estimated from all years."], ["Used-up premium", "premium ÷ CDF."]]),
  ...check([["CDF 1.155, premium 300, ELR 0.8. BF reserve?", "a) 32.21  b) 38.10  c) 240.00"], ["Which method ignores the year's own claims?", "a) BF  b) ELR method  c) Cape Cod"], ["Cape Cod ELR uses paid ÷ …", "a) premium  b) used-up premium  c) incurred"]], "1 a (0.1342 × 240), 2 b, 3 b."),
];

/* ---------------------------------------------------------------- part 4 */
const inc = T.incurred_cl, cnt = T.counts_cl;
const part4 = [
  pageBreak(),
  ...band(4, "All the data", "Paid against incurred, claim counts against costs, and inflation by payment year", ["Two ledgers, two answers", "Case-reserve changes", "Frequency, severity, inflation"]),
  columns([
    h("Paid versus incurred"),
    p("**Paid** is objective but slow; **incurred** is faster but includes judgement (case reserves)."),
    p(`Incurred factors ${inc.factors.map((x) => f4(x.f)).join(", ")}; IBNR **${m2(inc.total_reserve)}** on top of case reserves ${m2(inc.case_total)}: **${m2(inc.total_with_case)}** against paid's **${m2(cl.total_reserve)}**.`),
    box("watch", ["**Case-reserve strengthening** inflates every incurred factor it touches and looks like rising claims. A faster **settlement rate** does the same to paid. Ask what changed before trusting either."], BW),
    gap(),
    p("**Berquist-Sherman**: restate the triangle to today's case-reserve adequacy or settlement rate. **Munich chain ladder**: project paid and incurred together."),
    box("remember", ["Never average paid and incurred answers without asking **why** they differ."], BW),
  ], [
    h("Counts and severity"),
    p(`Count factors ${cnt.factors.map((x) => f4(x.f)).join(", ")}; ultimate counts ${cnt.rows.map((r) => m2(r.ultimate)).join(", ")}.`),
    p(`**Severity** = ultimate ÷ count: AED thousands ${Object.values(T.severity).map(m2).join(", ")}, a rising cost per claim. **Frequency-severity**: ultimate = ultimate count × average cost.`),
    h("Claims inflation"),
    bullet("Claims inflation ≠ general prices: repair labour, parts, court awards. **Superimposed** inflation is the extra beyond prices."),
    bullet(`Index by **payment year**: ${T.inflation.amount} paid in 2021 at 5% a year is ${T.inflation.amount} × 1.05³ = **${m2(T.inflation.result)}** in 2024 money.`),
    bullet("Deflate, project, then re-inflate future payments by **their** payment year."),
    box("watch", ["**Double counting.** Past inflation is already inside the factors: add explicit inflation only for a change in the future rate."], BW),
    gap(),
    box("try", ["Paid 160, incurred 190. Case reserves?", p("**Answer:** 190 − 160 = **30**.", { color: C.grey })], BW),
  ]),
  ...keyTerms([["Incurred", "paid + case reserves."], ["Case reserve adequacy", "whether case estimates are enough."], ["Settlement rate", "speed at which claims close."], ["Severity", "average cost per claim."], ["Claims inflation", "rise in claim costs over time."], ["Deflate", "restate in one base year's money."]]),
  ...check([["Case reserves raised 10% in the latest diagonal. Incurred factors…", "a) fall  b) rise  c) stay"], ["Ultimate count 32.67, ultimate 277.20. Severity?", "a) 8.48  b) 0.12  c) 117.20"], ["Index inflation by…", "a) accident year  b) payment year  c) report year"]], "1 b, 2 a, 3 b."),
];

/* ---------------------------------------------------------------- part 5 */
const mk = T.mack;
const part5 = [
  pageBreak(),
  ...band(5, "How sure are we?", "One number is not enough: Mack's standard error and a thousand simulated futures", ["Variance, SE and CV", "Process and parameter error", "Bootstrap percentiles"]),
  columns([
    h("Spread in one page"),
    p("**Variance** = average squared distance from the mean; **standard deviation** = its square root. **Standard error** = the standard deviation of an estimate. **CV** = SE ÷ estimate."),
    h("Mack's model"),
    p("Assumptions: expected next value = factor × current; variance proportional to the current value; accident years independent. Check them with **residual plots**."),
    p(`σ² for 12→24 = [(180 − 1.5 × 125)² ÷ 125 + (210 − 1.5 × 135)² ÷ 135] ÷ 2 = **${f4(mk.sigma2[0])}**; then ${f4(mk.sigma2[1])} and ${f4(mk.sigma2[2])} (the last by Mack's rule).`),
    box("key", ["**Process error**: the future is random. **Parameter error**: the factors are estimated. Mack's mean squared error adds both, year by year, plus a covariance term for the total."], BW),
    gap(),
    box("example", [`Standard error by year: ${mk.rows.slice(1).map((r) => `AY${r.year} ${m2(r.se)} (CV ${n(r.cv, 1)}%)`).join("; ")}. Total **${m2(mk.total_se)}** (CV ${n(mk.total_cv, 1)}%). The **youngest** year has the largest error, the **oldest** open year the largest CV.`], BW),
  ], [
    h("The bootstrap"),
    p("The **over-dispersed Poisson** model (a GLM with a log link: expected incremental = e^(row + column)) reproduces the chain-ladder reserve exactly."),
    bullet("Fit; compute **Pearson residuals** (actual − expected) ÷ √expected."),
    bullet("Resample residuals into pseudo-triangles; refit each; add process variance."),
    bullet("Repeat thousands of times; read the **distribution** of reserves."),
    image(`${IMG}/histogram.png`, 300, 153),
    p(`Real motor book: mean **${n(BOOT.mean)}**, sd ${n(BOOT.sd)}; **75th percentile ${n(perc(75))}**, 99.5th ${n(perc(99.5))} (US$ thousands). Mack gives ${n(F.ep11.real.mack_se)}: the two agree.`),
    box("watch", ["A **standard error is not a maximum**, the mean is not \"safe\", and a 99.5th percentile from 100 simulations is noise."], BW),
  ]),
  ...keyTerms([["Standard error", "spread of an estimate, in money."], ["CV", "standard error ÷ estimate."], ["Process error", "randomness of the future."], ["Parameter error", "uncertainty in the factors."], ["Bootstrap", "resampled residuals, many refits."], ["Percentile", "value a share of outcomes fall below."]]),
  ...check([["SE 20.59 on a reserve of 117.20. CV?", "a) 17.6%  b) 5.7%  c) 82.4%"], ["Which error shrinks with more data on the factors?", "a) process  b) parameter  c) neither"], ["The board asks for 75%. Use…", "a) the mean  b) 75th percentile  c) mean + SE"]], "1 a, 2 b, 3 b."),
];

/* ---------------------------------------------------------------- part 6 */
const cf = T.cash_flows, pv = T.pv_end_year, lic = F.ep12.lic, back = F.ep13.back;
const part6 = [
  pageBreak(),
  ...band(6, "Accounts and monitoring", "From reserve to balance sheet, then checking it against what actually arrives", ["Cash flows and present value", "IFRS 17 and the risk margin", "A vs E and back-testing"]),
  columns([
    h("Cash flows and discounting"),
    p("Calendar year of a payment = accident year + age ÷ 12 − 1."),
    p(`Tiny Triangle payments: 2025 **${m2(cf.flows["2025"])}**, 2026 ${m2(cf.flows["2026"])}, 2027 ${m2(cf.flows["2027"])} = ${m2(cf.total)}.`),
    p(`**PV** = Σ CF ÷ (1 + r)ᵗ at 3%: ${pv.terms.map((t) => m2(t.pv)).join(" + ")} = **${m2(pv.pv)}** (discount ${m2(pv.discount)}; mid-year ${m2(T.pv_mid_year.pv)}; duration ${n(T.duration.duration, 2)} years).`),
    h("IFRS 17 and margins"),
    bullet("**Liability for incurred claims** = discounted best estimate + **risk adjustment** for non-financial risk; the confidence level is disclosed."),
    bullet(`Illustration: ${m2(lic.claims_pv)} claims + ${m2(lic.ulae_pv)} ULAE + ${m2(lic.ra)} risk adjustment = **${m2(lic.total)}**.`),
    bullet("**Solvency II**: best estimate + risk margin by cost of capital (6% now; 4.75% from 30 January 2027)."),
    box("watch", ["Discount only where the framework asks; the claims development table is **undiscounted**. Don't forget **ALAE and ULAE**."], BW),
  ], [
    h("Actual versus expected"),
    p(`Expected 2025 payments ${m2(T.ave.expected)} (AY2024: 160 × 1.5 − 160 = ${m2(T.ave.by_accident_year["2024"])}). If ${T.ave.actual} arrives: A − E = **+${m2(T.ave.difference)}** (+${n(T.ave.percent, 1)}%), adverse.`),
    bullet("**Roll-forward** between reviews; **run-off** shows favourable or adverse development."),
    bullet("Judge a gap against the standard error: one quarter is usually noise."),
    box("example", [`**Back-test** on the real book valued at ${back.valued}: expected ${back.next_year} payments ${n(back.expected_total)}, actual ${n(back.actual_total)}: A − E **${n(back.diff_total)}** (${n(back.pct_total, 1)}%).`], BW),
    gap(),
    box("remember", ["The UAE regulation's own check: how claims developed over the last twelve months against last year's projection. That is A vs E."], BW),
    gap(),
    box("try", ["111.15 expected, 105 paid. A − E?", p("**Answer:** 105 − 111.15 = **−6.15**, favourable.", { color: C.grey })], BW),
  ]),
  ...keyTerms([["Present value", "future payments in today's money."], ["Duration", "weighted average time to payment."], ["Risk adjustment", "IFRS 17 margin for uncertainty."], ["Risk margin", "Solvency II cost-of-capital margin."], ["A vs E", "actual against expected movements."], ["Back-testing", "old projection against the outcome."]]),
  ...check([["111.15 paid next year, rate 3%. PV?", "a) 107.91  b) 114.48  c) 111.15"], ["A payment at 24 months for AY2024 falls in…", "a) 2024  b) 2025  c) 2026"], ["Actual below expected means…", "a) adverse  b) favourable  c) a data error"]], "1 a, 2 b, 3 b."),
];

/* ---------------------------------------------------------------- part 7 */
const sens = F.ep14.sensitivity, memo = F.ep14.memo;
const part7 = [
  pageBreak(),
  ...band(7, "Traps and the capstone", "Diagnose before you calculate, change one thing at a time, and test against reality", ["Repair tickets", "Sensitivities and the memo", "A real reserve review"]),
  columns([
    h("Repair tickets"),
    bullet("**Business mix** changes: a new line with a slower pattern skews the factors."),
    bullet("**Large and catastrophe losses**: treat separately (the 2024 UAE floods hit one diagonal)."),
    bullet("**Calendar-year effects**: inflation spikes, a new claims system, a court ruling."),
    bullet("**Negative incrementals**: salvage and subrogation recoveries; handle with care."),
    bullet("**Data errors**: duplicates, wrong dates, a missing diagonal. Check before you model."),
    h("One change at a time"),
    p(`Base paid reserve ${m2(sens.base)}: 12→24 factor 1.45 / 1.55 gives ${m2(sens.factor[0].change)} / +${m2(sens.factor[1].change)}; BF ELR 75% / 85% gives ${m2(sens.elr[0].change)} / +${m2(sens.elr[1].change)}; adding the tail gives +${m2(sens.tail_change)}. Two at once: +${m2(sens.both.change)}.`),
    box("watch", ["Changing several assumptions together hides which one moved the answer. Never present **one number without a range**."], BW),
  ], [
    h("The reserve memo"),
    p(`Best estimate **${m2(memo.best)}**: chain ladder for AY2021–23, BF for AY2024. Range from the sensitivities; key judgements listed with each one's effect.`),
    h("Capstone: a real review"),
    p(`${CAP.company}, US private passenger auto, valued at ${CAP.valuation} (US$ thousands):`),
    bullet(`Chain ladder **${n(CAP.paid_cl.total)}**; BF (prior ${n(CAP.prior_elr * 100, 1)}%) ${n(CAP.bf.total)}; Cape Cod ${n(CAP.cape_cod.total)}.`),
    bullet(`Incurred IBNR **${n(CAP.incurred_cl.total)}**: negative, so case reserves were more than enough.`),
    bullet(`Mack SE ${n(CAP.mack_total_se)}; PV at 3% ${n(CAP.pv_3pct)}.`),
    box("example", [`What actually got paid: **${n(CAP.actual.future_paid)}**. The chain ladder was off by ${n(CAP.actual.error_cl)} (${n((CAP.actual.error_cl / CAP.paid_cl.total) * 100, 1)}%), about half a standard error: ordinary noise. The cautious case reserves were the clue.`], BW),
    gap(),
    box("try", ["Reserve 70,575, SE 4,152, outcome 68,330. How many SEs away?", p("**Answer:** (68,330 − 70,575) ÷ 4,152 = **−0.54**.", { color: C.grey })], BW),
  ]),
  ...keyTerms([["Business mix", "the blend of policy types in a book."], ["Large loss", "one claim far above normal."], ["Salvage", "money from selling the wreck."], ["Subrogation", "recovery from the at-fault party's insurer."], ["Sensitivity test", "one assumption moved, effect measured."], ["Reserve range", "low to high, with judgements."]]),
  ...check([["Paid 159.90, incurred-based 147.62. First step?", "a) average them  b) ask what changed  c) take the lower"], ["A cumulative paid value falls. Likely cause?", "a) inflation  b) recovery or data error  c) IBNR"], ["Best practice for assumptions?", "a) change all at once  b) one at a time  c) never change"]], "1 b, 2 b, 3 b."),
];

/* ---------------------------------------------------------------- formula sheet */
const formulas = [
  pageBreak(),
  ...titleBand("Formula sheet", "Every formula from the course, and a quick reference"),
  grid(["Idea", "Formula or rule", "Example from the course"], [
    ["Ultimate", "paid + case + IBNR;  incurred = paid + case", "120 + 30 + 15 = 165"],
    ["Link ratio", "Cᵢ,ⱼ₊₁ ÷ Cᵢ,ⱼ", `203 ÷ 180 = ${f4(T.link_ratios["2022_24"])}`],
    ["Age-to-age factor", "Σ later column ÷ Σ earlier column", `${f1.num} ÷ ${f1.den} = ${f4(f1.f)}`],
    ["CDF", "product of the remaining factors", `1.5 × 1.1 × 1.05 = ${f4(cl.cdf["12"])}`],
    ["Ultimate, reserve", "latest × CDF;  ultimate − latest", `160 × ${f4(ay24.cdf)} = ${m2(ay24.ultimate)}`],
    ["Percentage developed", "1 ÷ CDF", `1 ÷ ${f4(ay24.cdf)} = ${n(100 / ay24.cdf, 1)}%`],
    ["Tail (exponential)", "ln(f − 1) = a + b·k; tail = Π fitted factors", `a ${f4(T.tail.a)}, b ${f4(T.tail.b)}, tail ${f4(T.tail.tail)}`],
    ["ELR method", "ELR × premium − paid", `0.80 × 250 − 168 = ${m2(T.plants.ay2021_elr_reserve)}`],
    ["Bornhuetter-Ferguson", "(1 − 1 ÷ CDF) × ELR × premium", `${f4(bf24.unpaid)} × ${m2(bf24.expected)} = ${m2(bf24.reserve)}`],
    ["Credibility", "BF = Z × CL + (1 − Z) × ELR,  Z = 1 ÷ CDF", `Z for AY2024 = ${f4(bf24.z)}`],
    ["Cape Cod", "Σ paid ÷ Σ (premium ÷ CDF)", `${cc.total_paid} ÷ ${m2(cc.total_used)} = ${f4(cc.elr)}`],
    ["Severity", "ultimate ÷ ultimate count", `277.20 ÷ 32.67 = ${m2(T.severity["2024"])}`],
    ["Inflation", "amount × (1 + i)ᵗ by payment year", `100 × 1.05³ = ${m2(T.inflation.result)}`],
    ["Mack σ²", "Σ (Cⱼ₊₁ − f·Cⱼ)² ÷ Cⱼ, ÷ (n − 1)", `12→24: ${f4(mk.sigma2[0])}`],
    ["Mack mse (one year)", "Ĉ² Σ (σ² ÷ f²)(1 ÷ Ĉₖ + 1 ÷ ΣCₖ)", `total SE ${m2(mk.total_se)}`],
    ["Pearson residual", "(actual − expected) ÷ √expected", `φ ${n(F.ep11.tiny.phi, 4)} (Tiny Triangle)`],
    ["Present value", "Σ CF ÷ (1 + r)ᵗ", `${m2(cf.flows["2025"])} ÷ 1.03 = ${m2(pv.terms[0].pv)}`],
    ["Duration", "Σ t × PV ÷ Σ PV", `${n(T.duration.duration, 2)} years`],
    ["IFRS 17 LIC", "discounted best estimate + risk adjustment", `${m2(lic.best_estimate)} + ${m2(lic.ra)} = ${m2(lic.total)}`],
    ["A vs E", "actual − expected", `${T.ave.actual} − ${m2(T.ave.expected)} = +${m2(T.ave.difference)}`],
  ], [2000, 4300, 4166], { boldFirst: true, size: 16 }),
  h("Notes"),
  table(Array.from({ length: 6 }, () => new d.TableRow({ height: { value: 420, rule: d.HeightRule.EXACT }, children: [cell([p("", { after: 0 })], W, { borders: { top: L.none, left: L.none, right: L.none, bottom: { style: d.BorderStyle.SINGLE, size: 4, color: C.line } } })] })), [W]),
];

/* ---------------------------------------------------------------- document */
const header = new d.Header({ children: [new d.Paragraph({ children: [
  new d.TextRun({ text: "From the road to the reserve report", bold: true, color: C.navy, size: 16, font: L.FONT }),
  new d.TextRun({ text: "  ·  Motor reserving", color: C.grey, size: 16, font: L.FONT }),
  new d.TextRun({ children: [new d.PositionalTab({ alignment: d.PositionalTabAlignment.RIGHT, relativeTo: d.PositionalTabRelativeTo.MARGIN, leader: d.PositionalTabLeader.NONE }), "Cram sheet"], color: C.grey, size: 16, font: L.FONT }),
], border: { bottom: { style: d.BorderStyle.SINGLE, size: 4, color: C.line, space: 4 } } })] });
const footer = new d.Footer({ children: [new d.Paragraph({ alignment: d.AlignmentType.CENTER, children: [
  new d.TextRun({ text: "Personal study notes  |  Page ", color: C.grey, size: 15, font: L.FONT }),
  new d.TextRun({ children: [d.PageNumber.CURRENT], color: C.navy, bold: true, size: 15, font: L.FONT }),
] })] });

const doc = new d.Document({
  creator: "Actuarial reserving course", title: "Motor Reserving Cram Sheet", description: "Revision companion to Actuarial Reserving with Python",
  styles: { default: { document: { run: { font: L.FONT, size: 19 } } } },
  numbering: { config: [{ reference: "bullets", levels: [{ level: 0, format: d.LevelFormat.BULLET, text: "•", alignment: d.AlignmentType.LEFT, style: { paragraph: { indent: { left: 280, hanging: 200 } }, run: { color: C.blue } } }] }] },
  sections: [
    { properties: { page: { margin: { top: 700, bottom: 700, left: 864, right: 864 } }, titlePage: true }, headers: { default: header, first: new d.Header({ children: [] }) }, footers: { default: footer, first: new d.Footer({ children: [] }) },
      children: [...cover, ...contents, ...part1, ...part2, ...part3, ...part4, ...part5, ...part6, ...part7, ...formulas] },
  ],
});
d.Packer.toBuffer(doc).then((buf) => { fs.writeFileSync(OUT, buf); console.log("wrote", OUT); });
