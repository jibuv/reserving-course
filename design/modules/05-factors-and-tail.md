# Episode 5: Choosing factors and the tail (The Horizon)

Built in the episode 4 pattern. 43 pages in 13 scenes (10 film, 3 decisions); More info on 29.

## Purpose
After this episode the learner turns the chain ladder's arithmetic into judgement: they can
choose between averages of link ratios, exclude an outlier only for a stated cause and record
the choice, and estimate development beyond the triangle's last age with a tail factor fitted
by least squares on a log scale. They can say what the tail does to every CDF and reserve.

## Outcomes
- Compute the all-years, latest-n and without-highest-and-lowest averages of link ratios, and
  say when each is justified.
- Recognise an outlier, name possible causes (a large claim, a one-off event, a data error, a
  change in handling) and record an exclusion with its reason; refuse to exclude an
  inconvenient point that has no cause.
- Explain the selected factor and why a record of choices matters.
- Explain the logarithm from scratch; take ln(f − 1) and see exponential decay become a line.
- Fit ln(f − 1) = a + b·k by least squares from "minimise the squared misses", with numbers.
- Read the decay e^b, extend the fitted factors past the last age and multiply them into the
  tail; compare with an inverse power curve; distrust a fit to two points.
- Multiply every CDF by the tail and recompute ultimates and reserves.

## Colour world
Dusk violet `#2E1F47`, accent `#FF9F6B` (styles/worlds.css, already present). The accent marks
the triangle's edge, the fitted line and the tail; it is also the case-reserve tone, which suits
the AY2021 puzzle. Data tones as always: paid teal, factors gold, ultimates sky, reserve magenta,
incurred pink; misses in the wrong tone, the best total in the right tone.

## Terms introduced
selected factor · outlier · tail factor · curve fitting · exponential decay · inverse power
curve · least squares · logarithm. Only terms from episodes 1–5 are used ("large claim", never
the episode 14 term; "decay", never the episode 7 term).

## Figures
From the bible: `tiny.tail` (a, b, decay, next factors, tail 1.0199, `cdf_with_tail`),
`tiny.paid_cl`, `tiny.incurred_cl.case_reserves`, `tiny.plants` (171.34 against 172).
New plug-in `tools/bible/figures_ep05.py` (`bibleFigures.ep05`), tested in
`tests/unit/tools/bible/test_figures_ep05.py`:
- `selection`: an illustrative seven-year paid triangle (2018–2024, 12–84 months), labelled as
  an illustration on screen. AY2020 holds one bodily-injury claim of 200 paid in its second
  year (12→24 ratio 2.0556; 1.6111 without it). AY2019's 36→48 ratio, 1.0948, is high with no
  cause found. Per step: ratios, all-years simple, volume-weighted, latest three, without
  highest and lowest, without AY2020, the selected factor and its reason; CDFs and AY2024's
  ultimate with selected against all-years factors (1115.53 against 1154.14).
- `least_squares`: the fit worked with logarithms to 6 dp (4 dp logarithms give a = 0.3055 by
  hand, one unit off the bible's 0.3054), centre point, Σ products, misses and squared misses
  for the best line (0.1399), the line moved ±0.1 (0.1699, 0.1700) and the line through the end
  points (0.2099).
- `tail_steps`: fitted factors 1.0136, 1.0043, 1.0014, 1.0004, 1.0001 whose shown product is
  1.0199; `effect`: CDFs, ultimates and reserves with the tail (177.83, +17.93); incurred ÷ paid
  for AY2021 (1.0238); `inverse_power` (d 2.1202, c 0.4815, tail 1.1072 over 100 more years);
  `two_points` (decay 0.5000, tail 1.0508).

## Scenes and pages

| Page | Caption | What moves | Figures | More info |
|---|---|---|---|---|
| **s1 A point that stands apart** (film) | | | | |
| 1.1 | Choosing between averages needs more years than the Tiny Triangle has. So here is a larger motor book, an illustration: seven accident years, in AED thousands. | illustrative triangle fades in | `ep05.selection.paid` | — |
| 1.2 | Its link ratios from 12 to 24 months: five sit between 1.5700 and 1.6200. AY2020's is 2.0556. | 12/24 cells light; ratio list fades in, AY2020 in accent | `selection.steps[0].ratios` | — |
| 1.3 | The claims file explains it: AY2020 holds one bodily-injury claim of 200 settled in its second year. A point far from the rest is an outlier. | AY2020's 24-month cell lights | `selection.big_claim` | yes: An outlier and its cause |
| **s2 Four ways to average** (film) | | | | |
| 2.1 | All six years, simply averaged: 1.6724. The volume-weighted factor, 1.6700, is pulled up too: one claim moves both. | years used stay bright, others dim; row "all six years" appears | `steps[0].all_simple`, `.weighted`, `sum_12_24` | yes: The all-years averages |
| 2.2 | The latest three years: 1.5932. Use this when something has changed, such as claims being paid faster, so older years no longer describe the future. | latest three stay bright; row appears | `steps[0].latest3` | yes: When the latest years are justified |
| 2.3 | Leave out the highest and the lowest: 1.6022. A mechanical rule that blunts any single extreme, but it needs enough years and drops a normal one too. | highest and lowest dim; row appears | `steps[0].trimmed` | yes: Excluding the highest and lowest |
| 2.4 | Leave out only AY2020, because of its known cause: 1.5957. Every ordinary year stays in, and the reason can be written down. | AY2020 dims; row appears (lime) | `steps[0].selected` | yes: Excluding a point for a stated cause |
| **d1 Which average would you select?** (decision) | | | | |
| 3.1 | The four averages for 12 to 24 months, side by side. You know why AY2020 is high: one claim of 200, a one-off. | the four averages appear | `steps[0]` | — |
| 3.2 | Which average would you select here, and why? | choice of 4 (2 × 2) | as 3.1 | — |
| 3.3 | 1.5957: AY2020 left out for a stated cause, every other year kept. Write the reason down, so anyone can check it. | record line and equation "selected factor = 1.5957" | `steps[0].selected`, `big_claim.cause` | yes: When each average is the right one |
| **s3 The selected factor and its record** (film) | | | | |
| 4.1 | The factor you decide to use at each step is the selected factor. Beside it, write down which years you used and why any were left out. | record table fades in | `selection.steps[].selected`, `.excluded`, `no_cause` | yes: Why the record matters |
| 4.2 | The choice matters. Selected factors give AY2024 an ultimate of 1115.53; plain all-years averages would give 1154.14, 38.61 more. | two equations: 540 × CDF | `selection.cdf_selected`, `cdf_all_simple`, `ay2024` | yes: What the choice is worth |
| **d2 An inconvenient point** (decision) | | | | |
| 5.1 | From 36 to 48 months, AY2019's ratio is 1.0948, well above the others. The claims file was checked: no large claim, no one-off event. | 36→48 ratios shown, AY2020 dimmed, claims-file note | `steps[2].ratios`, `no_cause` | — |
| 5.2 | A colleague wants AY2019 left out because it raises the reserve. What do you do? | choice of 4 (2 × 2) | — | — |
| 5.3 | Keep it, and record that it was checked. Selected: the three ordinary years, 1.0721. Excluding inconvenient points without a reason is a classic trap. | equation "selected factor, 36→48 = 1.0721" | `steps[2].selected` | yes: A reason, or it stays |
| **s4 Past the edge** (film) | | | | |
| 6.1 | Back to the Tiny Triangle. Its last factor runs from 36 to 48 months, so the CDF at 48 months is 1.0000: it assumes nothing more is paid after four years. | Tiny Triangle with CDF row | `tiny.paid_cl.cdf` | — |
| 6.2 | Yet AY2021 still has 4.00 of case reserves open. Development goes on past the last age, and a tail factor covers it: from 48 months to ultimate. | AY2021 row lights in case tone; incurred − paid line | `tiny.incurred_cl.case_reserves` | yes: Why development continues |
| 6.3 | A tail can come from three places: a curve fitted to the factors you have, a benchmark from longer triangles, or how far incurred runs ahead of paid. | "Where a tail comes from" panel | `ep05.effect.ay2021_incurred_to_paid` | yes: Three sources of a tail |
| **s5 What is left to grow** (film) | | | | |
| 7.1 | Take 1 off each factor to keep only the growth: f − 1 is 0.5000, 0.1000 and 0.0500. This excess development shrinks fast, step by step. | three dots and their values on the ordinary scale | `least_squares.excess` | yes: The excess development |
| 7.2 | If each step kept the same fraction of the one before, that is exponential decay: f − 1 = e to the power (a + b·k), never quite reaching zero. | decay curve draws; formula f − 1 = e^(a+bk) | `least_squares.check_e` | yes: Exponential decay, in plain words |
| 7.3 | A logarithm undoes a power. ln(x) is the power you raise e to, to get x. So ln(0.5000) = −0.6931, because e to the −0.6931 is 0.5000. | ln definition and ln(0.5000) | `least_squares.ln4` | yes: The logarithm, from the start |
| 7.4 | Logarithms turn multiplying into adding. Multiplying by the same number each step becomes adding the same amount each step: ln(f − 1) = a + b·k, a straight line. | formula ln(f − 1) = a + b·k | — | yes: Why the curve becomes a line |
| **s6 Snap to a line** (film) | | | | |
| 8.1 | Now plot ln(f − 1) instead: −0.6931, −2.3026 and −2.9957. On the log scale the three points snap almost onto a straight line. | showpiece: dots spring from ordinary to log positions; by-eye guide line | `least_squares.ln4`, `through_ends` | — |
| 8.2 | Which line? Any line misses each point by some vertical distance. Least squares picks the line whose squared misses add up to the smallest total. | fitted line and dashed misses; misses, squares, total | `least_squares.best` | yes: Why square the misses |
| 8.3 | Move the line up by 0.1 and the total rises to 0.1699; down by 0.1, to 0.1700. The best height is where the misses above and below balance. | line moves up 0.1, down 0.1, back; totals appear | `least_squares.up`, `.down` | yes: The best height: the misses balance |
| 8.4 | Tilting the line the same way gives the slope: b = −1.1513. Least squares has a formula for it, worked here with the logarithms to six decimals. | slope line in panel | `least_squares.sxy`, `.sxx`, `.b` | yes: The slope, worked |
| 8.5 | Then the height: a = −1.997155 + 2 × 1.1513 = 0.3054. The fitted line is ln(f − 1) = 0.3054 − 1.1513·k. | height line in panel; fitted-line label | `least_squares.y_mean`, `.a` | yes: The height, worked |
| **s7 The tail runs past the edge** (film) | | | | |
| 9.1 | Undo the logarithm: e to the b, e to the −1.1513, is 0.3162. On the fitted curve each step's excess development is 0.3162 of the step before. | log chart to −10; decay line in panel | `ep05.decay` (= `tiny.tail.decay`) | yes: Reading the slope as a decay |
| 9.2 | Follow the line past the edge. From 48 to 60 months: 1 + e to the (0.3054 − 1.1513 × 4) = 1.0136. Then 1.0043, 1.0014, 1.0004 and 1.0001. | dashed line past the edge, hollow fitted points, factor list | `tail_steps.factors` (first three = `tiny.tail.next_factors`) | yes: The fitted factors, step by step |
| 9.3 | Multiply them all: the product is 1.0199. That is the development from 48 months to ultimate: the tail factor. | product in panel | `tail_steps.product`, `tiny.tail.tail` | yes: Why the tail is a product |
| 9.4 | Another curve, the inverse power curve, falls more slowly. Fitted to the same three factors, it gives a tail of 1.1072 over the next 100 years. | inverse power curve (dotted, sky) | `inverse_power` | yes: The inverse power curve |
| 9.5 | A warning: a straight line always passes exactly through two points, so a fit to two points cannot fail. Through the last two alone, the tail would be 1.0508. | two-point line (dotted, red) | `two_points` | yes: Extrapolating from two points |
| **s8 What the tail changes** (film) | | | | |
| 10.1 | The tail sits after every age, so every CDF is multiplied by it: 1.7325 × 1.0199 = 1.7670 at 12 months, and so on down to 1.0199 at 48. | × tail and CDF-with-tail columns appear | `tiny.tail.cdf_with_tail`, `effect.rows` | — |
| 10.2 | AY2021 now reaches 168 × 1.0199 = 171.34, close to its incurred 172. The open case reserves were the tail showing through. | AY2021 ultimate; equation 168 × 1.0199 = 171.34 ≈ 172 incurred | `tiny.plants` | yes: The puzzle from The Ladder, answered |
| **d3 The tail's effect** (decision) | | | | |
| 11.1 | AY2023's latest paid is 210, at 24 months. Without a tail its CDF was 1.1550 and its ultimate 242.55. | CDFs with tail; AY2023 line | `tiny.tail.cdf_with_tail`, `paid_cl.rows[2]` | — |
| 11.2 | With the tail of 1.0199, what is AY2023's ultimate? | choice of 4 (row) | `effect.rows[2]` | — |
| 11.3 | 210 × 1.1780 = 247.38: the CDF at 24 months already holds the tail. AY2023's reserve rises from 32.55 to 37.38. | equation 210 × 1.1780 = 247.38 | `effect.rows[2]` | — |
| **s9 Every reserve rises** (film) | | | | |
| 12.1 | Every reserve rises: 3.34, 14.39, 37.38 and 122.72. The total is 177.83 against 159.90 without a tail: 17.93 more. | with-tail bars grow under the faint no-tail bars; total line | `effect.rows[].reserve`, `total_reserve`, `increase` | yes: The reserves with the tail |
| 12.2 | Forgetting the tail on a long-tail line understates every year at once. Here the tail is small; on a book full of injury claims it can be far larger. | holds | — | — |
| **s10 Hand, code, package** (film) | | | | |
| 13.1 | In the notebook, np.log takes the logarithms and np.polyfit fits the line: the same a and b, 0.3054 and −1.1513, and the same tail, 1.0199. | code card: np.log, np.polyfit, np.prod | `least_squares.a/b`; full-precision tail computed in the scene | yes: The fit, line by line |
| 13.2 | Always plot fitted against actual. The points should sit close to the line; if they bend away from it, the curve is the wrong shape. | code card: matplotlib fitted against actual | — | — |
| 13.3 | A function returns the selected factors and a record of every choice: the years used, the years left out, and the reason for each. | code card: select_factors with a record | — | yes: The selection, with its record |
| 13.4 | Then the chainladder package checks you: TailCurve fits the same exponential decay and finds a tail of 1.0199. Hand first, code second, package third. | code card: chainladder.TailCurve | full-precision reserve computed in the scene | yes: What the package calls do |

## Decisions
1. **d1 Which average would you select here, and why?** (12→24, illustration). Options:
   1.5957 without AY2020 (right: the cause is known and recorded); 1.6724 all six years (hint:
   one claim of 200 pulls the factor up and every younger year would be projected as if it had
   the same claim); 1.5932 latest three (hint: misses AY2020 by luck, not by reason, and drops
   two normal years; latest years are for a changed pattern); 1.6022 without highest and lowest
   (hint: also drops a normal low year and records no cause; remove exactly the point with the
   known cause). Not a guess: 1.3 showed the cause and scene 2 computed every average.
2. **d2 An inconvenient point** (36→48, AY2019 high, claims file checked, no cause). Options:
   keep it and note "checked, no cause" (right); leave it out because it raises the reserve
   (hint: lowering the reserve is not a reason; the point is evidence); replace it with the
   others' average (hint: that invents data); drop every ratio above the average (hint: always
   removes the high half, biasing the factor and reserve low). Reveal: selected 1.0721.
3. **d3 The tail's effect**: AY2023's ultimate with the tail. 247.38 (right: 210 × 1.1780);
   242.55 (hint: that is without a tail); 214.18 (hint: the tail alone; AY2023 must still grow
   from 24 to 48 months, use its CDF with the tail); 371.07 (hint: the CDF at 12 months; AY2023
   sits at 24). Not a guess: 10.1 showed every CDF with the tail.

## Quiz plan (15)
New (fresh numbers each sitting, rounding rule as the bible): q01 average without highest and
lowest of six ratios (numeric, table picture) · q02 average of the latest three years (numeric,
vector picture) · q03 which average fits a situation (choice, every option with why) · q04 good
reasons to exclude a link ratio (multiSelect) · q05 ln(f − 1) for a given factor (numeric) ·
q06 a fitted factor 1 + e^(a + b·k) past the last age (numeric) · q07 least-squares b and a
through three points (table; values chosen so the hand working is exact) · q08 the tail as the
product of fitted factors (numeric, vector picture) · q09 ultimate and reserve with a tail
(table) · q10 spot the error in a tail calculation (spotError: ln of f instead of f − 1; adding
instead of multiplying; tail left off a younger year's CDF).
Review: q11 volume-weighted factor 24→36 (ep 4) · q12 CDF at 24 months (ep 4) · q13 reserve =
latest × CDF − latest (ep 4) · q14 paid-to-incurred ratio (ep 3) · q15 the calendar year a cell
sits on (ep 2, choice).

## Cheat sheet
Lines: averages (all years · latest n · without high and low) · leave a point out only for a
cause you can name · selected factor + a record of every choice · exponential decay: ln(f − 1)
= a + b·k · least squares: b = Σ(k − k̄)(y − ȳ) ÷ Σ(k − k̄)², a = ȳ − b·k̄ · tail = product of the
fitted factors past the last age. Terms: selected factor, outlier, tail factor, logarithm,
exponential decay, least squares.

## Plants
Pays off episode 4's planted puzzle on 10.2: AY2021's paid reserve was 0 with 4.00 of case
reserves open; with the tail its ultimate is 168 × 1.0199 = 171.34, close to the incurred 172.
The remaining comparison of paid and incurred is left to The Two Ledgers (episode 8).

## Checks before building
All Tiny Triangle figures exist in the bible; the illustration and the least-squares working
come from the plug-in, whose tests reconcile every shown figure with the shown figures it is
computed from (a, b, decay and tail equal `tiny.tail`). Terms: only episodes 1–5.

## Hands on to later episodes
The paid-against-incurred comparison of AY2021 (episode 8); the chainladder package's own
tail options beyond exponential and inverse power are further reading.
