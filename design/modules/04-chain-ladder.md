# Episode 4: The chain ladder (The Ladder)

Pilot episode: built first; its files are the pattern for every other episode.

## Purpose
After this episode the learner can project a triangle to ultimate with the chain ladder, by
hand and in Python: compute volume-weighted age-to-age factors, turn them into cumulative
development factors (CDFs), find each year's ultimate and reserve, and say how much of a
year has developed. They can also run the same method on incurred data and see it give a
different answer.

## Outcomes
- Compute a volume-weighted age-to-age factor from a triangle, and a simple average.
- Explain why the volume-weighted factor is a weighted average of the link ratios.
- Multiply factors into a CDF and pick the CDF that matches a year's latest age.
- Compute ultimate = latest × CDF and reserve = ultimate − latest; total the reserve.
- Read percentage developed = 1 ÷ CDF.
- Spot the classic errors: the wrong CDF (off by one age), a simple average across very
  different volumes.

## Colour world
Deep teal `#0E4A52`, ladder gold accent. Data tones: paid teal, factors gold, projected cells
and ultimates sky, reserve magenta, case reserves orange, incurred pink.

## Terms introduced
chain ladder · age-to-age factor · volume-weighted average · simple average · cumulative
development factor (CDF) · percentage developed · lower triangle · projection.

## Scenes and pages

| Page | Caption | What moves | Figures | More info |
|---|---|---|---|---|
| **s1 What the empty cells hold** (film) | | | | |
| 1.1 | The Tiny Triangle's paid claims, in AED thousands. Every number is a running total: what was paid by that age. | triangle fades in | `data.paid` | — |
| 1.2 | Below the diagonal the cells are empty: the future. Filling them is the lower triangle, and filling it is reserving. | empty cells pulse | — | yes: why the shape is a triangle; what the empty cells mean |
| 1.3 | Only AY2021 has been watched to 48 months. The chain ladder lets younger years borrow the older years' pattern, one step at a time. | AY2021 row lights | — | yes: the assumption, in plain words |
| **s2 One factor per step** (film) | | | | |
| 2.1 | Three years were seen at both 12 and 24 months: 2021, 2022 and 2023. Their two columns hold the evidence for that step. | the 12 and 24 cells of those rows light | — | — |
| 2.2 | Add each column: 540 at 24 months against 360 at 12. Their ratio, 1.5000, is the age-to-age factor from 12 to 24 months. | formula builds 540 ÷ 360 = 1.5000 | `paid_cl.factors[0]` | yes: worked sums |
| **d1 Your turn: 24 to 36 months** (decision) | | | | |
| d1.1 | Now the step from 24 to 36 months. Only two years have both ages. | 2021, 2022 at 24/36 light | — | — |
| d1.2 | Which is the age-to-age factor from 24 to 36 months? | choice of 4 | `paid_cl.factors[1]`, link ratios | — |
| d1.3 | 160 + 203 = 363, over 150 + 180 = 330: 1.1000. Column sums, not one year's ratio. | formula | | yes: why each wrong option is wrong |
| **s3 Weighted or simple?** (film) | | | | |
| 3.1 | Each year's own ratio from 12 to 24 differs: 1.5000, 1.4400 and 1.5556. These are the link ratios you met on the grid. | three ratios appear | `link_ratios` | — |
| 3.2 | Their simple average is 1.4985. The column-sum factor, 1.5000, is a volume-weighted average instead. | two numbers side by side | `simple_average.12_24` | yes: the weights 100/360, 125/360, 135/360 and the algebra |
| 3.3 | Bigger years count for more: AY2023's 135 weighs more than AY2021's 100. With similar volumes the two averages agree; with very different volumes they part. | weight bars | — | yes: when to prefer which |
| 3.4 | The last step has one year only. AY2021's own ratio, 168 ÷ 160 = 1.0500, is the factor from 36 to 48 months. | formula | `paid_cl.factors[2]` | — |
| **s4 The ladder** (film, showpiece) | | | | |
| 4.1 | Now climb. AY2022 stands at 203 after 36 months; one step at 1.0500 takes it to 213.15. | cell fills, counting | `projected_paid` | — |
| 4.2 | AY2023 climbs two rungs: 210 × 1.1000 = 231.00, then 231.00 × 1.0500 = 242.55. | two cells fill | | — |
| 4.3 | AY2024 climbs all three: 160 × 1.5000 = 240.00, × 1.1000 = 264.00, × 1.0500 = 277.20. | three cells fill | | yes: each multiplication written out |
| 4.4 | The last column now holds each year's ultimate: what it is expected to cost when every claim is settled. This filling-in is a projection. | ultimate column lights | `paid_cl.rows[].ultimate` | — |
| **s5 The shortcut: one CDF** (film) | | | | |
| 5.1 | Climbing three rungs is the same as multiplying the three factors first: 1.5000 × 1.1000 × 1.0500 = 1.7325. | formula builds | `paid_cl.cdf.12` | — |
| 5.2 | That product is the cumulative development factor, or CDF: the factor from an age all the way to ultimate. One for each age. | CDF row: 1.7325, 1.1550, 1.0500, 1.0000 | `paid_cl.cdf` | yes: building the CDFs from the oldest age down |
| 5.3 | So ultimate = latest × CDF. AY2024: 160 × 1.7325 = 277.20, the same as the ladder. | formula | | yes: the rounding rule and why Python can differ in the last digit |
| **d2 Which CDF?** (decision) | | | | |
| d2.1 | AY2023's latest value, 210, sits at 24 months. | cell lights | — | — |
| d2.2 | Which CDF takes AY2023 to ultimate? | choice of 4 | `paid_cl.cdf` | — |
| d2.3 | 1.1550: the CDF at its own latest age, 24 months. 210 × 1.1550 = 242.55. | formula | | yes: the off-by-one trap |
| **s6 Reserve and how far each year has come** (film) | | | | |
| 6.1 | The reserve is what is still to pay: ultimate minus latest. 0, 10.15, 32.55 and 117.20, a total of 159.90. | magenta bars | `paid_cl.rows[].reserve`, `total_reserve` | yes: the subtraction per year |
| 6.2 | One over the CDF is the percentage developed. AY2024 is 1 ÷ 1.7325 = 57.7% paid; most of its reserve rests on one cell. | bars of % developed | `paid_cl.rows[].developed` | yes: why a young year's estimate is fragile |
| 6.3 | One puzzle to keep. AY2021's reserve is zero, yet its incurred is 172 against 168 paid: 4.00 of case reserves are still open. | AY2021 cells pulse | `data.incurred`, plant | — |
| **s7 The same ladder on incurred** (film) | | | | |
| 7.1 | Run the same steps on incurred claims. The factors are smaller, 1.3000, 1.0556 and 1.0118, because case reserves already hold part of the future. | incurred triangle, factors | `incurred_cl.factors` | yes: why incurred develops less |
| 7.2 | Incurred to ultimate gives 91.62 of IBNR on top of 56.00 of case reserves: 147.62 in all, against 159.90 from paid. | two totals | `incurred_cl` | yes: the two answers and the rounding note |
| **d3 Spot the error** (decision) | | | | |
| d3.1 | A colleague projected AY2023 from its latest value. One line of the working is wrong. | four lines | | — |
| d3.2 | Which line is wrong? | choice over lines | | — |
| d3.3 | Line 2 used the CDF at 12 months. AY2023 is at 24 months, so the CDF is 1.1550, and the ultimate 242.55. | correction | | — |
| **s8 Hand, code, package** (film) | | | | |
| 8.1 | In the notebook you write chain_ladder(triangle): column sums, factors, CDFs, ultimates. Twelve lines of pandas. | code card | — | yes: the code, explained line by line |
| 8.2 | Then the chainladder package checks you: Development() finds the same factors, Chainladder() the same 159.90. | package card, tick | — | yes: what each call does |

## Decisions
1. **d1** compute the 24→36 factor. Options: 1.1000 (right: column sums 363 ÷ 330); 1.0973
   (wrong: the simple average of the two link ratios); 1.0667 (wrong: AY2021 only); 1.1278
   (wrong: AY2022 only). Hints name the mistake. Not a guess: the sums were shown on 2.2.
2. **d2** choose the CDF for AY2023 at 24 months. 1.1550 (right); 1.7325 (wrong: that is from
   12 months, one age too young); 1.0500 (wrong: from 36 months); 1.1000 (wrong: one factor, not
   all the remaining ones). Not a guess: 5.2 showed the CDF row.
3. **d3** spot the error in a worked projection (line 2 uses 1.7325). Not a guess: d2 taught it.

## Quiz plan (15)
New (fresh triangles each sitting, `reserving_math.js`): q01 factor from a 4-year triangle
(numeric, table picture) · q02 CDF from three factors (numeric) · q03 ultimate from latest and
the right CDF (numeric) · q04 total reserve from ultimates and latest values (numeric) ·
q05 which value is the volume-weighted factor (choice) · q06 which CDF for a year at 24 months
(choice) · q07 spot the error in a projection (spotError) · q08 percentage developed (numeric) ·
q09 fill two lower-triangle cells (table) · q10 order the steps of the chain ladder (order).
Review: q11 ultimate = paid + case + IBNR (ep 1) · q12 incurred = paid + case (ep 1, choice) ·
q13 cumulative from incrementals (ep 2) · q14 a link ratio (ep 3) · q15 calendar-year effect or
origin-year effect (ep 3, choice).

## Cheat sheet
Lines: factor = Σ later ÷ Σ earlier · CDF = product of the remaining factors · ultimate =
latest × CDF · reserve = ultimate − latest · percentage developed = 1 ÷ CDF · volume-weighted =
weighted average of link ratios. Terms: chain ladder, age-to-age factor, volume-weighted
average, simple average, CDF, percentage developed.

## Checks before building
All figures exist in the bible (`paid_cl`, `incurred_cl`, `projected_paid`, `simple_average`,
`link_ratios`). Terms: only episodes 1–4. Plant 6.3 is not resolved here (episode 5).
