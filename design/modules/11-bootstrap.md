# Episode 11: Bootstrapping a thousand futures (The Thousand Futures)

Showpiece episode. Colour world: midnight purple `#24133F`, orchid accent `#E69CFF`; data tones as in every episode.

## Purpose
After this episode the learner can explain simulation, write the over-dispersed Poisson (ODP) model as a generalised linear model (GLM) with a log link, run the bootstrap by hand on the Tiny Triangle (mechanics only) and read a real bootstrap: mean, standard deviation and the 50th, 75th and 99.5th percentiles of the distribution of reserves. They can say why 99.5% matters for solvency, compare the result with Mack, and reproduce it in Python with a seeded generator and with the chainladder package.

## Outcomes
- Explain simulation with a seeded random generator, trials and a histogram (dice).
- Write expected incremental = exp(row effect + column effect); say the log link makes effects multiply; count 4 + 4 − 1 = 7 parameters.
- Show that the ODP fit reproduces the chain-ladder reserve 159.90 exactly.
- Compute a Pearson residual (actual − expected) ÷ √expected, and the dispersion parameter φ = Σ r² ÷ (cells − parameters).
- Walk through one simulation: resample the stretched residuals, rebuild a pseudo-triangle, refit, add process variance, total.
- Read mean, standard deviation and percentiles off a real simulated distribution; know why 99.5% is the solvency level and why the mean is not a safe figure.
- Avoid the three traps: too few simulations, the mean read as safe, cells below zero.
- Reproduce it with numpy and check it with `BootstrapODPSample`.

## Terms introduced
simulation · bootstrap · over-dispersed Poisson (ODP) · generalised linear model (GLM) · log link · Pearson residual · dispersion parameter · percentile · distribution of reserves.

## The Tiny Triangle is for mechanics only
10 cells against 7 parameters leave 3 degrees of freedom and the two corner residuals are always zero, so no bootstrap figure comes from it. The Tiny Triangle gives the ODP fit (reserve 159.90), the residuals, φ = 1.3152 and one hand-built pseudo-triangle. Every distribution figure comes from a real triangle: CAS Loss Reserving Database, private passenger auto, company 620, paid, as at the end of 1997, US$ thousands (`notebooks/data/ppauto_pos.csv`), 10,000 simulations with `random.Random(2026)`. Both parts live in `tools/bible/figures_ep11.py` and appear as `bibleFigures.ep11`.

## Scenes and pages

| Page | Caption | More info |
|---|---|---|
| **s1 One number is not enough** (film) | | |
| 1.1 | At The Fog, Mack gave the Tiny Triangle's reserve of 159.90 a standard error of 36.03: one number for the spread. The board wants the whole shape: how bad could it get? | yes: What a standard error does not tell you |
| 1.2 | Simulation starts with random numbers: a computer throws two dice and adds them, in a blink. Each throw is one trial. Here are the first ten totals. | yes: Random numbers and trials |
| 1.3 | Many trials: after 100 throws, then 1,000, a shape appears. Seven comes up most, 2 and 12 rarely. This bar chart of outcomes, a histogram, is the simulation's answer. | yes: Why the shape settles down |
| 1.4 | Read it: 81.2% of the throws gave 9 or less, but only 70.6% gave 8 or less. So 9 is the 75th percentile: 75% of trials fall at or below it. | yes: A percentile, worked on the dice |
| | *What moves / figures:* Mack band on the Tiny reserve (`tiny.mack`); the first ten dice totals (`ep11.dice.first`); dice histogram at 100 and 1,000 throws (`dice.stages`); 75th percentile shaded (`dice.p75`, `share_at_most_*`) | |
| **s2 The over-dispersed Poisson model** (film) | | |
| 2.1 | Back to the Tiny Triangle, incremental: what was paid in each period. The over-dispersed Poisson model, ODP, treats each cell as random around an expected value. | yes: Poisson, and over-dispersed Poisson |
| 2.2 | The expected values follow a generalised linear model, GLM: expected incremental = exp(row effect + column effect). The row is the accident year; the column, the development period. | yes: A GLM in words |
| 2.3 | Log link: effects add inside exp, so they multiply outside. AY2021 at 12 months: exp(5.1240 − 0.5496) = 96.97 = 168 × 0.5772. | yes: Why a log link means effects multiply |
| 2.4 | To fit it, divide each year's latest cell back by the chain-ladder factors: 168 ÷ 1.0500 = 160.00, ÷ 1.1000 = 145.45, ÷ 1.5000 = 96.97. The differences are the fitted cells. | yes: Fitted values by dividing back |
| 2.5 | The remarkable fact: the model's future cells are exactly the chain ladder's. They add up to 10.15 + 21.00 + 11.55 + 80.00 + 24.00 + 13.20 = 159.90, the chain-ladder reserve. | yes: Why the ODP reproduces the chain ladder |
| | *What moves / figures:* Equation builds term by term (variance = φ × expected; exp(row + column); exp(5.1240 − 0.5496) = 96.97 = 168 × 0.5772); fitted cells fill (`ep11.tiny.fitted`, `glm`); future cells fill and add to 159.90 (`tiny.future_total`) | |
| **s3 Residuals: what the model missed** (film) | | |
| 3.1 | Does the model fit? Compare actual with expected in each cell. AY2021 at 12 months: actual 100, expected 96.97, a miss of 3.03. | yes: Actual against expected |
| 3.2 | Divide the miss by the square root of the expected value: 3.03 ÷ √96.97 = 3.03 ÷ 9.8473 = 0.3077. That is a Pearson residual. | yes: Why divide by the square root |
| 3.3 | Do it for every cell and the residual triangle appears. Positive: paid more than expected. Negative: paid less. They should look like noise, with no pattern. | yes: Reading the residual triangle |
| 3.4 | Two corners are exactly 0.0000: AY2021 at 48 months and AY2024 at 12 months. Each is the only cell its own parameter has to match, so the fit hits it exactly. | yes: Why the corner residuals are always zero |
| 3.5 | Square every residual and add them: 3.9456. The Tiny Triangle has 10 cells and 7 parameters. How should that sum become one measure of spread? | yes: Adding the squared residuals |
| | *What moves / figures:* Actual incremental triangle, one cell lit; r = (actual − expected) ÷ √expected builds; residual triangle fades in (`tiny.residuals`); corners lit (`tiny.corners`); Σ r² (`tiny.sum_squares`) | |
| **d1 Your turn: the dispersion parameter** (decision) | | |
| 4.1 | The dispersion parameter φ is the sum of squared residuals divided by something. The fit used up some of the cells' freedom to estimate its parameters. | — |
| 4.2 | What do you divide the sum by to get φ? | — |
| 4.3 | 10 cells − 7 parameters = 3 degrees of freedom. φ = 3.9456 ÷ 3 = 1.3152: a little above 1, so slightly more spread than a pure Poisson. | yes: Why cells − parameters |
| | *What moves / figures:* Four divisors for φ | |
| **s4 One other possible past** (film) | | |
| 5.1 | Now resample. The eight residuals go in a hat, the two zero corners left out, each stretched by √(10 ÷ 3) = 1.8257 so their spread is not too small. | yes: The hat, and why the stretch |
| 5.2 | Draw one residual for every cell, with replacement: the same one can come up twice. AY2021's 12-month and 36-month cells both drew 0.3986. | yes: Resampling with replacement |
| 5.3 | Rebuild each cell: expected + drawn residual × √expected. AY2021 at 12 months: 96.97 + 0.3986 × 9.8473 = 100.90. | yes: Turning a residual back into a cell |
| 5.4 | That pseudo-triangle is one other possible past. Refit the chain ladder to it: factors 1.5755, 1.1129, 1.0499, and a reserve of 185.93, not 159.90. | yes: Refitting |
| 5.5 | The future is also random. Each future cell gets process variance: variance = φ × its mean. A cell with mean 80.00 has variance 1.3152 × 80.00 = 105.22. | yes: Process variance in each simulation |
| 5.6 | Total the random future cells: one simulated reserve. That is one simulation. The bootstrap repeats it thousands of times, and the pile of reserves is the distribution of reserves. | yes: The five steps |
| | *What moves / figures:* The hat of eight stretched residuals (`tiny_pseudo.pool`); drawn residuals (`draws`); pseudo-triangle (`incremental`); refit factors and reserve 185.93 (`factors`, `reserve`); process variance 1.3152 × 80.00; the five steps card | |
| **s5 The thousand futures** (film) | | |
| 6.1 | A real motor triangle: CAS database · private passenger auto · company 620 · paid · end-1997 · US$ thousands. Its chain-ladder reserve is 70,571. | yes: Where the data comes from |
| 6.2 | Fit the ODP, take its 53 usable residuals (stretched by 1.236) and dispersion φ = 89.8. Now play out futures: each pseudo-triangle ends in one simulated reserve. | yes: The same steps at full scale |
| 6.3 | Watch twelve of them. Each pseudo-triangle has its own residuals, a different reserve, and drops one block into the histogram. The futures pile up. | yes: What each flicker is |
| 6.4 | Now 10, 100, 1,000, 10,000 simulations. The ragged blocks settle into a smooth hill centred near 70,634: the distribution of reserves. | yes: Why more simulations smooth the picture |
| 6.5 | Read the middle: the mean is 70,634 and the standard deviation 4,329, so a typical simulated reserve is about 4,329 either side of the mean. | yes: Mean and standard deviation of the simulations |
| 6.6 | Your turn: move along the percentiles. The 50th is 70,616, the 75th 73,604, the 99.5th 81,757. A percentile is the value that share of simulations fall below. | yes: How a percentile is read |
| | *What moves / figures:* Real triangle table (`ep11.real.triangle`); twelve flickering residual grids drop blocks into the histogram (`real.flicker`); stages at 10, 100, 1,000, 10,000 (`real.stages`); mean and sd (`real.summary`); slider across percentiles 25 to 99.5 (`summary.percentiles`) | |
| **d2 The board asks for a 75% figure** (decision) | | |
| 7.1 | The board asks for a reserve figure that is enough in 75% of the futures. Here are the 10,000 simulated reserves, in US$ thousands. | — |
| 7.2 | The board asks for a 75% figure: which number? | — |
| 7.3 | 73,604: the 75th percentile. 7,500 of the 10,000 simulations fall at or below it. It sits 2,970 above the mean. | yes: Which number answers which question |
| | *What moves / figures:* Histogram, four numbers | |
| **s6 Reading the distribution** (film) | | |
| 8.1 | Holding the mean is not "safe". About half the simulated futures cost more than 70,634; the 50th percentile, 70,616, sits almost on it. | yes: Why the mean is not a safe figure |
| 8.2 | Solvency asks for more. At 99.5% the reserve is 81,757: 11,123 above the mean, 15.7% more. Only 1 future in 200 costs more. | yes: Why 99.5% matters for solvency |
| 8.3 | Compare Mack. Its standard error for this triangle is 4,152; the bootstrap's standard deviation is 4,329. Two methods, one story: a spread near 5.9% of the reserve. | yes: Mack against the bootstrap |
| | *What moves / figures:* Histogram with the 50th, mean, 99.5th marked; Mack 4,152 against bootstrap 4,329 (`real.mack_se`, `summary.sd`; Tiny Mack from `tiny.mack`) | |
| **s7 Three traps** (film) | | |
| 9.1 | Trap one: too few simulations. Five runs of 100, with different seeds, put the 99.5th percentile anywhere from 77,841 to 81,381. With 10,000 it is 81,757. | yes: Why 100 simulations is not enough |
| 9.2 | Trap two: a cell below zero. A refund can make a running total fall. The log link only makes positive values, so the model cannot match that cell. | yes: Negative cells and the ODP model |
| 9.3 | Three traps, then: too few simulations, the mean read as safe, and cells below zero. The bootstrap answers only as well as its simulations, its question and its data. | — |
| | *What moves / figures:* Five short runs against 10,000 (`real.small_runs`); a running total that falls (`ep11.negative`); three-traps card | |
| **d3 A colleague's 99.5% figure** (decision) | | |
| 10.1 | A colleague ran the bootstrap with only 100 simulations and reports its 99.5th percentile as the solvency figure. Five reruns with other seeds are shown. | — |
| 10.2 | What should happen to the colleague's figure? | — |
| 10.3 | Run thousands more. With 100 simulations the 99.5th percentile wandered over 3,540; with 1,000 it is 81,932 and with 10,000, 81,757. | yes: How many simulations? |
| | *What moves / figures:* Five short runs, four options | |
| **s8 The bootstrap in Python** (film) | | |
| 11.1 | In Python, simulation starts with numpy.random.default_rng and a seed. Two dice, a thousand throws, no loop: one line. bincount counts, percentile reads the 75th. | yes: A seeded generator, vectorised |
| 11.2 | The bootstrap is vectorised too: rng.choice draws every residual for all 10,000 pseudo-triangles at once, cumsum makes running totals and column sums refit them all together. | yes: Resample, rebuild, refit in array form |
| 11.3 | Project each pseudo-triangle's future with its own factors, add process variance with rng.gamma, total each triangle, and read the mean, standard deviation and percentiles of the 10,000 reserves. | yes: Process variance and the readout |
| 11.4 | Finally the chainladder package checks you: BootstrapODPSample resamples, Chainladder refits. Its 1,000 simulations give a mean near 70,972 and Mack 4,155. | yes: Package against hand |
| | *What moves / figures:* Four code cards (numpy.random.default_rng, vectorised dice, vectorised bootstrap, chainladder `BootstrapODPSample`) and a table of our run beside the package (`real.chainladder_check`) | |


## Decisions
1. **d1** the divisor for φ. Options: ÷ 3 degrees of freedom = 1.3152 (right); ÷ 10 cells = 0.3946 (hint: ignores that 7 parameters were fitted); ÷ 9 = 0.4384 (hint: cells − 1 is the rule for an average of one estimated number); ÷ 7 parameters = 0.5637 (hint: what matters is what is left after fitting, cells − parameters). Not a guess: 10 cells and 7 parameters were shown on 3.4 and 3.5.
2. **d2** "The board asks for a 75% figure: which number?" Options: 73,604 (right: the 75th percentile); 70,634 (hint: the mean, enough in about half the futures); 81,757 (hint: the 99.5th percentile, the solvency level); 74,963 (hint: mean plus one standard deviation, a distance and not a level of confidence). Not a guess: 6.6 read the percentiles.
3. **d3** a colleague's 99.5% figure from 100 simulations. Options: run thousands more, then test a new seed (right); quote it (hint: five runs were 3,540 apart, the largest of 100 decided by chance); quote the mean instead (hint: steadier but the wrong question); add a 5% margin (hint: a margin on noise is still noise). Not a guess: 9.1 showed the five runs.

## Quiz plan (15)
New (fresh numbers each sitting): q01 a Pearson residual (numeric, bars picture) · q02 dispersion from Σ r², cells and parameters (numeric) · q03 what the log link does to the effects (choice) · q04 expected value from row and column effects (numeric) · q05 rebuild a pseudo-triangle cell (numeric) · q06 a percentile of twenty simulated reserves (numeric, table picture) · q07 how many simulations lie above a percentile (numeric) · q08 the steps of a bootstrap in order (order) · q09 which statements about the distribution are true (multiSelect) · q10 spot the error in a worked bootstrap (spotError).
Review: q11 IBNR from ultimate, paid and case reserves (ep 1) · q12 a link ratio (ep 3) · q13 percentage developed (ep 4) · q14 a Bornhuetter-Ferguson reserve (ep 6) · q15 the coefficient of variation (ep 10).

## Cheat sheet
Lines: expected = exp(row effect + column effect) · Pearson residual · dispersion φ = Σ r² ÷ (cells − parameters) · one simulation = resample, rebuild, refit, add process variance · percentile and 99.5% = 199 in 200 · the mean is a middle, not a safe figure. Terms: bootstrap, over-dispersed Poisson (ODP), GLM and log link, Pearson residual, dispersion parameter, percentile.

## Checks before building
Figures: `bibleFigures.ep11` (dice, tiny, tiny_pseudo, real, negative) and `bibleFigures.tiny.mack`. The cross-check (`chainladder` 0.10.1, `BootstrapODPSample(n_sims=1000, random_state=42)`: mean 70,972, sd 4,318, percentiles 70,861 / 73,853 / 81,983, Mack 4,155) is stored as constants in the figures file and used for display only; nothing computes from it. Terms: only episodes 1 to 11 (`python3 tools/checks/term_order.py`).
