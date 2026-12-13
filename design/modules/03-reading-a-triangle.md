# Episode 3: Reading a triangle (The Grid)

Station 3 on the claim's road. Built on the episode 4 pattern.

## Purpose
After this episode the learner looks at a triangle before calculating anything. They can read
it by row (accident year), column (age) and diagonal (calendar year), compute link ratios by
hand and in pandas, judge whether a column is stable, read a heatmap and development curves,
use paid-to-incurred ratios as a picture of settlement, and say whether a pattern is a
calendar-year effect, an origin-year effect or one unusual cell.

## Outcomes
- Name a cell's row, column and calendar-year diagonal (calendar year = AY + age in years − 1).
- Compute a link ratio, later ÷ earlier in the same row, to 4 decimals, and say what it means
  as growth in percent.
- Judge whether a column of link ratios is stable, and why that matters.
- Read a heatmap shaded within columns; tell a diagonal (calendar-year effect) from a row
  (origin-year effect) from one cell (do not over-react).
- Read development curves and paid-to-incurred ratios.
- Write `link_ratios(triangle)` with vectorised division; draw a line chart and a heatmap.

## Colour world
Graph-paper indigo `#1F1D4F`, accent `#9DB4FF` (`--tone-accent`: columns, heatmap shading,
code comments). Data tones as always: paid teal (cells, curves, rows), factor gold (link
ratios), premium sand (diagonals, the planted calendar-year outline), incurred pink (the
paid-to-incurred track).

## Terms introduced
- **link ratio**: one accident year's cumulative value at an age ÷ its value at the age before.
- **age-to-age ratio**: another name for a link ratio.
- **development curve**: one accident year's cumulative values plotted against age.
- **calendar-year effect**: a change in one calendar year that moves a whole diagonal.
- **heatmap**: a grid of numbers shaded by size so patterns show at a glance.
- **paid-to-incurred ratio**: paid ÷ incurred, a picture of how far settlement has gone.

The episode also says "origin-year effect" in plain words (origin period is an episode 2 term).

## Figures
Tiny Triangle: `tiny.data.paid`, `tiny.data.incurred`, `tiny.incremental_paid`,
`tiny.link_ratios`, `tiny.paid_to_incurred`. Plug-in `tools/bible/figures_ep03.py` →
`ep03`: an illustration triangle (AY2019–2024, ages 12–72, labelled "Illustration") in four
versions built from the same payments: `normal`, `diagonal` (calendar year 2023: every older
year pays an extra 8% of its paid so far, a backlog cleared by a new claims system), `row`
(AY2021's payments after the first year × 1.35, a different mix), `cell` (AY2020's payment at
36 months × 1.8). Each has `paid`, `ratios` (4 dp), `excess` (ratio − column's lowest, the
shading), `lowest`; `diagonal.cells`, `.normal_cells`, `.after_cells`; also `tiny_ratios`,
`tiny_excess`. Tests: `tests/unit/tools/bible/test_figures_ep03.py`.

Heatmap rule: a cell's shade is its ratio minus the lowest ratio in its column; full at 0.04
(4 points of extra growth). Shading within columns, because across columns it would only show
that early ratios are bigger.

## Scenes and pages (36 pages; More info on 23)

| Page | Caption (as rendered) | What moves | Figures | More info |
|---|---|---|---|---|
| **s1 Rows, columns, diagonals** (film, showpiece part 1) | | | | |
| 1.1 | Before any method, look. The Tiny Triangle's paid claims, in AED thousands: accident years down the side, ages in months across the top. | triangle fades in | `data.paid` | — |
| 1.2 | A row is one accident year followed through time. AY2022 had paid 125, 180 and 203 by 12, 24 and 36 months. | AY2022 row lights (paid) | `data.paid` | yes: cumulative vs the steps 125, 55, 23 |
| 1.3 | A column is one age across the years: every year's paid at 24 months, 150, 180 and 210. Down a column you compare like with like. | 24-month column lights (accent) | | yes: why columns compare like with like |
| 1.4 | A diagonal is one calendar year. The latest one, 168, 203, 210 and 160, is where every year stood on 31 December 2024. | 2024 diagonal lights (sand) | `incremental_paid` | yes: calendar year = AY + age/12 − 1, worked; what was paid in 2024 |
| 1.5 | Every cell sits on one row, one column and one diagonal. 203 is AY2022, at 36 months, paid by the end of calendar year 2024. | row, column, diagonal cross at 203; three labels | | — |
| 1.6 | So a change in one calendar year, such as dearer repairs or a new claims system, touches a whole diagonal. Something peculiar to one accident year runs along its row. | diagonals sweep 2022→2024, then a row; two labels | | yes: three directions, three kinds of cause |
| **s2 Link ratios** (film) | | | | |
| 2.1 | Divide a cell by the one before it in the same row: that is a link ratio. AY2021 from 24 to 36 months: 160 ÷ 150 = 1.0667. | two cells light; equation builds | `link_ratios.2021_24` | — |
| 2.2 | 1.0667 means AY2021's paid grew by 6.7% between 24 and 36 months. Another name for a link ratio is an age-to-age ratio. | holds | | yes: ratio not difference; 4 dp rounding |
| 2.3 | Each pair of neighbours in a row gives one ratio: six from the Tiny Triangle's ten cells. They make a smaller triangle of their own, with one cell left for you. | ratio grid fades in, AY2022 24–36 shows "?" | `link_ratios` | yes: every division written out |
| **d1 Your turn: AY2022, 24 to 36 months** (decision) | | | | |
| 3.1 | Your turn. AY2022 has 180 at 24 months and 203 at 36 months. | two cells light | | — |
| 3.2 | What is AY2022's link ratio from 24 to 36 months? | choice of 4 | | — |
| 3.3 | 203 ÷ 180 = 1.1278: later over earlier, in the same row, neighbouring ages. | "?" fills with 1.1278; equation | `link_ratios.2022_24` | yes: why each wrong option is wrong |
| **s3 What a stable column means** (film) | | | | |
| 4.1 | Read the ratios down a column. From 12 to 24 months: 1.5000, 1.4400 and 1.5556. Close together: the three years grew in much the same way. | 12–24 column lights | `link_ratios` | yes: how close is close (gap, drift) |
| 4.2 | A stable column is good news: a younger year will probably grow the same way. A scattered column warns that no single number describes every year. | holds | | yes: why stability matters; turning a column into one number is for later |
| 4.3 | From 24 to 36 months AY2022's 1.1278 is well above AY2021's 1.0667: growth of 12.8% against 6.7%. Keep this pair in mind. | two cells outlined; "+6.7%", "+12.8%" | plant | yes: the gap, not resolved |
| 4.4 | Ratios fall with age: 1.5000 in the first step for AY2021, 1.0500 by the last. Most paying happens early; later steps add little. | AY2021 row lights | | yes: ratios fall towards 1 |
| **s4 Heatmaps** (film) | | | | |
| 5.1 | Shade each ratio by how much faster its row grew than the slowest in its column: a heatmap. AY2022's 1.4400 stays dark; its 1.1278 glows. | shading fades in; legend | `ep03.tiny_excess` | yes: the subtraction, the 0.04 scale, why within columns |
| 5.2 | Real books are bigger. This illustration has six accident years and ages to 72 months. Shaded the same way, it shows only a faint shimmer: ordinary noise. | Tiny grid out, illustration (normal) in | `ep03.normal` | yes: what the illustration is; largest shade 0.0105 |
| 5.3 | Now the same book with one thing changed. Several cells glow. Before naming a cause, ask which line through the grid joins them. | illustration (diagonal) in | `ep03.diagonal` | — |
| **d2 A pattern in the grid** (decision, showpiece part 2: the planted diagonal) | | | | |
| 6.1 | Four cells glow: AY2019 at 48–60, AY2020 at 36–48, AY2021 at 24–36 and AY2022 at 12–24 months. Each is bright within its own column. | heatmap holds | `ep03.diagonal.cells` | — |
| 6.2 | What is this pattern most likely to be? | choice of 4 | | — |
| 6.3 | Every glowing ratio ends in calendar year 2023: a calendar-year effect. Something in 2023 pushed up payments for every older accident year at once. | the four cells outlined in sand | | yes: the backlog story; each ratio before → after |
| **s5 Calendar-year effects** (film) | | | | |
| 7.1 | A ratio belongs to the calendar year of its later cell. AY2021's 24–36 ratio compares the end of 2022 with the end of 2023: it measures payments made during 2023. | AY2021 24–36 outlined white | `ep03.diagonal.after_cells` | yes: the next diagonal runs slightly low |
| 7.2 | The trap: read down one column, a bright cell looks like claims now developing differently at that age. Check the diagonal before you blame the ages. | 24–36 column lights | | yes: calendar-year effect vs a trend in ages |
| **d3 Another pattern** (decision) | | | | |
| 8.1 | Another version of the book. Now the glowing cells are AY2021's 12–24 ratio 1.6379, 24–36 ratio 1.1053 and 36–48 ratio 1.0524. | heatmap (row version) | `ep03.row` | — |
| 8.2 | What is this pattern most likely to be? | choice of 4 | | — |
| 8.3 | One row, every step: something about AY2021 itself, such as one very big claim or a different mix of claims. That is an origin-year effect. | AY2021's cells outlined teal | | yes: the mix story; ratios against normal |
| **d4 One bright cell** (decision) | | | | |
| 9.1 | One more version. A single cell glows: AY2020 from 24 to 36 months, 1.1411. Its row and its diagonal are otherwise calm. | heatmap (cell version) | `ep03.cell` | — |
| 9.2 | What is this pattern most likely to be? | choice of 4 | | — |
| 9.3 | Most likely normal development with one unusual payment. Note it, ask what it was, but do not rebuild your view of the triangle on a single cell. | the cell outlined white | | yes: do not over-react |
| **s6 Development curves** (film) | | | | |
| 10.1 | Plot each row against age and you get its development curve. Paid climbs steeply in the first steps, then flattens as claims settle. | four curves draw one by one, labelled | `data.paid` | yes: shape vs height |
| 10.2 | Slopes are link ratios in pictures. From 24 to 36 months AY2022 climbs from 180 to 203, AY2021 only from 150 to 160: 1.1278 against 1.0667. | the two 24–36 segments glow | plant | yes: what curves cannot show (diagonals) |
| **s7 Paid against incurred** (film) | | | | |
| 11.1 | Divide latest paid by latest incurred: the paid-to-incurred ratio. AY2021: 168 ÷ 172 = 0.9767. Almost everything known about it is paid. | bars: incurred track, paid fill, divisions | `paid_to_incurred` | — |
| 11.2 | The younger the year, the lower the ratio: AY2024 has paid 84.2% of what it knows about. The bars are a picture of how far settlement has gone. | percentages appear | | yes: the gap is case reserves; diagonal changes mean "ask" |
| **s8 The grid in Python** (film) | | | | |
| 12.1 | In the notebook you write your first function, link_ratios(triangle). One division handles every cell at once, and blank cells stay blank. | code card | | yes: line by line; why `to_numpy()` (label alignment) |
| 12.2 | Two pictures in a few lines: paid.T.plot() draws the development curves, and imshow draws the heatmap, shaded by each ratio minus its column's lowest. | second code card | | yes: `paid.T`, `ratios.min()`, `imshow` |

## Decisions
1. **d1** AY2022's 24→36 link ratio. 1.1278 (right). 0.8867: "That is earlier ÷ later, 180 ÷ 203.
   A link ratio puts the later cell on top." 1.0667: "That is AY2021's ratio for the same step.
   Use AY2022's own row." 1.6240: "That divides by the 12-month cell, 125. A link ratio uses
   neighbouring cells." Not a guess: 2.1 showed the method on AY2021.
2. **d2** the planted diagonal. Calendar-year effect (right). Origin-year: "lights one row from
   end to end; these four cells sit in four different rows." Normal development: "leaves each
   column calm; these cells stand out within their columns." A trend in ages (trap): "down one
   column a bright cell can look like a change with age, but these cells sit at four different
   ages. What do they share?" Not a guess: 1.4–1.6 taught the three directions.
3. **d3** a row out of line. Origin-year effect (right). Calendar-year: "lights a diagonal; these
   run across three calendar years, all in AY2021." Normal: "would match the other years;
   AY2021 grows faster at every age." Trend in ages: "every other year is calm at these ages."
4. **d4** one cell. Normal development (right: one unusual payment). Calendar-year: "one cell is
   not a diagonal: the other ratios ending in 2022 are calm." Origin-year: "the rest of AY2020's
   row is calm." Trend in ages: "the other years are calm at 24 to 36 months." Trap: over-reacting.

## Quiz plan (15)
New (`fromEpisode: 3`): q01 a link ratio from a fresh triangle (numeric, **table picture**) ·
q02 the calendar year of a cell (numeric) · q03 name the pattern in an illustration ratio
triangle with a planted diagonal, row or cell (choice, **table picture**) · q04 a
paid-to-incurred ratio (numeric, **bars picture**) · q05 which cells lie on a diagonal
(multiSelect) · q06 order years from least to most settled by paid-to-incurred (order) ·
q07 spot the error in a row of link ratios (upside down or skipping a step; spotError) ·
q08 fill a row's two link ratios (table) · q09 what a stable column means (choice, **bars
picture**) · q10 growth in percent from a link ratio (numeric).
Review: q11 ultimate = paid + case + IBNR (ep 1) · q12 incurred means (ep 1, choice) · q13
cumulative from incrementals (ep 2) · q14 incremental from cumulatives (ep 2) · q15 which
accident year a payment belongs to (ep 2, choice).

## Cheat sheet
Lines: row = accident year · column = age · diagonal = calendar year · link ratio = later ÷
earlier, same row · a stable column means years develop alike · diagonal out of line →
calendar-year effect · row out of line → origin-year effect, one cell → ask · paid-to-incurred
= paid ÷ incurred. Terms: link ratio, age-to-age ratio, development curve, calendar-year
effect, heatmap, paid-to-incurred ratio.

## Checks before building
All Tiny figures exist in the bible; the illustration comes from the plug-in and is labelled
"Illustration" on every page that shows it. Plant 4.3 (1.1278 vs 1.0667) is shown, never
resolved. No averaging of a column is done or named. Terms: episodes 1–3 only.

## Hands on to later episodes
The plant pays off in episode 4 (weighted against simple averages) and episode 10 (σ²).
Turning a column into one factor is episode 4; judging an odd ratio formally (outliers,
selected factors) is episode 5; adjusting for a calendar-year effect such as inflation is
episode 9; changes in case estimates seen in paid-to-incurred are episode 8.
