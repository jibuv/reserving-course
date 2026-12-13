# Episode 14: Traps and failures (The Repair Shop)

Final episode. Built on the episode 4 pattern (`src/content/ep04/`), with the episode 6 pattern
for decisions and code cards. Figures: `bibleFigures.tiny` and the plug-in `bibleFigures.ep14`
(`tools/bible/figures_ep14.py`).

## Purpose
Recognise the classic ways reserving goes wrong, diagnose them from a symptom and its evidence,
measure each in AED thousands of reserve, and present a result as a range with its key
judgements and a sensitivity for each. After this episode the learner can run a reserve review.

## Outcomes
- Read four reserves for one triangle (159.90, 147.62, 151.11, 145.63) as clues, not as noise.
- Diagnose paid against incurred: AY2024's paid ÷ incurred at 12 months, 0.8421, the highest yet.
- Measure cost per claim (6.72 to 8.48 on paid, 6.88 to 8.08 on incurred) against 5% inflation.
- Diagnose a change in business mix, a large loss, a calendar-year effect, negative incrementals
  (salvage, subrogation, reopened claims) and a duplicated transaction; say each one's repair.
- Say why an ELR that is only the plan, and a chain ladder on one young cell, both fail.
- Run sensitivity tests one change at a time (12→24 factor 1.4500 and 1.5500; ELR 75% and 85%
  for BF; tail 1.0199) and show why two at once cannot be read.
- Write data-validation checks, a reserving checklist and a reusable function in Python.
- Present a one-page reserve memo: best estimate 150.94, range 144.17 to 166.24, key judgements.

## Colour world
Graphite `#262626`, spark orange `#FF7A45` (`--tone-accent`). Data tones as everywhere (paid teal,
incurred pink, factors gold, premium sand, reserve magenta, ultimate sky). Motif: repair tickets
on a workbench (a tag with a punched hole, its number in the accent).

## Terms introduced
business mix · large loss · catastrophe loss · negative incremental · reopened claim · salvage ·
subrogation · sensitivity test · reserve range · reserve review. Terms from all earlier episodes
are used freely.

## Plug-in figures (`bibleFigures.ep14`)
`gap` (paid against incurred by year, paid ÷ incurred at 12 months) · `severity` (cost per claim
paid and incurred, 5% index 1.1576) · `mix`, `large`, `calendar`, `recoveries`, `duplicate`
(small variants of the Tiny Triangle, every one labelled "Illustration, not the Tiny Triangle")
· `plan` (loss ratios 67.2%, 76.1%, 80.9%, 86.6%; BF at the plan's 70% = 132.22) · `sensitivity`
(factor, ELR and tail tests, one at a time, plus the two-at-once trap 187.25 against 27.18 added
alone) · `memo` (estimate 150.94 = chain ladder 0.00 + 10.15 + 32.55 and BF 108.24; tests; range).

## Scenes and pages
41 pages in 12 scenes (6 films, 6 decisions). Captions are exact as rendered. Every decision
shows its symptom and its evidence first, asks for the cause, then reveals the measured effect.

| Page | Caption | More info? |
|---|---|---|
| **s1 The Repair Shop** (film) | | |
| s1.1 | The Repair Shop. Four reserves for the same Tiny Triangle: paid chain ladder 159.90, incurred 147.62, Bornhuetter-Ferguson 151.11, Cape Cod 145.63. Why do they differ? | yes: What each method trusts |
| s1.2 | A reserve review asks that question before anyone signs. Each symptom on a triangle becomes a repair ticket: read the evidence, diagnose the cause, then measure its effect. | yes: The reserve review |
| s1.3 | The rule of the shop: never guess. A cause is named only when the evidence points to it, and every cause is measured in AED thousands of reserve. | — |
| **d1 Ticket 1: paid against incurred** (decision) | | |
| d1.1 | Ticket 1. Paid says 159.90, incurred 147.62. AY2024 carries 13.38 of the 12.28 gap, and its paid ÷ incurred at 12 months, 0.8421, is the highest yet. | yes: Reading the gap |
| d1.2 | What most likely explains a paid reserve that is higher than the incurred reserve, mostly in AY2024? | — |
| d1.3 | Paid ran ahead in AY2024, so 160 × 1.7325 overshoots: 117.20 against 103.82. Check closed counts and case reserves before trusting either. | yes: Faster payment or weaker case reserves |
| **s2 Ticket 2: the cost per claim** (film) | | |
| s2.1 | Ticket 2. On paid ultimates the cost per claim climbs from 6.72 to 8.48, 8.1% a year. Claims inflation ran at 5%: 6.72 × 1.1576 = 7.78. | yes: Measuring the rise |
| s2.2 | On incurred ultimates it climbs from 6.88 to 8.08, 5.5% a year, close to inflation. The jump to 8.48 is Ticket 1's AY2024 paid projection, not dearer claims. | yes: Same claims, two measurements |
| **d2 Ticket 3: a new line in the mix** (decision) | | |
| d2.1 | Ticket 3. Each year's 12→24 link ratio is higher than the last: 1.3273, 1.3500, 1.3923. No single cell looks wrong. The chain ladder expects one pattern; this book keeps changing. | yes: A drift is not noise |
| d2.2 | The claims system shows a fleet line launched in 2021, slower to pay than private cars. Its share of 12-month paid has grown from 9.1% to 46.7%. | — |
| d2.3 | Which cause fits a steady rise in the link ratios, with a new line growing in the book? | — |
| d2.4 | Cars alone develop 1.3000 every year, fleet alone 1.6000. Reserved separately: 124.04. Together: 93.75. The mix change hides 30.29. | yes: Why mixing hides money |
| **d3 Ticket 4: one big claim** (decision) | | |
| d3.1 | Ticket 4. AY2022's 12→24 link ratio is 1.6800, against 1.4400 before this update. One cell jumped by 30; the other years' links look ordinary. | — |
| d3.2 | The claims file explains the jump: a single injury claim of 30, paid in full, about 4.5 times the average claim. A large loss is a claim far above the typical size. | — |
| d3.3 | How should this one claim be handled before the factors are chosen? | — |
| d3.4 | Left in, the chain ladder reserves 172.75; with the claim treated separately, 159.90. It overstates by 12.85: a one-off, paid claim projected onto younger years. | yes: Large losses and catastrophes |
| **d4 Ticket 5: a diagonal lights up** (decision) | | |
| d4.1 | Ticket 5. On the lit diagonal, calendar 2024, every link ratio jumps together: 1.1556 at 24→36 and 1.6667 at 12→24, each above the older year in its column. | — |
| d4.2 | Operations confirm a new claims system in 2024 that released a backlog of approved payments. Every open year received its share in the same calendar year. | — |
| d4.3 | A whole diagonal moved, and a system change explains why. What kind of effect is this? | — |
| d4.4 | Ahead of time, 30 was paid early. The ladder reads it as growth and reserves 185.78; the true figure is 129.90. It overstates by 55.88. | yes: Calendar-year effects |
| **d5 Ticket 6: when paid goes down** (decision) | | |
| d5.1 | Ticket 6. AY2021's paid claims fall from 160 to 156: the incremental is −4, and the 36→48 link ratio is 0.9750. Money cannot be paid backwards. | yes: Cumulative claims that fall |
| d5.2 | Motor claims bring money back. A written-off car is sold for salvage; an at-fault driver's insurer repays by subrogation. Here 8 was paid, 7 salvaged and 5 recovered. | — |
| d5.3 | Paid fell with no error in the data. What explains a negative incremental here? | — |
| d5.4 | Net incremental: 8 − 7 − 5 = −4. Fed through the ladder, 0.9750 cuts the reserve to 107.57, 52.33 below 159.90. | yes: Recoveries, and reopened claims |
| **s3 Ticket 7: the plan as ELR** (film) | | |
| s3.1 | Ticket 7. The plan says 70%. The chain ladder's loss ratios are 67.2%, 76.1%, 80.9%, 86.6%: above the plan in three years out of four. | yes: Where an ELR comes from |
| s3.2 | Bornhuetter-Ferguson with the plan's 70% reserves 132.22; with 80%, 151.11. An ELR that is just the plan hands its optimism to the reserve: 18.89 lower. | yes: An ELR that drives the answer |
| s3.3 | The opposite trap: the chain ladder on one young cell. AY2024's 160 × 1.7325; ten more paid by chance moves the ultimate 17.33. Test it, and give a range. | yes: A small cell times a big factor |
| **d6 Ticket 8: totals that disagree** (decision) | | |
| d6.1 | Ticket 8. The triangle's latest paid adds to 766; the ledger says 741. Totals that do not reconcile are the first sign of bad data. | — |
| d6.2 | A search for the 25 finds transaction T-2024-0417 twice. AY2023's link ratio jumps to 1.7407: a duplicate, not a development. | — |
| d6.3 | The data disagrees with its own source. What is the right repair? | — |
| d6.4 | The duplicate lifts the ladder's reserve to 176.61: 16.71 too much. Remove it and the triangle reconciles to the ledger at 741. | yes: Data errors and how they show |
| **s4 Sensitivity tests** (film) | | |
| s4.1 | A sensitivity test changes one input by a stated amount. The 12→24 factor 1.5000 becomes 1.4500: reserve 150.67. At 1.5500: 169.15. | yes: Running one test |
| s4.2 | Same test on BF (151.11): ELR 75% gives 141.67, 85% gives 160.55. Adding the tail 1.0199 to the paid ladder gives 177.83. | yes: Each test from its own base |
| s4.3 | The trap: factor 1.5500 and the tail together give 187.25, up 27.35. Alone they add to 27.18. Change one input at a time. | yes: Why one at a time |
| **s5 The checks in Python** (film) | | |
| s5.1 | Validation checks first, written as one function: no duplicate ids, no payments dated after the valuation date, counts that never fall, and totals that reconcile to the ledger. | yes: Four checks, line by line |
| s5.2 | A reserving checklist as code: each repair ticket becomes one named step. The review runs them in order and prints ok, or what it found, before anyone signs. | yes: Why a checklist |
| s5.3 | A final reusable file, reserving.py, keeps the course's methods in one file, with one function for sensitivity. It changes a single input by name, so factor 1.4500 reports −9.23. | yes: A sensitivity function |
| **s6 The reserve memo** (film) | | |
| s6.1 | The reserve memo, on one page. The best estimate is 150.94: chain ladder for the mature years, Bornhuetter-Ferguson for AY2024's 108.24. One number is where a memo begins, not where it ends. | yes: Which method for which year |
| s6.2 | The range runs from 144.17 to 166.24: the lowest and highest reserve from every test and every method. A reserve range tells the reader how much the estimate can move. | yes: Where the range comes from |
| s6.3 | Key judgements come next, each with its own test run one change at a time. The reader sees which choice matters most: here, the tail. | yes: A sensitivity for each judgement |
| s6.4 | That is the whole course. A reserve is an estimate with a range, a list of judgements and a sensitivity for each. Never one number alone, and never several changes at once. | — |

## Decisions
Every wrong option carries a hint that names the mistake (`decisionChoice`).
1. **d1 Ticket 1, paid against incurred.** Right: AY2024 paid faster, so paid overshoots. Wrong:
   "claims are dearer" (hint: dearer claims would lift incurred too); "the incurred triangle is
   wrong" (hint: nothing shows an error; a gap is a clue); "a tail factor is missing" (hint: a
   tail raises both reserves and cannot open a gap at 12 months).
2. **d2 Ticket 3, a new line in the mix.** Right: a change in business mix. Wrong: a calendar-year
   effect (one diagonal, across every age); one large claim (one cell, not a steady climb); the
   chain ladder is broken (the pattern it copies is a changing blend).
3. **d3 Ticket 4, one big claim.** Right: take it out and reserve it separately. Wrong: leave it
   in (three younger years borrow a one-off); delete the claim (real payments are lost); use a
   simple average (a one-off is not a pattern).
4. **d4 Ticket 5, a diagonal lights up.** Right: a calendar-year effect. Wrong: AY2023 is a worse
   year (one row, not a diagonal); steady inflation (one diagonal, once); the average will absorb
   it (into every factor, for good).
5. **d5 Ticket 6, when paid goes down.** Right: salvage and subrogation. Wrong: a duplicate (can
   only raise paid); a reopened claim (the opposite sign); a wrong date (moves, does not shrink).
6. **d6 Ticket 8, totals that disagree.** Right: remove the duplicate, rebuild and reconcile.
   Wrong: lower the factor (hides the error); trust the triangle over the ledger; drop AY2023.

## Traps (the episode itself)
Changing several assumptions at once (s4.3, quiz 7, 8) and presenting one number without a range
(s6, quiz 7).

## Quiz plan (15)
New, fresh figures each sitting: q01 reserve move for a changed factor (numeric) · q02 BF reserve
move for a changed ELR (numeric) · q03 diagnosis from a symptom (choice) · q04 data-validation
checks (multiSelect) · q05 net recovery (numeric, bars picture) · q06 link ratio with and without
a large claim (table) · q07 the trap in a memo (spotError) · q08 steps of a sensitivity test
(order) · q09 paid against incurred, 159.90 against 147.62 (choice, bars picture) · q10 cost per
claim against inflation (numeric, bars picture). Review: q11 pure IBNR (ep 1) · q12 link ratio
(ep 3) · q13 chain-ladder reserve (ep 4) · q14 BF reserve (ep 6) · q15 actual ÷ expected (ep 13).

## Cheat sheet (six lines, six terms)
Diagnose first · take out large losses, recoveries and duplicates · lit diagonal, lit row, drift ·
negative incremental = gross − salvage − subrogation · data checks · report estimate, range,
judgements, sensitivities. Terms: business mix, large loss, negative incremental, reopened claim,
sensitivity test, reserve range.

## Python cards (scene s5)
`check_data` (no duplicate ids, no future dates, counts never fall, totals reconcile), a
`CHECKLIST` run by `run_review`, and the reusable `reserving.py` with `sensitivity(run, base,
name, value)`.
