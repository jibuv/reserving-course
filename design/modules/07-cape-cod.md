# Episode 7: Cape Cod (The Cape)

Station: The Cape. Method: Cape Cod (Stanard-Bühlmann), then the generalised Cape Cod in brief.

## Purpose
After this episode the learner can measure the expected loss ratio from the triangle instead of
assuming it: shrink each year's premium to its used-up size, pool the paid claims over the pooled
used-up premium, and feed that ELR into Bornhuetter-Ferguson. They can say why mature years carry
more weight, why premium must be put at one rate level (and claims at one cost level) before
pooling, how one bad year drags the ELR, and what a decay factor does. They can do it by hand, in
NumPy and with the chainladder package.

## Outcomes
- Compute used-up premium = premium ÷ CDF, year by year and in total (961.11).
- Compute the Cape Cod ELR = total paid ÷ total used-up premium (741 ÷ 961.11 = 0.7710).
- Show it is a weighted average of the years' own ratios, weights = used-up premium share.
- Compute the BF reserve with that ELR: 0, 10.28, 31.04, 104.31 = 145.63, against BF at 0.80
  (151.11) and the chain ladder (159.90).
- Restate premium at today's rate level (on-level premium) and claims at today's cost level, with
  an illustrative rate rise; explain what unadjusted pooling does.
- Recognise the bad-year trap, and the decay factor as the dial between chain ladder and Cape Cod.
- Write the weighted averages, `bf(..., elr=cape_cod_elr(...))` and `cl.CapeCod().fit(paid, sample_weight=premium)`.

## Colour world
Deep harbour blue `#0D3B57`, sand accent. Data tones as in every episode: paid teal, premium and
factors gold, reserve magenta.

## Terms introduced
Cape Cod · Stanard-Bühlmann · used-up premium · Cape Cod ELR · on-level premium · decay factor
(generalised Cape Cod). Earlier terms used: ELR, a priori, BF, CDF, percentage developed,
percentage unpaid, chain ladder, reserve.

## Hands on to later episodes
Trend and on-level methods in depth (later pricing-style episodes); other credibility weighting.

## Scenes and pages (37 pages)

| Page | Caption | What moves | Figures | More info |
|---|---|---|---|---|
| **s1 A loss ratio from the data** (film) | | | | |
| s1.1 | The Tiny Triangle's premium: 250, 280, 300 and 320, in AED thousands. In The Compass you assumed 80% of it would become claims. | | | — |
| s1.2 | That 80% was a priori, chosen before looking. The ELR method then gave finished AY2021 a reserve of 32.00, although its paid, 168, is final. | | | yes: What the a priori ignored |
| s1.3 | Cape Cod, also called Stanard-Bühlmann, keeps one ELR for every year, as BF does, but estimates it from the triangle instead of assuming it. | | | yes: The method and its names |
| s1.4 | A first try: total paid over total premium, 741 ÷ 1150 = 0.6443. Far too low: most of AY2024's claims have not been paid yet. | | | yes: Why the first try is biased low |

| **s2 Used-up premium** (film) | | | | |
| s2.1 | Match the premium to the claims seen so far. AY2024 is only 57.7% developed, so only that share of its premium belongs to claims already paid. | | | yes: Percentage developed, again |
| s2.2 | Used-up premium = premium ÷ CDF, the same as premium × percentage developed. Each bar shrinks to the part whose claims are already in the triangle. | | | yes: Used-up premium, year by year |
| s2.3 | Used-up premium is 961.11 in all, against 1150 of premium. AY2024, the youngest year, gave up the most: 135.30. | | | — |

| **d1 Your turn: AY2023's used-up premium** (decision) | | | | |
| d1.1 | Your turn. AY2023 earned 300 of premium and sits at 24 months, where the CDF is 1.1550. Its bar has not shrunk yet. | | | — |
| d1.2 | What is AY2023's used-up premium? | | | — |
| d1.3 | 300 ÷ 1.1550 = 259.74: the 86.6% of AY2023's premium whose claims are already in its paid of 210. | | | yes: Why the other answers are wrong |

| **s3 The claims pour in** (film) | | | | |
| s3.1 | Now the claims pour in beside each year's used-up premium: 168, 203, 210 and 160. That is 741 paid on 961.11 used up. | | | yes: Two totals that match |

| **d2 Your turn: the Cape Cod ELR** (decision) | | | | |
| d2.1 | One ELR for all four years, measured from these totals. Remember why the first try, total paid over total premium, came out too low. | | | — |
| d2.2 | Which is the Cape Cod ELR? | | | — |
| d2.3 | 741 ÷ 961.11 = 0.7710. Paid to date over the premium used up so far: both totals now cover the same claims, and the pooled ratio settles. | | | yes: Why the other answers are wrong |

| **s4 Why mature years weigh more** (film) | | | | |
| s4.1 | Each year's own ratio, paid ÷ used-up: 0.6720, 0.7612, 0.8085 and 0.8663. It is that year's chain-ladder ultimate ÷ premium. | | | yes: Why the ratio is the chain-ladder loss ratio |
| s4.2 | The Cape Cod ELR is a weighted average of those ratios. Each year's weight is its share of used-up premium: 0.2601, 0.2775, 0.2703 and 0.1922. | | | yes: The weighted average, worked |
| s4.3 | AY2024 has the most premium but the least weight: its ratio rests on one young cell. So the ELR, 0.7710, sits below the simple average, 0.7770. | | | yes: Mature years weigh more, automatically |

| **s5 Then Bornhuetter-Ferguson** (film) | | | | |
| s5.1 | With the ELR in hand, the rest is BF. Expected claims = 0.7710 × premium: 192.75, 215.88, 231.30 and 246.72. | | | yes: Expected claims, year by year |
| s5.2 | Reserve = percentage unpaid × expected claims: 0.00, 10.28, 31.04 and 104.31, a total of 145.63. | | | yes: The reserves, worked |
| s5.3 | Side by side: chain ladder 159.90, BF at the a priori 80% 151.11, Cape Cod 145.63. The triangle's own loss ratio is below the a priori. | | | yes: Reading the three answers |

| **d3 BF against Cape Cod for AY2024** (decision) | | | | |
| d3.1 | For AY2024, BF at the a priori 80% reserves 108.24; the Cape Cod reserves 104.31. Both use the same percentage unpaid, 0.4228. | | | — |
| d3.2 | Why is the Cape Cod's reserve for AY2024 lower? | | | — |
| d3.3 | Only the ELR differs: 0.4228 × 256.00 = 108.24 at 80%, against 0.4228 × 246.72 = 104.31 at 0.7710. | | | yes: BF or Cape Cod? |

| **s6 Same rate level first** (film) | | | | |
| s6.1 | An illustration: suppose rates rose 5% on 1 January 2023. The 2021 and 2022 policies were sold at the old, lower prices. | | | yes: Why the price level matters |

| **d4 Should this year's premium be adjusted first?** (decision) | | | | |
| d4.1 | AY2021's premium, 250, was charged before the rise. You are about to pool it with AY2024's, which was sold at today's prices. | | | — |
| d4.2 | Should AY2021's premium be adjusted before pooling? | | | — |
| d4.3 | Yes. On-level premium puts every year at today's prices: 250 × 1.0500 = 262.50, and 280 × 1.0500 = 294.00. Only then pool. | | | yes: On-level premium |

| **s7 Pooling at today's level** (film) | | | | |
| s7.1 | Pooled at today's prices: 741 ÷ 986.94 = 0.7508, against 0.7710 unadjusted. Unadjusted pooling put today's loss ratio 2.0 points too high. | | | yes: On-level pooling, worked |
| s7.2 | Claims need the same care. If claim costs grow 3% a year, older years' paid is first raised to 2024 cost level: 775.23 ÷ 986.94 = 0.7855. | | | yes: Bringing claims to today's cost level |

| **s8 One bad year** (film) | | | | |
| s8.1 | A trap: one bad year. Suppose AY2021 had paid 40 more, 208. The ELR jumps from 0.7710 to 0.8126, and AY2024's reserve from 104.31 to 109.94. | | | yes: How one year moves every year |
| s8.2 | So look at each year's ratio before pooling. A year out of line can be explained, adjusted or left out, with the reason written down; or nearby years can count more. | | | yes: What to do about a bad year |

| **s9 The decay factor** (film) | | | | |
| s9.1 | The generalised Cape Cod adds a decay factor, D, from 0 to 1. For AY2024's ELR, a year one step away counts D times, two steps D × D, and so on. | | | yes: What the decay factor does |
| s9.2 | AY2024 with D = 0.50: weighted paid 336.75 over weighted used-up premium 412.49, an ELR of 0.8164 and a reserve of 110.46. | | | yes: The worked example |
| s9.3 | Move D yourself. At 1 every year counts fully: the Cape Cod, 0.7710. At 0 only AY2024 counts, 0.8663, and BF gives back the chain ladder. | | | yes: From the chain ladder to the Cape Cod |

| **s10 The Cape Cod in Python** (film) | | | | |
| s10.1 | In the notebook the Cape Cod ELR is two lines of NumPy: divide premium by CDF, then total paid over total used-up. np.average with weights confirms the weighted average. | | | yes: The arrays, line by line |
| s10.2 | Then build one method out of another: bf() takes the ELR as a parameter, and cape_cod_elr() supplies it. The Cape Cod is BF with a measured ELR. | | | yes: One method out of another |
| s10.3 | Then the chainladder package checks you: CapeCod().fit(paid, sample_weight=premium). Its apriori_ holds the ELR, 0.7710, and ibnr_ the reserve, 145.63. | | | yes: What the package calls do |

What moves, by scene: s1 bars of premium fade in, paid pours in, ELR-method equation appears then is
replaced by the first-try ratio; s2 premium bars shrink to dashed-outline used-up size (showpiece,
part 1); s3 paid bars pour in beside them and the totals settle (part 2); s4 ratio and weight rows,
weight bars against premium share; s5 BF table builds, then three reserve bars; s6-s8 illustration
rate rise, on-level premium, trend, a bad year bar highlighted; s9 decay-weight table and a D slider;
s10 code cards and a package tick. Figures: `bibleFigures.tiny.cape_cod`, `cl`, `elr_method` and the
`bibleFigures.ep07` plug-in (`tools/bible/figures_ep07.py`: naive ratio, weights, averages, on-level,
trend, bad year, decay).

## Decisions
1. **d1** AY2023's used-up premium (300 ÷ 1.1550 = 259.74). Wrong: 346.50 (multiplied, hint: that
   grows the premium); 173.16 (CDF of 12 months, off by one age); 40.26 (premium minus used-up).
2. **d2** the Cape Cod ELR. Right 0.7710. Wrong: 0.6443 (full premium bottom), 0.7770 (simple
   average, pool the totals instead), 0.8000 (the a priori, which is not measured).
3. **d3** why Cape Cod's AY2024 reserve is lower than BF's. Right: its ELR is below 80%. Wrong:
   smaller CDF, "AY2024 weighs the most" (it weighs least), "ignores AY2024's paid".
4. **d4 Should this year's premium be adjusted first?** AY2021's premium at the old rate level:
   right is × 1.0500 = 262.50. Wrong: keep 250 (compares different price levels), ÷ 1.0500 (wrong
   way round), adjust AY2024 instead (it is already at today's level).
Each is diagnose-then-reveal: the figures needed were shown on the preceding pages.

## Quiz plan (15)
New: q01 used-up premium for two years (table) · q02 Cape Cod ELR from a small book (numeric,
table picture) · q03 Cape Cod reserve for one year · q04 a year's weight (numeric, bars picture) ·
q05 which ratio is the Cape Cod ELR (choice) · q06 BF against Cape Cod, which way the reserve moves
(choice) · q07 on-level premium after two rate changes · q08 true statements (multiSelect) · q09
spot the error (spotError) · q10 a weight under a decay factor.
Review: q11 BF reserve (ep 6) · q12 BF credibility weight (ep 6) · q13 CDF with tail (ep 5) · q14
order the BF steps (ep 6) · q15 which CDF at 36 months (ep 4).

## Cheat sheet
Lines: used-up premium = premium ÷ CDF · Cape Cod ELR = Σ paid ÷ Σ used-up · weighted average of
year ratios · then BF reserve = % unpaid × ELR × premium · pool at one price and cost level ·
decay factor D^k. Terms: Cape Cod, Stanard-Bühlmann, used-up premium, Cape Cod ELR, on-level
premium, decay factor.

## Checks before building
Figures come from the bible and the plug-in; terms only from episodes 1-7.
