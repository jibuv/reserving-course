# Episode 13: Monitoring: actual versus expected (The Check-up)

## Purpose
After this episode the learner can check a reserve against what actually happens: work out the
payments the selected pattern expected for the next period, compare them with the payments that
arrived (A vs E), decide whether a gap is noise or a signal, roll a reserve forward between full
reviews, read favourable and adverse development in a run-off and in a claims development table,
back-test a method on real data, and automate a quarterly A vs E report in Python.

## Outcomes
- Compute expected payments for the next period: latest × (next factor − 1), one step only.
- Compute A − E and A − E as a percentage of expected; say what the sign means.
- Judge a gap against a rough yardstick built from Mack's standard error, saying plainly that
  Mack's figure is for the whole future reserve, so judging one year's payments against it is
  only a rough guide.
- Explain why a small year's percentage gap is the noisiest (standard error rises for younger
  years, its coefficient of variation falls).
- Roll a reserve forward (hold the ultimates, subtract payments) and compute the run-off result
  = opening reserve − (paid + closing reserve); name it favourable or adverse.
- Read a claims development table (term from The Balance Sheet) across a row.
- Back-test: project from an old valuation, find the actual payments on the held-back diagonal,
  take A − E, and compare projected and actual ultimates.
- Avoid the two traps: reacting to one quarter's noise, and comparing against a pattern that has
  since been changed.

## Colour world
Clinic blue-green `#0E3A46`, accent `#7FF0D8`; motif: a dashboard filling up. Data tones are the
course's usual ones: paid teal, expected payments and reserves magenta, factors gold, ultimates
sky. Right and wrong tones are used only for answers and for the noise-or-signal bands.

## Terms introduced
actual versus expected (A vs E) · roll-forward · run-off · favourable development · adverse
development · back-testing.

## Rounding rule and data
Amounts to 2 dp, factors to 4 dp, percentages to 1 dp, computed from the rounded figures shown.
The Tiny Triangle's figures come from the bible (`ave`, `cash_flows`, `mack`); episode 13's own
figures come from `tools/bible/figures_ep13.py` (`bibleFigures.ep13`): illustrative actuals by
quarter and by accident year that add to the bible's 120.00; the quarterly pattern (28%, 26%,
24%, 22%); the rough yardstick; the roll-forward and re-projection; the changed-pattern trap; and
a back-test on the CAS Loss Reserving Database (private passenger auto, company 620, US$
thousands, whole thousands) read with the `csv` module from `notebooks/data/ppauto_pos.csv`.

## Scenes and pages

| Page | Caption | More info |
|---|---|---|
| **s1 A year later** (film) | | |
| 1.1 | A year ago you set the paid reserve at 159.90. The selected pattern said it would arrive as 111.15 in 2025, 35.55 in 2026 and 13.20 in 2027. | yes: Where the expected payments come from |
| 1.2 | 2025 is over and 120.00 was paid. Actual versus expected, A vs E, sets what arrived beside what the pattern expected: A − E = +8.85. | yes: Actual versus expected, A vs E |
| **s2 Expected, year by year** (film) | | |
| 2.1 | Each year's expected payment is one step along the pattern: latest × (next factor − 1). AY2024 stands at 160: 160 × (1.5000 − 1) = 80.00. | yes: One step, not the whole way |
| 2.2 | The same step for every year: 10.15, 21.00 and 80.00. AY2021 is at its last age and expects nothing. Together, 111.15. | yes: The expected 2025 payments, worked |
| **d1 Your turn: an expected movement** (decision) | | |
| 3.1 | Next year's check needs next year's expectation. AY2023 is projected to reach 231.00 at 36 months, then step to 48 months in 2026. | - |
| 3.2 | How much is AY2023 expected to pay in 2026? | - |
| 3.3 | 231.00 × (1.0500 − 1) = 11.55: exactly AY2023's share of the 2026 cash flow. Every year's check uses the step that year takes. | yes: AY2023's expected movements, step by step |
| **s3 Is a gap big?** (film) | | |
| 4.1 | By accident year the gaps are +2.25, +2.10 and +4.50. As percentages: +22.2%, +10.0% and +5.6%. The smallest year shows the biggest percentage. | yes: A percentage depends on its base |
| 4.2 | Mack's standard error, 36.03, is for the whole reserve of 159.90, not one year's payments. As a rough guide for 2025, keep its 22.5% share. | yes: A rough yardstick, honestly labelled |
| **s4 Noise or signal?** (film) | | |
| 5.1 | Move 2025's actual payments. A gap under one yardstick is ordinary noise, up to two is worth a look, and beyond two points to a cause. | yes: A rule of thumb, not a test |
| 5.2 | Look by year. Mack's standard error rises as years get younger, 9.96, 15.41 and 20.59, yet its share of each reserve falls: 98.1%, 47.3% and 17.6%. | yes: Absolute against relative uncertainty |
| **s5 The dashboard** (film) | | |
| 6.1 | Replay 2025 as it unfolded. Spread the expected 111.15 over four quarters by a stated pattern: 28%, 26%, 24% and 22%. Dashed bars are what each quarter should bring. | yes: Where the quarterly pattern comes from |
| 6.2 | Quarter 1 closes: 30.40 paid against 31.12 expected. A − E = −0.72, −2.3% of expected so far. Slightly under. | yes: Reading the first quarter |
| 6.3 | Quarter 2 brings 33.80 against 28.90: +4.90. Half way, the running A − E is +4.18, +7.0% of expected so far. | yes: The running total after two quarters |
| **d2 Re-reserve now, or wait a quarter?** (decision) | | |
| 7.1 | End of June. Two quarters in, A − E is +4.18, +7.0% of what was expected so far: one quarter below, one above. Your manager asks what to do. | - |
| 7.2 | Re-reserve now, or wait a quarter? | - |
| 7.3 | Wait, and watch. Reacting to one quarter's noise is the classic trap: a reserve that jumps every quarter is less reliable, not more. Act if the gap grows or persists. | yes: Why waiting is the right call here |
| **s6 The year closes** (film) | | |
| 8.1 | You waited. Quarter 3 brings 26.10 against 26.68: −0.58. The running A − E is +3.60, +4.2% so far. | yes: Quarter 3 |
| 8.2 | Quarter 4 brings 29.70 against 24.45. The year: 120.00 against 111.15, A − E = +8.85, +8.0%. | yes: The year closes |
| **s7 Roll-forward and run-off** (film) | | |
| 9.1 | Between full reviews, roll the reserve forward: keep the ultimates and take off what was paid. At 30 June 159.90 − 64.20 = 95.70 is left. | yes: A roll-forward, step by step |
| 9.2 | At year end, re-run the chain ladder on the new diagonal with the same factors. AY2024 now stands at 244.50 at 24 months: 244.50 × 1.1550 = 282.40. | yes: Re-projecting AY2024 |
| 9.3 | Run-off result = opening reserve − (paid + closing reserve) = 159.90 − (120.00 + 49.56) = −9.66. Negative is adverse development. | yes: Favourable and adverse development |
| **d3 Your turn: AY2023's run-off** (decision) | | |
| 10.1 | Take one year, AY2023. A reserve of 32.55 was held, 23.10 was paid in 2025, and the re-projection says 11.66 is still needed. | - |
| 10.2 | What is AY2023's run-off result for 2025, and is it favourable or adverse? | - |
| 10.3 | 32.55 − (23.10 + 11.66) = −2.21: adverse. AY2023 cost more than the reserve held, though by a small margin. | yes: Two parts of the same gap |
| **s8 The claims development table** (film) | | |
| 11.1 | Annual reports publish a claims development table: each accident year's estimated ultimate at successive year ends, beside what has been paid. Here it is for two year ends. | yes: Reading the table |
| 11.2 | Read across a row. Rising estimates are adverse development; falling ones are favourable. Here the changes are 0.00, +2.25, +2.21 and +5.20: +9.66 adverse in all. | yes: What the table tells a reader |
| **s9 The pattern that moved** (film) | | |
| 12.1 | Judged against the pattern in force on 31 December 2024, 2025 paid 120.00 against 111.15: A − E = +8.85, +8.0%. | - |
| 12.2 | Suppose a later review lifts the 12→24 factor to 1.5500. Judged against that, A − E shrinks to +0.85, +0.7%: a trap, not an improvement. | yes: The yardstick moved, not the forecast |
| **s10 Back-testing** (film) | | |
| 13.1 | A real back-test. Stand at the end of 1997 with real paid claims, project with the chain ladder, then compare with what the later diagonals show happened. | yes: What back-testing is |
| 13.2 | The pattern expected 1998 payments of 35,149 in all. For each accident year: paid to 1997 × (next factor − 1). AY1997 alone was expected to pay 17,166. | yes: The rounding rule on real data |
| 13.3 | The held-back 1998 diagonal: 33,007 actually paid. A − E = −2,142, −6.1%. AY1992 is +168.0%, but on only 294 expected. | yes: Reading real A vs E |
| 13.4 | Years later every year reaches 120 months. Projected ultimates total 506,190; the outcome is 503,945: −0.4% of the ultimate, −3.2% of the 1997 reserve. | yes: Projected against actual ultimates |
| **s11 The report in code** (film) | | |
| 14.1 | Do not rewrite what you have. Import the factor function from your own code file, then expected_next() takes each year's latest and applies one step: latest × (factor − 1). | yes: Reusing earlier work |
| 14.2 | ave_report() sets expected beside actual, adds a total row, and computes A − E and its percentage of expected. Run it each quarter on fresh data and the report writes itself. | yes: The report function |
| 14.3 | Run it on the back-test, then export: report.to_csv() saves the table and savefig() saves the chart. The total's percentage prints as −6.1%, as on the screen. | yes: Exporting tables and charts |


## Decisions
1. **d1 Your turn: an expected movement.** AY2023's expected payment in 2026 (11.55 = 231.00 ×
   (1.0500 − 1)). Wrong options: the factor applied to the ultimate; the 2025 step (24 to 36
   months) instead of 2026's; the whole reserve (every future step). Each hint names the mistake.
2. **d2 Re-reserve now, or wait a quarter?** End of June, A − E +4.18 (+7.0%) with Q1 below and
   Q2 above expected, about a sixth of a yardstick. Right: wait, note the gap. Wrong: re-reserve
   now (percentage of half a year swings easily); raise every factor at once (moves the whole
   pattern on noise); release reserve because Q1 was low (smaller noise, wrong direction).
3. **d3 Your turn: AY2023's run-off.** Facts first (32.55 held, 23.10 paid, 11.66 needed), then
   −2.21 adverse. Wrong: the sign reversed; opening minus paid only (forgets the closing
   reserve); the A − E on payments alone.
Trap pages: s9 (a pattern changed since is not the yardstick) and d2 (one quarter's noise).

## Interactions
- s4: a slider moves 2025's actual payments from 90 to 180; the marker on a number line of
  yardsticks and the verdict (noise, a look, a signal) follow.
- s5/s6 showpiece: expected bars (dashed) fill with actual payments quarter by quarter; the
  running A − E panel updates; a decision sits between the two scenes.

## Python cards (s11)
`expected_next()` reusing `age_to_age` from The Ladder; `ave_report()`; a run on the back-test
that exports a CSV table and a chart. Built on `notebooks/course_tools.py` (`load_cas`,
`load_cas_full`). Checked against the plug-in: percentages agree; amounts differ in the last
digits because the screen rounds each factor to four decimals first.

## Quiz plan (15)
New (ep 13): expected payments for the next period (numeric); A − E (numeric); A − E as a
percentage with a bars picture (numeric); favourable or adverse from two ultimates (choice);
run-off result with a table picture (numeric); which expectation after a pattern change
(choice); what to do about one quarter's gap (multi-select); quarterly expected from a stated
pattern (table); the steps of a back-test (order); spot the error in an A vs E working
(spot-the-error). Review: ultimate from latest × CDF (ep 4); percentage unpaid (ep 6); deflating
by an index (ep 9); coefficient of variation (ep 10); present value (ep 12).

## Cheat sheet
Six lines: expected next year; A − E; run-off; yardstick; pattern in force at the start;
back-test. Six terms: A vs E, roll-forward, run-off, favourable development, adverse
development, back-testing.

## Hands on to later episodes
The Repair Shop (episode 14) takes the discipline further: sensitivity tests, reserve ranges and
the full review cycle that A vs E monitoring feeds.
