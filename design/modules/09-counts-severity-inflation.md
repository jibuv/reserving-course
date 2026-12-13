# Episode 9: Counts, severity and inflation (The Price Tag)

## Purpose
Split the cost of claims into how many and how much, resolve the plant from The Ladder (why does
each year cost more?), and deal with inflation properly: restate payments in one year's money by
PAYMENT year, run the chain ladder there, and put the inflation back. The learner can project
ultimate claim counts, compute severity and frequency, rebuild an ultimate with the
frequency-severity method, and write `adjust_for_inflation()` in Python.

## Outcomes
- Run the chain ladder on a claim-count triangle (factors 1.2090, 1.0392, 1.0000) and read
  ultimate counts (25.00, 28.00, 31.18, 32.67).
- Compute severity = ultimate cost ÷ ultimate count (6.72, 7.61, 7.78, 8.48) and frequency =
  claims ÷ exposure.
- Say whether a rise in cost is frequency, severity or inflation, with numbers.
- Compound inflation: 100 × 1.05³ = 115.76; deflate by dividing.
- Tell general price inflation from claims inflation, and name superimposed inflation.
- Deflate paid incrementals by payment (calendar) year, re-cumulate, project, re-inflate future
  payments by their payment year, and compare with the plain chain ladder.
- Avoid the traps: inflation counted twice; indexing by accident year instead of payment year.

## Colour world
Forest green `#1C3A24`, price-tag lime accent `#D8F07A`. Data tones as everywhere: paid teal,
counts paper, severity and ultimates sky, factors gold, reserve magenta.

## Terms introduced
claim count · frequency · severity · average cost per claim · frequency-severity method ·
claims inflation · superimposed inflation · index · deflate.

## Scenes and pages

| Page | Caption | What moves | Figures | More info? |
|---|---|---|---|---|
| **s1 The price tag** (film) | | | | |
| s1.1 | From The Ladder: the Tiny Triangle's paid ultimates rise every year, 168.00, 213.15, 242.55, 277.20 (AED thousands). What is making each year dearer? | per the scene beats | `paid_cl.rows[].ultimate` | yes where the scene file gives a `more` |
| s1.2 | Split each year's cost in two: how many claims there are, and how much each one costs. The first is the claim count; the second is the severity. | per the scene beats | `paid_cl.rows[].ultimate` | yes where the scene file gives a `more` |
| **s2 Counting claims** (film) | | | | |
| s2.1 | Claims are counted as well as paid. Each cell is the number of claims reported by that age: AY2021 had 20 by 12 months and 25 by 48. | per the scene beats | `data.counts`, `ep09.closed` | yes where the scene file gives a `more` |
| s2.2 | A second triangle counts closed claims: settled, nothing more to pay. Reported minus closed is what is still open: AY2024 has 26 − 18 = 8. | per the scene beats | `data.counts`, `ep09.closed` | yes where the scene file gives a `more` |
| **s3 Counts climb the ladder** (film) | | | | |
| s3.1 | Counts develop like amounts, so the chain ladder works on them too. From 12 to 24 months: 24 + 27 + 30 = 81, over 20 + 22 + 25 = 67. | per the scene beats | `counts_cl` | yes where the scene file gives a `more` |
| s3.2 | Then 53 ÷ 51 = 1.0392 from 24 to 36 months, and 25 ÷ 25 = 1.0000 from 36 to 48: AY2021 reported no new claims in its fourth year. | per the scene beats | `counts_cl` | yes where the scene file gives a `more` |
| s3.3 | Multiply from the oldest age down for the CDFs: 1.2564 at 12 months, 1.0392 at 24, then 1.0000 and 1.0000. Counts settle far sooner than payments. | per the scene beats | `counts_cl` | yes where the scene file gives a `more` |
| **d1 Your turn: AY2024's ultimate count** (decision) | | | | |
| d1.3 | 26 × 1.2564 = 32.67. With AY2023's 30 × 1.0392 = 31.18, the ultimate counts are 25.00, 28.00, 31.18 and 32.67. | per the scene beats | `ep09.severity_story`, `ep09.dpr` | yes where the scene file gives a `more` |
| **s4 Counts and coins** (film) | | | | |
| s4.1 | Divide each year's ultimate cost by its ultimate count. AY2021: 168.00 ÷ 25.00 = 6.72, or AED 6,720 a claim. That is the average cost per claim. | per the scene beats | `counts_cl.rows[].ultimate`, `ep09.severity`, `ep09.frequency`, `ep09.exposure` | yes where the scene file gives a `more` |
| s4.2 | The coins are the severities, the usual name for average cost per claim: 6.72, 7.61, 7.78 and 8.48. Each year's claims cost more, 26.2% more in three years. | per the scene beats | `counts_cl.rows[].ultimate`, `ep09.severity`, `ep09.frequency`, `ep09.exposure` | yes where the scene file gives a `more` |
| s4.3 | Counts rose too, but the book grew: 500 vehicle-years insured in 2021, 650 in 2024. Claims per vehicle-year, the frequency, stayed at 5.0%. | per the scene beats | `counts_cl.rows[].ultimate`, `ep09.severity`, `ep09.frequency`, `ep09.exposure` | yes where the scene file gives a `more` |
| s4.4 | So an accident year's cost is exposure × frequency × severity. Here the book grew and each claim got dearer; the chance of a claim per car did not change. | per the scene beats | `counts_cl.rows[].ultimate`, `ep09.severity`, `ep09.frequency`, `ep09.exposure` | yes where the scene file gives a `more` |
| **s5 Prices that compound** (film) | | | | |
| s5.1 | Prices rise too. At 5% a year, what cost 100 in 2021 costs 105.00 in 2022, 110.25 in 2023 and 115.76 in 2024: each rise builds on the last. | per the scene beats | `inflation`, `ep09.growth`, `ep09.index`, `ep09.deflate_back` | yes where the scene file gives a `more` |
| s5.2 | Three years at 5% is one factor: 1.05 × 1.05 × 1.05 = 1.1576. So 100 paid in 2021 is 100 × 1.1576 = 115.76 in 2024 money. | per the scene beats | `inflation`, `ep09.growth`, `ep09.index`, `ep09.deflate_back` | yes where the scene file gives a `more` |
| s5.3 | The row of price levels is an index. To deflate is to take inflation out: 160 paid in 2024 is 160 ÷ 1.1576 = 138.22 in 2021 money. | per the scene beats | `inflation`, `ep09.growth`, `ep09.index`, `ep09.deflate_back` | yes where the scene file gives a `more` |
| **d2 Frequency, severity or inflation?** (decision) | | | | |
| d2.2 | Is this rise frequency, severity or inflation? | per the scene beats | `ep09.severity_story`, `ep09.dpr` | yes where the scene file gives a `more` |
| d2.3 | Severity. In 2024 money AY2021's claims cost 6.72 × 1.1576 = 7.78 each; AY2024's cost 8.48, 9.0% more. Claims got dearer faster than prices. | per the scene beats | `ep09.severity_story`, `ep09.dpr` | yes where the scene file gives a `more` |
| **s6 Claims inflation** (film) | | | | |
| s6.1 | General price inflation tracks everyday goods. Claims inflation tracks what claims cost to settle, and it has drivers of its own. | per the scene beats | `ep09.severity_story.superimposed` | yes where the scene file gives a `more` |
| s6.2 | In motor: spare parts, labour rates, more repairs at dealers rather than independent garages, and for injuries, court awards and medical bills. | per the scene beats | `ep09.severity_story.superimposed` | yes where the scene file gives a `more` |
| s6.3 | Claims inflation above general inflation is superimposed inflation. Say 5% plus 3%: 1.05 × 1.03 = 1.0815, about 8.2% a year, and 1.2650 over three years. | per the scene beats | `ep09.severity_story.superimposed` | yes where the scene file gives a `more` |
| **s7 The diagonals are payment years** (film) | | | | |
| s7.1 | Back to money. The incremental triangle shows what was paid in each year of development. Every diagonal is one calendar year: the year the money was paid. | per the scene beats | `incremental_paid`, `ep09.dpr.to_base` | yes where the scene file gives a `more` |
| s7.2 | To restate every payment in 2024 money, each diagonal gets its own factor: × 1.1576 for 2021, × 1.1025 for 2022, × 1.0500 for 2023 and × 1.0000 for 2024. | per the scene beats | `incremental_paid`, `ep09.dpr.to_base` | yes where the scene file gives a `more` |
| **d3 Which year's money?** (decision) | | | | |
| d3.3 | 55 × 1.0500 = 57.75. It was paid in 2023, so it needs one year of inflation. Index by payment year, never by accident year. | per the scene beats | `ep09.severity_story`, `ep09.dpr` | yes where the scene file gives a `more` |
| **s8 Deflate, project, re-inflate** (film) | | | | |
| s8.1 | Deflate: multiply each payment by its diagonal's factor. The oldest payments stretch most: AY2021's first 100 becomes 115.76, while the 2024 diagonal stays as it was. | per the scene beats | `ep09.dpr` | yes where the scene file gives a `more` |
| s8.2 | Re-cumulate and run the chain ladder in 2024 money. The factors come out smaller, 1.4753, 1.0914 and 1.0441, against 1.5000, 1.1000 and 1.0500: the price rise is out. | per the scene beats | `ep09.dpr` | yes where the scene file gives a `more` |
| s8.3 | Fill the lower triangle as on The Ladder. Each new cell minus the one before is a future payment, still in 2024 money: 148.86 in all. | per the scene beats | `ep09.dpr` | yes where the scene file gives a `more` |
| s8.4 | Re-inflate each future payment by its own payment year: 2025 × 1.0500, 2026 × 1.1025 and 2027 × 1.1576. The reserve in the money of the day is 159.21. | per the scene beats | `ep09.dpr` | yes where the scene file gives a `more` |
| s8.5 | Against 159.90 from the plain chain ladder: close, because the 5% taken out was put back. The plain factors simply carry past inflation forward. | per the scene beats | `ep09.dpr` | yes where the scene file gives a `more` |
| **d4 Inflation counted twice** (decision) | | | | |
| d4.2 | What is wrong with 171.18? | per the scene beats | `ep09.severity_story`, `ep09.dpr` | yes where the scene file gives a `more` |
| **s9 The frequency-severity method** (film) | | | | |
| s9.1 | Now rebuild AY2024 another way: ultimate = ultimate count × ultimate average cost. That is the frequency-severity method. The count comes from the counts' chain ladder: 32.67. | per the scene beats | `ep09.severity_story.freq_sev` | yes where the scene file gives a `more` |
| s9.2 | For the cost per claim, bring the older years' severities to AY2024's prices at 5% a year: 7.78, 8.39 and 8.17. Their average, 8.11, is the selected severity. | per the scene beats | `ep09.severity_story.freq_sev` | yes where the scene file gives a `more` |
| s9.3 | 32.67 × 8.11 = 264.95: a reserve of 104.95, against 117.20 from the chain ladder. Two views of the youngest year, and the gap is worth explaining. | per the scene beats | `ep09.severity_story.freq_sev` | yes where the scene file gives a `more` |
| **s10 The price tag in Python** (film) | | | | |
| s10.1 | Dates first. From an accident date and a payment date, pandas gives the accident year, the payment year and the development age in three short lines. | per the scene beats | `ep09.dates`, `ep09.index`, `ep09.dpr` | yes where the scene file gives a `more` |
| s10.2 | An index is naturally a pandas Series: one price level per year, labelled by the year. Dividing by it gives every year's factor to 2024 at once. | per the scene beats | `ep09.dates`, `ep09.index`, `ep09.dpr` | yes where the scene file gives a `more` |
| s10.3 | Then one reusable function, adjust_for_inflation(): it finds every cell's payment year, looks up its index level, and multiplies along the diagonals. back=True re-inflates. | per the scene beats | `ep09.dates`, `ep09.index`, `ep09.dpr` | yes where the scene file gives a `more` |
| s10.4 | The whole route in a dozen lines: deflate, re-cumulate, chain ladder, fill the lower triangle, keep the future steps, re-inflate them, add up. It prints 159.21. | per the scene beats | `ep09.dates`, `ep09.index`, `ep09.dpr` | yes where the scene file gives a `more` |

## Decisions
1. **d1** AY2024's ultimate claim count. Right: 26 × 1.2564 = 32.67. Wrong: 26 × 1.2090 (one
   factor, not the CDF); 26 × 1.0392 (the CDF of the wrong age); 26 (no development). Hints name
   the mistake. Not a guess: the count CDFs were shown on 3.3.
2. **d2** "Is this rise frequency, severity or inflation?" (the plant payoff). Right: severity,
   inflation and more (6.72 × 1.1576 = 7.78, yet AY2024 is 8.48). Wrong: frequency (it held at
   5.0%); inflation alone (7.78 is not 8.48); rounding noise (a 26.2% rise is not rounding).
   Not a guess: severities, frequency and the 3-year factor were all shown first.
3. **d3** Restate AY2022's 55 (paid between 12 and 24 months) in 2024 money. Right: 55 × 1.0500
   (paid in 2023). Wrong: by accident year (55 × 1.1025); no inflation; dividing instead of
   multiplying. Trap: inflating by accident year.
4. **d4** A colleague adds 5% a year on top of the plain chain ladder's future payments (171.18).
   Right: inflation counted twice. Wrong: should use accident years; "prudent"; the rate is too
   low. Trap: double-counting inflation.

## Quiz plan (15)
New (fresh numbers each sitting, `reserving_math.js`): q01 count factor from column sums
(numeric, table picture) · q02 ultimate count = latest × CDF (numeric) · q03 severity (numeric) ·
q04 frequency as a percentage (numeric) · q05 inflate a payment to 2024 money (numeric) ·
q06 frequency, severity or inflation? (choice, bars picture) · q07 which payments share a
payment year (multiSelect) · q08 order the deflate-project-re-inflate route (order) ·
q09 deflate two payments by payment year (table) · q10 spot the accident-year or wrong-direction
slip (spotError).
Review: q11 reserve = ultimate − paid (ep 1) · q12 incremental from cumulative (ep 2) · q13 a
link ratio (ep 3) · q14 ultimate = latest × CDF (ep 4) · q15 calendar-year effect (ep 3, choice).

## Cheat sheet
Lines: ultimate count = latest count × count CDF · severity = ultimate cost ÷ ultimate count ·
frequency = claims ÷ exposure · frequency-severity: count × selected severity · inflate × (1+r)^n,
deflate ÷ (1+r)^n · deflate by payment year, project, re-inflate. Terms: severity, frequency,
frequency-severity method, claims inflation, superimposed inflation, deflate.

## Plug-in figures (`tools/bible/figures_ep09.py`, `bibleFigures.ep09`)
Exposure and closed counts (labelled illustrations), frequency, severity, growth factors, price
index, the deflate-project-re-inflate route (`dpr`: real incrementals, factors 1.4753 / 1.0914 /
1.0441, future payments 105.50 / 32.00 / 11.36 in 2024 money, re-inflated total 159.21 against
the plain 159.90), the double-count trap (171.18), the accident-year trap, severity in 2024
money, a superimposed-inflation illustration, the frequency-severity estimate for AY2024, and
the date example. Rounding rule: factors 4 dp, amounts 2 dp, half-up.

## Hands on to later episodes
Episode 10 asks how sure we are of a reserve, including a re-inflated one.

## Checks before building
All terms from episodes 1-9 only; figures imported, never typed.
