# Episode 10: How sure are we? The Mack model (The Fog)

## Purpose
After this episode the learner can say how uncertain a chain-ladder reserve is: compute a
variance, standard deviation, standard error and coefficient of variation from scratch; state
Mack's three assumptions and test them with residual plots; split a year's error into process
and parameter parts; read the Mack standard error per year and in total; build a range; and
write Mack from scratch in Python before checking it with `chainladder.MackChainladder`.

## Outcomes
- Compute a variance (divide by n) and a standard deviation (divide by n - 1) on five numbers.
- Say what a standard error and a coefficient of variation measure, and why they rank years differently.
- State Mack's three assumptions; read residual plots; know a failed check stops the report.
- Estimate sigma^2 for a step; apply Mack's rule for the last step (smallest of three).
- Read mse(R_i) term by term: sum over the year's future steps; column sums over years with age k + 1.
- Know that the total adds a covariance term (concept only); build a range and know its limits.
- Spot the traps: a standard error read as a maximum; a failed assumption check ignored; standard errors added.

## Colour world
Slate fog `#2A3540`, pale-blue accent `#B8D0E0` (the fog). Data tones as in every episode:
paid teal, factors gold (parameter layer), ultimates sky, reserve magenta. Process layer: fog blue; parameter layer: gold.

## Terms introduced
variance - standard deviation - standard error - coefficient of variation - Mack model -
process error - parameter error - mean squared error - residual.

## Rounding note
Mack runs at full precision (documented exception, `tools/bible/mack.py`). Hand arithmetic from
the rounded inputs shown on screen does not reproduce 36.03 exactly; the pages say so and label
rounded inputs as rounded. The friendly exact form of sigma^2 (12 to 24): (180 - 1.5 x 125)^2 / 125 = 0.45,
(210 - 1.5 x 135)^2 / 135 = 0.4167, sum 0.8667 / 2 = 0.4333.

## Scenes and pages

| Page | Caption | What moves | Figures | More info |
|---|---|---|---|---|
| **s1 One number is not enough** (film) | | | | |
| s1.1 | The chain ladder told you the Tiny Triangle still needs 159.90, in AED thousands. That figure is an estimate of payments nobody has made yet. | film beat builds the picture | bibleFigures.ep10 / tiny.mack | — |
| s1.2 | Fog lies over the future cells: payments could come in higher or lower. By how much? One figure cannot say. Mack's model measures it, once you have the tools. | film beat builds the picture | bibleFigures.ep10 / tiny.mack | yes: Why one number is not enough |
| **s2 Variance on five numbers** (film) | | | | |
| s2.1 | Five garages quote for the same repair: 8, 10, 12, 9 and 11, in AED thousands. Their mean, the ordinary average, is 50 ÷ 5 = 10.00. | film beat builds the picture | bibleFigures.ep10 / tiny.mack | — |
| s2.2 | How spread out are they? Each quote's distance from the mean: −2, 0, 2, −1 and 1. Added up they cancel to zero, so their plain average tells you nothing. | film beat builds the picture | bibleFigures.ep10 / tiny.mack | yes: Why the distances always cancel |
| s2.3 | Square each distance first, since squares are never negative: 4, 0, 4, 1 and 1. Their average, 10 ÷ 5 = 2.00, is the variance. | film beat builds the picture | bibleFigures.ep10 / tiny.mack | yes: Variance, in words and symbols |
| s2.4 | Variance is in squared thousands of dirhams, which is hard to picture. Its square root, √2.00 = 1.41, is the standard deviation: a typical distance from the mean. | film beat builds the picture | bibleFigures.ep10 / tiny.mack | — |
| **s3 From spread to standard error** (film) | | | | |
| s3.1 | The quotes sit slightly too close to their own mean. Divide by n − 1 = 4 to correct that: 10 ÷ 4 = 2.50, √2.50 = 1.58. | film beat builds the picture | bibleFigures.ep10 / tiny.mack | yes: Why divide by n − 1? |
| s3.2 | A standard error is the standard deviation of an estimate: how far the estimate typically lands from the truth. For the mean of five quotes it is 1.58 ÷ √5 = 0.71. | film beat builds the picture | bibleFigures.ep10 / tiny.mack | yes: Standard error: the spread of an estimate |
| s3.3 | The coefficient of variation divides the spread by the estimate: 1.58 ÷ 10.00 = 15.8%. It measures uncertainty relative to size, so big and small things compare fairly. | film beat builds the picture | bibleFigures.ep10 / tiny.mack | yes: Absolute and relative spread |
| s3.4 | A trap: a standard deviation is not a maximum. Quotes 8 and 12 lie further than 1.58 from the mean. It is a typical distance; bigger ones happen. | film beat builds the picture | bibleFigures.ep10 / tiny.mack | yes: A typical distance, not a limit |
| **s4 Mack's three assumptions** (film) | | | | |
| s4.1 | In 1993 Thomas Mack asked what the chain ladder quietly assumes. His Mack model has three assumptions. First: the expected next value is the factor times the current value. | film beat builds the picture | bibleFigures.ep10 / tiny.mack | yes: The first assumption, in symbols |
| s4.2 | Second: the variance of the next value is proportional to the current value, σₖ² × Cₖ. A bigger year wobbles more in dirhams, but less in proportion. | film beat builds the picture | bibleFigures.ep10 / tiny.mack | yes: Why bigger years wobble less in proportion |
| s4.3 | Third: accident years are independent. What happens to AY2023's claims says nothing about AY2024's. A calendar-year effect, a diagonal out of line, would break this. | film beat builds the picture | bibleFigures.ep10 / tiny.mack | yes: Independence, and what breaks it |
| **s5 Estimating σ²** (film) | | | | |
| s5.1 | σ² measures how much one step wobbles. From 12 to 24 months, compare each year's actual 24-month value with the factor's expectation: 150 against 150.00, 180 against 187.50, 210 against 202.50. | film beat builds the picture | bibleFigures.ep10 / tiny.mack | — |
| s5.2 | Square each miss and divide by the current value, as assumption two says: (180 − 1.5000 × 125)² ÷ 125 = 0.4500. AY2023 gives 0.4167; AY2021 misses by nothing. | film beat builds the picture | bibleFigures.ep10 / tiny.mack | yes: Why divide by the current value? |
| s5.3 | Add them and divide by n − 1 = 2, since the 3 years also gave us the factor. σ² from 12 to 24 months is 0.4333. | film beat builds the picture | bibleFigures.ep10 / tiny.mack | yes: n − 1, and a note on rounding |
| **d1 Your turn: σ² from 24 to 36** (decision) | | | | |
| d1.1 | From 24 to 36 months the factor is 1.1000, and two years have both ages: 150 → 160 and 180 → 203. Which is σ² for this step? | film beat builds the picture | bibleFigures.ep10 / tiny.mack | — |
| d1.2 | Misses −5.00 and 5.00: 25.00 ÷ 150 = 0.1667 and 25.00 ÷ 180 = 0.1389. Divide by 2 − 1 = 1: σ² is 0.3056. | film beat builds the picture | bibleFigures.ep10 / tiny.mack | — |
| **s6 Last step and checks** (film) | | | | |
| s6.1 | From 36 to 48 months only AY2021 is seen, so n − 1 = 0. Mack's rule takes the smallest of 0.3056² ÷ 0.4333, 0.4333 and 0.3056: 0.2155. | film beat builds the picture | bibleFigures.ep10 / tiny.mack | yes: Why Mack's rule looks like this |
| s6.2 | A residual is a miss measured in standard deviations: (actual − expected) ÷ √(σ² × current). AY2022 from 12 to 24: −7.50 ÷ √(0.4333 × 125) = −1.02. | film beat builds the picture | bibleFigures.ep10 / tiny.mack | yes: Residuals, step by step |
| s6.3 | Plot them. Against the current value, a slope or funnel breaks assumption one or two; against calendar year, a band out of line breaks three. Six points settle nothing. | film beat builds the picture | bibleFigures.ep10 / tiny.mack | yes: Reading residual plots |
| s6.4 | On a larger illustration triangle with the grid's 2023 backlog payments, every 2023 residual is positive. The check has failed: do not report the standard error. | film beat builds the picture | bibleFigures.ep10 / tiny.mack | yes: When a check fails |
| **s7 Two kinds of error** (film) | | | | |
| s7.1 | Suppose you knew the true factors. AY2024's future payments would still wobble around their expectation, because claims are random. That is process error: the future itself is uncertain. | film beat builds the picture | bibleFigures.ep10 / tiny.mack | — |
| s7.2 | But you do not know them: 1.5000 came from three years and could be a little off. That is parameter error. The mean squared error adds the two parts. | film beat builds the picture | bibleFigures.ep10 / tiny.mack | yes: Parameter error and the mean squared error |
| **s8 Mack's formula, term by term** (film) | | | | |
| s8.1 | Mack's formula for one accident year, built term by term. Hats mark estimates. The sum Σ runs over the year's own future steps only, from its latest age onwards. | film beat builds the picture | bibleFigures.ep10 / tiny.mack | yes: Every symbol, in words |
| s8.2 | AY2022 sits at 36 months, so its sum has one step, 36 to 48. Its weight is σ² ÷ f² = 0.2155 ÷ 1.1025 = 0.1955, rounded. | film beat builds the picture | bibleFigures.ep10 / tiny.mack | — |
| s8.3 | In the bracket: process 1 ÷ 203, AY2022's own value at 36 months; parameter 1 ÷ 160, the 36-month column summed over the years seen at 48, here only AY2021. | film beat builds the picture | bibleFigures.ep10 / tiny.mack | yes: Which years go into the column sum |
| **d2 Which part is bigger?** (decision) | | | | |
| d2.1 | Both parts share 213.15² and the weight 0.1955. Which part of AY2022's mean squared error will be larger, and why? | film beat builds the picture | bibleFigures.ep10 / tiny.mack | — |
| d2.2 | Parameter: 55.49 against process 43.74, Mack's full-precision figures. Together the mean squared error is 99.23, and √99.23 = 9.96 is AY2022's standard error. | film beat builds the picture | bibleFigures.ep10 / tiny.mack | yes: Why parameter error wins here |
| **s9 The fog by year** (film) | | | | |
| s9.1 | Each future step adds its own share. AY2023 has two steps and AY2024 three, so the fog thickens down the years: standard errors 0.00, 9.96, 15.41 and 20.59. | film beat builds the picture | bibleFigures.ep10 / tiny.mack | yes: AY2023 and AY2024, step by step |
| s9.2 | Now each year's mean squared error separates into two layers, process then parameter: 43.74 and 55.49, 120.51 and 116.87, 230.22 and 193.76. | film beat builds the picture | bibleFigures.ep10 / tiny.mack | — |
| **d3 Error versus uncertainty** (decision) | | | | |
| d3.1 | Here are the reserves and Mack standard errors for the three open years. Which year has the largest standard error, the most dirhams of doubt? | film beat builds the picture | bibleFigures.ep10 / tiny.mack | — |
| d3.2 | Now divide each standard error by its reserve. Which year has the largest coefficient of variation: the most doubt in proportion to what it is estimating? | film beat builds the picture | bibleFigures.ep10 / tiny.mack | — |
| d3.3 | AY2024 has the most dirhams of doubt, 20.59, but AY2022 the most in proportion: 9.96 on a reserve of only 10.15. The two measures answer different questions. | film beat builds the picture | bibleFigures.ep10 / tiny.mack | yes: Why the two rankings differ |
| **s10 The total and a range** (film) | | | | |
| s10.1 | For the total, the years' standard errors do not simply add. Adding them, 45.96, assumes every year misses together; √(sum of their mse) = 27.58 assumes they share nothing. | film beat builds the picture | bibleFigures.ep10 / tiny.mack | — |
| s10.2 | Yet every year uses the same estimated factors, so their parameter errors move together. Mack adds a covariance term, 537.78: standard error 36.03, CV 22.5%. | film beat builds the picture | bibleFigures.ep10 / tiny.mack | yes: The covariance term, and two wrong totals |
| s10.3 | A range: 159.90 ± 36.03 runs from 123.87 to 195.93; two standard errors give 87.84 to 231.96. Outcomes outside still happen. | film beat builds the picture | bibleFigures.ep10 / tiny.mack | yes: Building a range, and its limits |
| **s11 Mack in Python** (film) | | | | |
| s11.1 | In the notebook you write Mack from scratch: factors, σ², the filled-in triangle, then the formula for each year. It prints 9.96, 15.41 and 20.59. | film beat builds the picture | bibleFigures.ep10 / tiny.mack | yes: The code, piece by piece |
| s11.2 | Then chainladder checks you: MackChainladder gives the same σ², the same standard errors and a total of 36.03. Always read the residual plots too. | film beat builds the picture | bibleFigures.ep10 / tiny.mack | yes: What the package does, and one setting |

## Decisions
1. **d1** sigma^2 from 24 to 36 months (0.3056). Wrong options: 0.1528 (divided by n, not n - 1);
   50.00 (squared misses added with no division by the current value); 0.1667 (AY2021's term alone).
   Each hint names the mistake. Not a guess: the 12 to 24 working was shown on s5.
2. **d2** which part of AY2022's mse is larger. Right: parameter (1 / 160 beats 1 / 203). Wrong:
   "process: the future is the bigger risk" (same weight, only the fractions differ); "equal: same
   sigma^2" (the bracket differs); "process: 203 is bigger" (a bigger denominator gives a smaller fraction).
3. **d3** (the syllabus decision) which year has the largest standard error (AY2024), then the
   largest coefficient of variation (AY2022), then why they differ. Each wrong year's hint shows its own
   figures. Not a guess: the standard errors were shown on s9; the CV sum is one division.

## Quiz plan (15)
New: q01 variance of five numbers (numeric, table picture) - q02 standard deviation with n - 1
(numeric) - q03 coefficient of variation (numeric, bars picture) - q04 largest CV or largest
standard error from a table (choice, table picture) - q05 sigma^2 for a step (numeric, table
picture) - q06 expected, miss and miss squared (table) - q07 spot the misread standard error
(spotError: a maximum, or added standard errors) - q08 process or parameter error (choice) -
q09 Mack's assumptions (multiSelect) - q10 order the steps to a standard error (order).
Review: q11 percentage developed (ep 4) - q12 tail factor (ep 5, choice) - q13 Bornhuetter-Ferguson
reserve (ep 6) - q14 used-up premium (ep 7) - q15 severity (ep 9).

## Python skill
Mack from scratch (factors, sigma^2, Mack's rule, filled triangle, mse per year), then
`cl.MackChainladder` (`summary_`, `mack_std_err_`, `total_mack_std_err_`). chainladder's default
extrapolates the last sigma^2 log-linearly; Mack's rule is `cl.Development(sigma_interpolation="mack")`.
On the Tiny Triangle both give 36.03. The code on s11 was run: it prints 9.96, 15.41, 20.59.

## Cheat sheet
Lines: variance = average squared distance - CV = standard error / reserve - Mack's three
assumptions - sigma^2 = sum(miss^2 / current) / (n - 1) - mse = process + parameter - range = reserve +/- standard error.
Terms: standard error, coefficient of variation, Mack model, process error, parameter error, residual.

## Checks before building
Figures: `bibleFigures.tiny.mack` and the plug-in `bibleFigures.ep10` (tools/bible/figures_ep10.py,
with reconcile tests). Terms: only episodes 1-10. The illustration residuals use episode 3's
illustration triangle, labelled on screen.

## Hands on to later episodes
Bootstrapping gives the whole distribution of the reserve, not just a standard error (episode 11).
