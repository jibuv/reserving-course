# Episode 2: From claims data to triangles (The Claims Desk)

Built on the episode 4 pattern. Every figure on screen comes from `bibleFigures.tiny` or the
plug-in `bibleFigures.ep02` (`tools/bible/figures_ep02.py`): a 30-row teaching ledger whose
rows, placed by accident year and development age and added up, give exactly the Tiny
Triangle's paid triangle (and, with the case-reserve changes, its incurred triangle).

## Purpose
After this episode the learner can turn raw claims transactions into a triangle, by hand and in
pandas: give each row an origin period and a development age from its dates, leave out what
lies after the valuation date, add the rows up into an incremental triangle, and convert
between incremental and cumulative. They can say which origin basis answers which question,
and read the triangle's shape: rows, columns, diagonals and calendar years.

## Outcomes
- Place a payment in the right cell from its accident date and payment date.
- Compute a development age: 12 × (payment year − accident year + 1), counted from 1 January
  of the accident year, not from the accident date.
- Leave out transactions dated after the valuation date.
- Convert incremental ↔ cumulative (running sums; differences within a row).
- Choose an origin basis (accident, underwriting, report year) for a question.
- Give the calendar year of a cell (accident year + age ÷ 12 − 1) and total a diagonal.

## Colour world
Ledger green `#0F3D33`, accent `#7FE0B5` (mint: the cell being placed, ages, the latest
diagonal). Data tones as everywhere: paid teal, case orange, incurred pink, premium sand (the
policy / underwriting date), wrong red (the valuation-date line and the left-out card).

## Terms introduced
- **origin period**: the year a claim belongs to (its row).
- **accident year**: all claims whose accident happened in that year.
- **underwriting year**: all claims on policies written in that year.
- **report year**: all claims reported to the insurer in that year.
- **development period**: one 12-month block after the start of the origin period.
- **development age**: months from the start of the origin period to the end of the block.
- **incremental**: paid (or incurred) within one development period.
- **cumulative**: the running total up to an age.
- **diagonal**: cells that share one calendar year; the latest diagonal is the valuation date.
- **calendar year**: the year money moved: accident year + age ÷ 12 − 1.

## Scenes and pages (40 pages; 21 with More info)

| Page | Caption (as built; figures come from the bible) | What moves | Figures | More info |
|---|---|---|---|---|
| **s1 The claims desk's ledger** (film) | | | | |
| 1.1 | The claims desk keeps a ledger: one row each time money is paid or a case estimate changes. Here are its first eight rows, in date order. | ledger rows fade in one by one | `ep02.transactions[0..7]` | yes: each column |
| 1.2 | One claim, many rows. Claim C01 appears as T01 and T04: a payment each time, and its case estimate moves as the claim goes on. | C01's rows light | — | — |
| 1.3 | Each row carries three dates: the accident, the report and the payment. The 30 rows of the ledger hold every payment in the Tiny Triangle, valued at 31 December 2024. | the three date columns light | `n_rows`, `total_paid` | yes: a teaching ledger (bundled rows, 17 claim files, 741.00) |
| **s2 Which year does a claim belong to?** (film) | | | | |
| 2.1 | A triangle groups claims into origin periods: the year each claim belongs to. Claim C05 could belong to 2021 or 2022, depending on which date you ask. | C05's timeline: policy, accident, report, three payments | `uy_example` | — |
| 2.2 | Accident year asks: what will the accidents of one year cost? C05 crashed on 14 Feb 2022, so it is accident year 2022. The Tiny Triangle uses accident years. | tag "Accident year 2022" | | yes: why reserving uses accident years |
| 2.3 | Underwriting year asks: how did the policies sold in one year turn out? C05's policy was written on 1 Oct 2021: underwriting year 2021. | tag "Underwriting year 2021" | `uy_example.paid` | yes: one policy, two accident years; same payments, two rows |
| 2.4 | Report year asks: what reached the desk in one year? C09 crashed on 22 Dec 2022 but was reported on 9 Jan 2023: accident year 2022, report year 2023. | C09 strip across the year boundary | `late_report` | yes: report years see no pure IBNR; one basis per triangle |
| **s3 Development age** (film) | | | | |
| 3.1 | Development age counts months from 1 January of the accident year. A payment in the accident year itself sits at 12 months; one in the next calendar year, at 24. | four 12-month blocks under calendar years | — | yes: the rule, precisely (30 Dec and 2 Jan accidents) |
| 3.2 | Each block is a development period; the age names its end. C05's three payments land in three blocks: ages 12, 24 and 36. | coins drop into blocks; age = 12 × (2024 − 2022 + 1) = 36 builds | `uy_example.rows` | — |
| 3.3 | The valuation date, 31 Dec 2024, closes the books. Anything paid after it has not happened as far as this valuation knows, so it stays out. | red valuation line; the 2025 block dashed | `valuation_date` | yes: what the valuation date fixes |
| **d1 Which cell does this payment go in?** (decision, choice on the grid) | | | | |
| d1.1 | A card arrives: claim C08 paid 15.00 on 18 Mar 2024. Its accident was on 14 Sep 2022; it was reported on 5 Jan 2023. | card with policy, accident, report, payment | `cell_example` | — |
| d1.2 | Which cell does this payment go in? Pick on the grid: the row is an accident year, the column an age. | five tabs sit on grid cells | | — |
| d1.3 | Row 2022, the accident year. Column 36: 18 Mar 2024 is in the third calendar year counted from 1 January 2022. | cell fills 15; age equation | | yes: each wrong cell |
| **s4 The triangle assembles itself** (film, showpiece) | | | | |
| 4.1 | Watch the ledger drop into the grid in date order. Each card goes to its accident year's row and its age's column, and the cell adds it up. First, 2021 and 2022. | cards T01–T10 fly to cells; cells count up; "Calendar year", "Rows placed" | `transactions`, `cells` | — |
| 4.2 | Calendar year 2023. Look where the cards land: one calendar year's payments fall on one slanting line of cells, a step lower in each younger row. | cards T11–T19 | | — |
| 4.3 | Calendar year 2024 fills the longest slanting line, from AY2021 at 48 months to AY2024 at 12. That is 29 rows placed. | cards T20–T29 | `n_included` | — |
| 4.4 | The last card is dated 15 Jan 2025, after the valuation date. It is not part of this valuation, so it stays out of the grid. | T30 drops aside, dims; "Left out" | `trap` | — |
| 4.5 | Ten cells, each the sum of its cards. This is the incremental paid triangle: what was paid in each development period, not the running total. | observed cells glow | `incremental_paid` | yes: every cell's sum (e.g. 40 + 33 + 28 + 24 = 125) and the total 741.00 |
| **d2 Sort three cards** (decision, drag) | | | | |
| d2.1 | Three rows from the ledger, as cards. Each shows the policy date, the accident, the report and the payment. | cards A (T12), B (T13), C (T30) | | — |
| d2.2 | Drag each letter to its card's cell, or to the tray if this valuation must leave it out. | drag A, B, C onto 10 cell slots + "Leave out" tray | | — |
| d2.3 | A goes to 2022 at 24 months, B to 2023 at 12, and C stays out. Row from the accident date, column from the payment date. | — | | yes: the three cards worked |
| **s5 Incremental and cumulative** (film) | | | | |
| 5.1 | Cumulative is the running total. AY2022 paid 125, then 55, then 23: by 24 months 125 + 55 = 180, by 36 months 180 + 23 = 203. | AY2022 lights; running-sum equation; right grid fills AY2022 | `incremental_paid`, `cumulative_paid` | yes: running sums step by step |
| 5.2 | Going back is subtraction: each incremental is a cumulative minus the one before it. 180 − 125 = 55, and 203 − 180 = 23. | difference equation (below the first) | | — |
| 5.3 | Do it for every row and the right-hand grid is the Tiny Triangle's paid claims, rebuilt from the ledger. Same information, two views. | other rows fill | `data.paid` | yes: when to use which; latest values add to 741.00 |
| **d3 Back from cumulative** (decision) | | | | |
| d3.1 | This is cumulative paid. AY2021's row reads 100, 150, 160 and 168: running totals at 12, 24, 36 and 48 months. | AY2021 row lights | | — |
| d3.2 | How much did AY2021 pay in its fourth year, between 36 and 48 months? | choice of 4 | | — |
| d3.3 | 168 − 160 = 8. An incremental value is a cumulative value minus the one just before it in the same row. | equation | | yes: why the others are wrong |
| **s6 Paid, incurred and counts** (film) | | | | |
| 6.1 | The same rows give incurred claims: add each row's paid and its case change. AY2021's first year: 100 paid + 30 of case estimates = 130. | incremental incurred grid; 100 + 30 = 130 | `incremental_incurred` | yes: incurred from the ledger |
| 6.2 | Running totals give the Tiny Triangle's incurred claims. On each year's latest value, incurred minus paid is the case reserve still open: AY2024, 190 − 160 = 30. | cumulative incurred grid; 190 − 160 = 30 | `cumulative_incurred`, `case_open` | — |
| 6.3 | Counts are built the same way, but each claim counts once, in the cell of its report date. AY2021 had 20 claims reported in its first year, 24 by 24 months. | reported-count triangle | `data.counts` | yes: counts come from the claims register; never fall |
| 6.4 | Closed counts use the date each claim was settled instead. Reported minus closed is the number of claims still open, each one carrying a case estimate. | tag "reported − closed = open claims" | | — |
| **s7 Why a triangle?** (film) | | | | |
| 7.1 | Why a triangle? By the valuation date AY2021 has been watched for four years and AY2024 for one. Each younger year has one age fewer. | observed cells light; "4 ages seen" … "1 age seen" | | yes: the valuation date cuts every row |
| 7.2 | Cells on one slanting line form a diagonal, and share a calendar year: accident year + age ÷ 12 − 1. AY2021 at 36, AY2022 at 24, AY2023 at 12: all 2023. | 2023 diagonal; 2021 + 36 ÷ 12 − 1 = 2023 | | — |
| 7.3 | The longest diagonal, calendar year 2024, is the latest diagonal: every year's value at the valuation date. Next year's payments will add a new diagonal. | 2024 diagonal | | yes: incremental diagonal = paid in 2024 (8 + 23 + 75 + 160 = 266), ledger check |
| **d4 Choose the origin basis** (decision) | | | | |
| d4.1 | A question from the pricing team. Each origin period answers a different question, so the grouping has to match the question. | question panel (rates raised 1 Jan 2023) | | — |
| d4.2 | Which origin period should their triangle use? | 2 × 2 choice | | — |
| d4.3 | Underwriting year keeps every claim with the year its policy was sold, so the new rates are judged on their own. The reserving review still uses accident years. | — | | yes: one basis per question |
| **s8 The same in Python** (film) | | | | |
| 8.1 | In the notebook the ledger is a CSV file. read_csv with parse_dates makes the date columns real dates; one filter drops rows after the valuation date. | code card: read_csv, filter, `.dt.year`, age | | yes: the lines explained |
| 8.2 | pivot_table adds the paid amounts by accident year and age: the incremental triangle. cumsum along each row gives cumulative; diff goes back again. | code card: pivot_table, cumsum, diff | | yes |
| 8.3 | groupby then unstack builds the same grid another way, and assert checks it against the Tiny Triangle. Hand first, then code that must agree. | code card: groupby, unstack, assert | `cumulative_paid.2022` | yes |

The pandas on the cards was run on the ledger (pandas 3.0): `inc` equals the incremental
triangle, `back.equals(inc)` and `inc2.equals(inc)` are True.

## Decisions
1. **d1 Which cell?** (choice tabs on the grid cells). Right: 2022 · 36. Wrong, each with its
   hint: 2021 · 48 (the policy's underwriting year), 2023 · 24 (the report year), 2022 · 24
   (age counted 18 months from the accident date instead of 26 from 1 January 2022), 2024 · 12
   (the payment year used as the row). Not a guess: s2 and s3 taught every rule.
2. **d2 Sort three cards** (drag): A (accident 22 Dec 2022, reported 2023, paid Feb 2023) →
   2022 · 24; B (policy 2022, accident Jan 2023, paid Mar 2023) → 2023 · 12; C (paid
   15 Jan 2025) → the "Leave out" tray. A wrong drop names the card's rule.
3. **d3 Back from cumulative**: 8 (right); 168 (the running total itself); 18 (skipped a
   column, 168 − 150); 578 (added the running totals). Taught on s5.
4. **d4 Origin basis** for a pricing question: underwriting year (right); accident year (mixes
   old- and new-rate policies); report year (mixes accidents and policies); calendar year (not
   an origin period; payments on all years). Taught on s2.

## Quiz plan (15)
New (`fromEpisode: 2`, fresh dates and amounts each sitting): q01 development age from two
dates (numeric) · q02 which cell, with underwriting-year, report-year, accident-date and
payment-year traps (choice) · q03 cumulative from four incrementals (table) · q04 an
incremental from a cumulative triangle (numeric, **table picture**) · q05 origin basis for a
question (choice) · q06 which payments belong in a triangle valued 31 Dec 2024, boundary day
included (multiSelect) · q07 calendar year of a cell (numeric) · q08 spot the error in placing
a payment: age from the accident date, row from the policy year, or a 2025 payment included
(spotError) · q09 a diagonal's total in an incremental triangle (numeric, **table picture**) ·
q10 ledger-to-triangle steps in order (order).
Review (episode 1): q11 ultimate = paid + case + IBNR · q12 incurred = paid + case (IBNR left
out) · q13 paid, case reserve or IBNR (choice) · q14 short-tail or long-tail (choice) ·
q15 reporting delay in days.

## Cheat sheet
Lines: one row per transaction → add up by origin period and age · row = accident year (the
accident date) · age = 12 × (payment year − accident year + 1) · cumulative = running sum of
incrementals (AY2022: 125, 55, 23 → 125, 180, 203) · incremental = cumulative − the one before
· calendar year = accident year + age ÷ 12 − 1 (one diagonal; leave out anything after the
valuation date). Terms: origin period, accident year, underwriting year, development age,
incremental, diagonal.

## Glossary
As "Terms introduced" above.

## Figures added (plug-in `figures_ep02.py`)
`transactions` (30 rows with ay, uy, ry, cy, age, included) · `incremental_paid`,
`cumulative_paid`, `incremental_incurred`, `cumulative_incurred` (rebuilt from the rows) ·
`case_open` · `cells` (row ids per cell) · `total_paid` · `cell_example` (T22) ·
`uy_example` (C05) · `late_report` (C09) · `trap` (T30) · `valuation_date`, `n_rows`,
`n_included`, `n_claims`. Tests (`tests/unit/tools/bible/test_figures_ep02.py`) aggregate the
raw rows independently and assert equality with `tiny_data.PAID`, `tiny_data.INCURRED` and
`bibleFigures.tiny.incremental_paid`; case reserves never go negative on any claim.

## Checks before building
All figures from the bible or the plug-in. Terms: episodes 1–2 only (`term_order.py` clean).
Nothing spoils a later reveal: AY2021's open case reserve is not mentioned (the s6 example uses
AY2024). Decisions rest only on rules shown before them.

## Hands on to later episodes
The grid's rows, columns and diagonals become ratios and patterns on The Grid (episode 3); the
ledger's teaching simplification (bundled rows, counts from the register) is worth a line in
the episode 9 notebook on counts.
