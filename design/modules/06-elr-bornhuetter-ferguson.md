# Episode 6: Expected loss ratio and Bornhuetter-Ferguson (The Compass)

Showpiece episode. Built on the episode 4 pattern (`src/content/ep04/`).

## Purpose
Handle young years where the data says little. After this episode the learner can explain
why the chain ladder is unstable for a young year (a small, noisy amount times a big CDF),
compute the expected loss ratio (ELR) method, the Bornhuetter-Ferguson (BF) method and
Benktander by hand and in Python, prove that BF is a credibility blend of the chain-ladder and
ELR ultimates, and choose a method by a year's maturity.

## Outcomes
- Explain why one noisy 12-month cell times a CDF of 1.7325 makes a fragile ultimate.
- Compute ELR-method ultimates (ELR × premium) and reserves; say where an ELR comes from.
- Explain why the ELR method reserves 32.00 for the finished AY2021 (it ignores the data).
- Compute percentage unpaid = 1 − 1 ÷ CDF and the BF reserve (1 − 1 ÷ CDF) × ELR × premium.
- Prove BF ultimate = Z × chain-ladder ultimate + (1 − Z) × ELR ultimate, with Z = 1 ÷ CDF.
- Compute a Benktander ultimate (BF again with the BF ultimate as the prior).
- Say how an ELR change moves each method (ELR method one for one, BF by the unpaid share,
  chain ladder not at all) and choose BF for young years, the chain ladder for mature ones.
- Spot the traps: an ELR that silently drives the answer; an ELR from the same data
  (circular); forgetting that BF ignores the year's own experience to date.

## Colour world
Navy `#13294B`, compass cyan `#6FD3FF` (`--tone-accent`). Data tones as everywhere: paid teal,
factors and the chain ladder gold, premium and the ELR `--tone-premium`, reserve magenta,
ultimates sky, BF in the accent cyan, Benktander in the IBNR violet on the comparison chart.
Motif: a needle between data and prior (the compass gauge on the showpiece page).

## Terms introduced
expected loss ratio · ELR · a priori · ELR method · Bornhuetter-Ferguson · percentage unpaid ·
percentage unreported · credibility · Benktander.

## Scenes and pages
42 pages in 12 scenes (8 films, 4 decisions). Captions are exact as rendered (figures come
from `bibleFigures.tiny` and the plug-in `bibleFigures.ep06`).

| Page | Caption | What moves | Figures | More info |
|---|---|---|---|---|
| **s1 The trouble with young years** (film) | | | | |
| 1.1 | At The Ladder, AY2024's ultimate came out at 277.20: one cell, 160, times the biggest CDF, 1.7325. Everything rests on that cell. | AY2024 cell lights; 160 × 1.7325 = 277.20 builds | `paid_cl.rows[3]` | — |
| 1.2 | Suppose that cell had been 170, ten more by chance. The ultimate jumps to 294.53, up 17.33: the noise is multiplied by 1.7325 too. | second equation builds: 170 × 1.7325 = 294.53, up 17.33 | `ep06.noise` | yes: a small, noisy amount times a big factor |
| 1.3 | You have one more clue: premium. Before any claim, the insurer priced each year's cover. AY2024 earned 320 of premium; older years earned 250, 280 and 300. | premium column fades in beside the triangle | `data.premium` | yes: earned premium as a yardstick |
| **s2 The expected loss ratio method** (film) | | | | |
| 2.1 | The expected loss ratio, ELR, is the share of premium you expect claims to cost. The Tiny Triangle's ELR is 80%: of every 100 of premium, 80 for claims. | premium bars; ELR = expected claims ÷ premium builds | `data.elr` | — |
| 2.2 | The ELR method sets ultimate = ELR × premium. AY2024: 0.80 × 320 = 256.00. The others: 200.00, 224.00 and 240.00. | ELR-ultimate bars fill inside each premium bar | `elr_method.rows[].ultimate` | — |
| 2.3 | The ELR is chosen a priori: before looking at the year's own claims. It comes from pricing, the business plan, older years' loss ratios or market benchmarks. | holds | — | yes: where an elr comes from |
| 2.4 | Reserve = ELR ultimate − paid: 32.00, 21.00, 30.00 and 96.00, a total of 179.00, against 159.90 from the chain ladder. | paid bars and reserve labels fade in | `elr_method.rows[].reserve`, `total_reserve`, `paid_cl.total_reserve` | yes: the elr-method reserve, year by year |
| **d1 A reserve for a finished year** (decision) | | | | |
| d1.1 | AY2021 has been watched for 48 months; its CDF is 1.0000, so the chain ladder expects nothing more. Yet the ELR method gives it 32.00. | AY2021 row and its CDF; 0.80 × 250 − 168 = 32.00 builds | `paid_cl.rows[0]`, `elr_method.rows[0]` (plant) | — |
| d1.2 | Why does the ELR method keep 32.00 for a year whose claims are fully developed? | choice of 4 (2 × 2) | — | — |
| d1.3 | The ELR method answers 200.00 whatever was paid: it ignores the 168 already paid. That flaw is why Bornhuetter-Ferguson exists. | ultimate = 0.80 × 250 = 200.00 whatever was paid | `elr_method.rows[0]` | yes: two methods, two blind spots |
| **s3 Bornhuetter-Ferguson** (film) | | | | |
| 3.1 | Bornhuetter-Ferguson, BF for short, splits the job. Keep what has been paid: that is fact. Use the ELR only for the part still to come. | AY2024 bar: paid solid, the rest dashed | `paid_cl.rows[3]`, `bf.rows[3]` | — |
| 3.2 | How much is still to come? AY2024 is 1 ÷ 1.7325 = 0.5772 developed, so 1 − 0.5772 = 0.4228 is unpaid: the percentage unpaid. | % developed and % unpaid equations build | `bf.rows[3].z`, `.unpaid` | — |
| 3.3 | BF reserve = percentage unpaid × ELR × premium = 0.4228 × 256.00 = 108.24. The ultimate is 160 + 108.24 = 268.24. | BF reserve and BF ultimate equations; dashed part fills magenta | `bf.rows[3]` | yes: why the unpaid share is applied to the elr ultimate |
| 3.4 | Every year the same way: 0.00, 10.66, 32.21 and 108.24, a total of 151.11. AY2021, fully paid, now gets nothing: the puzzle is solved. | bar and equations clear; BF table fills row by row | `bf.rows`, `bf.total_reserve` | yes: every year, worked |
| 3.5 | On incurred data the same idea uses incurred CDFs: AY2024 has 1 − 1 ÷ 1.3885 = 0.2798 still unreported, its percentage unreported. | % unreported equation builds under the table | `ep06.unreported[3]` | yes: percentage unpaid and percentage unreported |
| **d2 Your turn: a BF reserve** (decision) | | | | |
| d2.1 | AY2023: 210 paid at 24 months, CDF 1.1550, premium 300, ELR 80%. Work out its BF reserve. | AY2023 facts panel | `ep06.d2` | — |
| d2.2 | What is AY2023's Bornhuetter-Ferguson reserve? | choice of 4 | `ep06.d2` | — |
| d2.3 | 1 − 1 ÷ 1.1550 = 0.1342 unpaid, times 240.00 = 32.21. Close to the chain ladder's 32.55: at 24 months they nearly agree. | BF reserve = 0.1342 × 240.00 = 32.21 | `ep06.d2` | yes: ay2023's bf reserve, step by step |
| **s4 Why BF is a blend** (film) | | | | |
| 4.1 | A second reading of BF: a weighted average of the chain-ladder (CL) and ELR ultimates. The weight on the year's own data is its credibility, Z = 1 ÷ CDF. | the blend formula builds term by term | — | yes: credibility |
| 4.2 | Prove it with AY2024. First part: Z × CL ultimate = (1 ÷ CDF) × (paid × CDF). The CDFs cancel, leaving paid: 0.5772 × 277.20 = 160.00. | step 1 builds, then its numbers | `ep06.proof[3]` | yes: step 1: the chain-ladder part is just paid |
| 4.3 | Second part: 1 − Z is the percentage unpaid and the ELR ultimate is ELR × premium. Their product is the BF reserve: 0.4228 × 256.00 = 108.24. | step 2 builds, then its numbers | `ep06.proof[3]` | yes: step 2: the elr part is the bf reserve |
| 4.4 | Add the parts: paid + BF reserve = 160.00 + 108.24 = 268.24, the BF ultimate. So BF is exactly the blend, with weight Z on the chain ladder. | step 3 builds | `ep06.proof[3]` | yes: step 3: the two parts add up to bf |
| 4.5 | Credibility by year: 1.0000, 0.9524, 0.8658 and 0.5772. Old years trust their own data; AY2024 gives 42.3% of its weight to the ELR. | equations clear; Z / 1 − Z bars per year | `ep06.proof[].z` | — |
| **d3 When the ELR moves** (decision) | | | | |
| d3.1 | Suppose the ELR rises from 80% to 90%. AY2024's premium is 320 and its percentage unpaid 0.4228. | AY2024 facts at 80% | `ep06.shift.rows[3]` | — |
| d3.2 | How do AY2024's three ultimates move? | choice of 4 (one per row) | `ep06.shift.rows[3]` | — |
| d3.3 | The ELR method moves one for one: 0.10 × 320 = 32.00. BF moves 0.4228 × 32.00 = 13.53. The chain ladder ignores the ELR. | three equations: +32.00, +13.53, +0.00 | `ep06.shift` | yes: an elr change, every year |
| **s5 The Compass** (film) | | | | |
| 5.1 | The Compass. Drag the ELR between 60% and 100% and watch AY2024's three ultimates. The chain ladder stays put; BF moves, but less than the ELR method. | slider (ELR 60–100%); three bars, paid line and needle redraw live | `ep06.elr_grid` | yes: ay2024 at both ends of the slider |
| 5.2 | Now the ELR is back at 80%. Move through the years, from 12 months to 48. As the data matures the needle swings to the chain ladder, and BF follows it. | ELR resets to 80%; maturity slider (12–48 months); needle swings to the chain ladder | `ep06.elr_grid` | yes: the three ultimates by maturity, elr 80% |
| 5.3 | At 48 months Z = 1: BF and the chain ladder agree at 168.00. Drag the ELR again: only the ELR method moves. The prior matters most where data is thinnest. | AY2021 at 48 months; ELR slider again: only the ELR bar moves | `ep06.elr_grid` | yes: why nothing else moves for ay2021 |
| **d4 Which method for which year?** (decision) | | | | |
| d4.1 | AY2024 is 12 months old, with Z = 0.5772. Which method would you use for it? | ultimates table; choice of 3 | `paid_cl`, `bf`, `elr_method` | — |
| d4.2 | And AY2021, 48 months old, with Z = 1.0000? | choice of 3 | same | — |
| d4.3 | Young years: BF, leaning on the prior. Mature years: the chain ladder, trusting the data. In between the methods converge, as the Compass showed. | holds | same | yes: choosing a method by maturity |
| **s6 Benktander: BF once more** (film) | | | | |
| 6.1 | BF leans on the ELR for AY2024's unpaid part. Benktander runs BF a second time, with the BF ultimate, 268.24, as the new prior instead of 256.00. | BF: prior 256.00 → ultimate 268.24 | `bf.rows[3]` | — |
| 6.2 | Benktander reserve = 0.4228 × 268.24 = 113.41; ultimate 160 + 113.41 = 273.41, between BF's 268.24 and the chain ladder's 277.20. | Benktander reserve and ultimate equations | `benktander.rows[3]`, `ep06.benktander_blend` | yes: benktander as a blend |
| 6.3 | Repeat it again and again and the answer creeps towards the chain ladder: 268.24, 273.41, 275.60, 276.52, 276.91. One extra step, Benktander, is the usual choice. | equations clear; staircase of repeated BF against the chain-ladder line | `ep06.benktander_steps` | yes: why repeating bf ends at the chain ladder |
| 6.4 | Totals: ELR method 179.00, chain ladder 159.90, Benktander 156.08, BF 151.11. The last three part mainly on AY2024; the ELR method differs everywhere. | grouped bars: reserve by year and method; legend with totals | `paid_cl`, `benktander`, `bf`, `elr_method` | — |
| **s7 Three traps** (film) | | | | |
| 7.1 | Trap one: an ELR that silently drives the answer. From 80% to 90% the BF total rises 18.89. Say where the ELR came from; show what another would do. | trap card 1 | `ep06.shift` | — |
| 7.2 | Trap two: an ELR read off the same triangle. AY2024's chain ladder implies 86.6%; used as the prior, BF just returns the chain ladder. The second opinion is an echo. | trap card 2 | `ep06.circular` | yes: why a circular elr is no prior at all |
| 7.3 | Trap three: BF ignores the year's own experience to date. Had AY2024 paid 200, its BF reserve would still be 108.24. Compare paid with what the ELR expected by now. | trap card 3 | `ep06.experience` | yes: when the year itself is telling you something |
| **s8 Hand, code, package** (film) | | | | |
| 8.1 | In the notebook you first join a premium table to the triangle's latest values: one row per accident year, with paid, CDF and premium side by side. | code card: joining the premium table | `data.premium` | yes: joining the premium table, line by line |
| 8.2 | Then a function with a parameter: bf_reserve(table, elr=0.80). Change the ELR in one place; a comparison table and a grouped bar chart put the methods side by side. | code card: bf_reserve(table, elr=0.80), comparison, grouped bars | — | yes: a function with a parameter |
| 8.3 | Finally the chainladder package checks you: BornhuetterFerguson gives the same 151.11, and Benktander with n_iters=2 the same 273.41 for AY2024. | code card: chainladder BornhuetterFerguson and Benktander | `bf.total_reserve`, `benktander.rows[3]` | yes: what the package calls do |

## Decisions
1. **d1** Why does the ELR method keep 32.00 for finished AY2021? Right: it never looks at the
   paid data. Wrong: "AY2021 has unreported claims" (hint: its CDF is 1.0000; the method did
   not even ask); "the premium of 250 is wrong" (hint: any premium would give a reserve unrelated
   to the 168 paid); "the 168 paid must be wrong" (hint: paid claims are facts; the trouble is a
   method that ignores them). Not a guess: 2.4 showed the AY2021 line and d1.1 the CDF.
2. **d2** AY2023's BF reserve. Right 32.21. Wrong: 207.79 (developed share 0.8658 used instead
   of the unpaid share); 40.26 (unpaid share times premium, ELR forgotten); 32.55 (the
   chain-ladder reserve). Not a guess: 3.2–3.4 worked AY2024 and every year.
3. **d3** The ELR rises from 80% to 90%: how do AY2024's ultimates move? Right: ELR method
   +32.00 · BF +13.53 · chain ladder +0.00. Wrong: all three +32.00 (the chain ladder has no
   ELR in it); BF +32.00 (BF applies the ELR only to the unpaid share 0.4228); BF +18.47 (that
   is Z × 32.00, the developed share). Not a guess: the BF formula and Z were derived on 3.3–4.5;
   the showpiece then shows it moving.
4. **d4** Which method for AY2024 (12 months, Z 0.5772)? Right: BF. Wrong: chain ladder (one
   cell times 1.7325 magnifies chance); ELR method (ignores the 160 paid). Which for AY2021 (48
   months, Z 1.0000)? Right: chain ladder. Wrong: ELR method (keeps 32.00 for a finished year);
   BF with a higher ELR (with Z = 1 BF ignores the ELR; a margin is never hidden in an ELR).
   Not a guess: the Compass showed the convergence.

## Quiz plan (15)
New (fresh figures every sitting, `resBf`, `resChainLadder`): q01 BF reserve from CDF,
premium, ELR (numeric) · q02 percentage unpaid (numeric) · q03 credibility Z (numeric) ·
q04 ELR-method reserve, can be negative (numeric, bars picture) · q05 BF ultimates of two years
(table) · q06 how far the BF ultimate moves when the ELR rises (choice, bars picture) ·
q07 true statements about BF (multiSelect) · q08 Benktander ultimate (numeric) · q09 method by
maturity (choice) · q10 spot the error in a BF working: Z for 1 − Z, premium without ELR, or
chain-ladder ultimate plus reserve (spotError).
Review: q11 claim lifecycle in order (ep 1, order) · q12 chain-ladder reserve (ep 4) · q13 CDF
from factors (ep 4) · q14 tail factor (ep 5) · q15 an outlying link ratio and the selected
factor (ep 5, choice).

## Cheat sheet
Lines: ELR method ultimate = ELR × premium · percentage unpaid = 1 − 1 ÷ CDF · BF reserve =
(1 − 1 ÷ CDF) × ELR × premium · BF = Z × chain ladder + (1 − Z) × ELR ultimate · Benktander =
BF again with the BF ultimate as prior · young year BF, mature year chain ladder. Terms: ELR,
a priori, Bornhuetter-Ferguson, percentage unpaid, credibility, Benktander.

## Figures
From the bible: `tiny.data` (paid, incurred, premium, elr), `tiny.paid_cl`, `tiny.elr_method`,
`tiny.bf`, `tiny.benktander`. Plug-in `tools/bible/figures_ep06.py` (tested by
`tests/unit/tools/bible/test_figures_ep06.py`): `elr_grid` (slider stops 60–100% by 5, every
year's chain-ladder, BF and ELR-method figures), `shift` (80% → 90%), `noise`, `d2`, `proof`,
`benktander_blend`, `benktander_steps`, `circular`, `experience`, `unreported`.

## Plants
Paid off here: AY2024's ultimate rests on 160 × 1.7325 (episode 4) on 1.1–1.2; the ELR method's
32.00 for finished AY2021 (planted and paid off here, d1 and 3.4).

## Checks before building
All figures exist in the bible or the plug-in. Terms: only episodes 1–6.

## Hands on to later episodes
The ELR is an input here; The Cape (episode 7) estimates it from the data itself without the
circularity trap, by pooling the years.
