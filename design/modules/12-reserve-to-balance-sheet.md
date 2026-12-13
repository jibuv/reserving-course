# Episode 12: From reserve to balance sheet (The Balance Sheet)

Built on the episode 4 pattern (`src/content/ep04/`). Content in `src/content/ep12/`; figures
from `bibleFigures.tiny` and the plug-in `bibleFigures.ep12` (`tools/bible/figures_ep12.py`).

## Purpose
Turn a reserve estimate into the figure that appears in the accounts and solvency returns. After
this episode the learner can build the cash-flow pattern from the projected triangle, discount
it term by term, say what a yield curve and duration are, add expenses (ALAE, ULAE) and a margin
for risk, and choose the basis a report needs: undiscounted, discounted, or discounted with a margin.

## Outcomes
- Place each projected payment in its calendar year (accident year + age ÷ 12 − 1) and add the diagonals: 111.15, 35.55, 13.20 (159.90).
- Compute PV = Σ payment ÷ (1 + r)ᵗ term by term (107.91 + 33.51 + 12.08 = 153.50; discount 6.40); mid-year timing gives 155.79.
- Say how a higher rate moves the present value; compute duration (1.38 years); discount with an illustrative yield curve (153.94).
- Explain ALAE and ULAE; apply a paid-to-paid ratio (5.00%) to get a ULAE reserve (8.00, present value 7.68).
- Explain the best estimate, a cost-of-capital risk margin and the IFRS 17 risk adjustment with its confidence level.
- Build the IFRS 17 liability for incurred claims (153.50 + 7.68 + 24.30 = 185.48); describe the claims development table.
- State, dated, what the course has checked about the UAE regulator and Solvency II, and say "check the current rulebook" for the rest.
- Spot the traps: discounting where the framework requires undiscounted, forgetting expenses, mixing calendar and accident years.

## Colour world
Boardroom walnut `#3A2A14`, brass `#FFD27A` (`--tone-accent`). Data tones as everywhere: paid teal,
case/ULAE orange, factors and discount factors gold, reserve magenta, ultimates sky. Motif: brass coins
on a timeline that shrink as they travel back to today (coin area proportional to amount).

## Terms introduced
cash-flow pattern · discounting · present value · yield curve · duration · ALAE · ULAE · best estimate ·
risk margin · cost of capital · risk adjustment · technical provisions · claims development table.
Earlier terms used: calendar year, accident year, chain ladder, factors, Mack standard error (episode 10), coefficient of variation.

## Regulatory statements (all dated "as of 2026-12", source `design/regulatory-facts.md`)
- IFRS 17: applies to periods beginning on or after 1 January 2023 (A1); LIC = fulfilment cash flows for past service (A2, A3); time value of money reflected (A4); PAA relief for claims paid within one year (A5); risk adjustment defined, no prescribed technique (A6, A7); confidence level disclosed (A8); claims development table: actual claims against previous estimates of the undiscounted amount, 10-year limit, one-year exemption, reconciled to the carrying amount, transition relief of five years (A9 to A12).
- UAE: CBUAE supervises insurers; Insurance Authority merged in, operational transfer announced 27 January 2021 (B1); Federal Decree-Law No. 6 of 2025 in force since 16 September 2025 (B3, secondary sources); 2014 Financial Regulations (Decision No. 25 of 2014) list the technical provisions (B5), IBNR for short-term business and by year of occurrence, negative total IBNR generally not accepted (B7, B10); appointed actuary approves provisions, gross and net (B8); quarterly reporting within 45 days (B9).
- Not stated (unverified): any UAE discount-rate rule (B12), whether Decision 25 has been amended (B4), a CBUAE instrument mandating IFRS 17 (B11), the UK rate (C7), the amending Delegated Regulation's number (C6). The text says "check the current rulebook".
- Solvency II: technical provisions = best estimate + risk margin (C1); risk margin by cost of capital on the capital requirement over the lifetime (C2); rate 6% (C3), 4.75% from 30 January 2027 (C4, C5).
- Illustrative, not regulatory: the yield curve (2.50, 3.00, 3.25%), ULAE payments, capital at 25% of unpaid claims, 75% confidence level.

## Hands on to later episodes
(none)

## Pages
43 pages in 12 scenes (9 films, 3 decisions). Captions are exact as rendered; every figure is imported. "More info" on 28 pages.

| Page | Caption | More info |
|---|---|---|
| **s1 When will the reserve be paid? (film)** | | |
| s1.1 | The Ladder filled the lower triangle with projected paid claims. The reserve, 159.90, is money still to pay. For the balance sheet you also need to know when. | yes |
| s1.2 | Each projected cell minus the one before is a payment: AY2024's 240.00 − 160 = 80.00, paid between 12 and 24 months. Every lower cell becomes a future payment. | yes |
| s1.3 | Payments fall in calendar years: calendar year = accident year + age ÷ 12 − 1. AY2024's payment up to 24 months falls in 2025. Each diagonal is one calendar year. | yes |
| s1.4 | Add each diagonal: 2025: 111.15, 2026: 35.55 and 2027: 13.20. Together 159.90, the reserve. This timing is the reserve's cash-flow pattern. | yes |
| **d1 Your turn: which calendar year? (decision)** | | |
| d1.1 | AY2024's payment between 12 and 24 months is 80.00. The accident year is 2024 and the age is 24 months. | - |
| d1.2 | In which calendar year is that payment made? | - |
| d1.3 | 2024 + 24 ÷ 12 − 1 = 2025. Placing it a year late is the classic trap, and it makes the whole reserve look further away than it is. | yes |
| **s2 Discounting from scratch (film)** | | |
| s2.1 | Money now is worth more than money later. Put 100 in an account at 3% and in a year it is 103.00. So 103.00 due in a year is worth 100 today. | yes |
| s2.2 | Turn it round. 100 due in one year is worth 100 ÷ 1.03 = 97.09 today. Due in two years it has grown twice, so divide twice: 94.26. | yes |
| s2.3 | Present value, PV, is what future payments are worth today: each payment divided by (1 + r) raised to t, the years until it is paid, then added up. | yes |
| **s3 Coins travel back to today (film, showpiece)** | | |
| s3.1 | The reserve as coins still to leave the insurer: 111.15 by the end of 2025, 35.55 by the end of 2026, 13.20 by the end of 2027. Area is amount. | - |
| s3.2 | Send the first coin back to today. It waits one year, so 111.15 ÷ 1.03 = 107.91: the coin shrinks. | yes |
| s3.3 | The second coin travels two years: 35.55 ÷ 1.0609 = 33.51. The third travels three: 13.20 ÷ 1.092727 = 12.08. Further means smaller. | yes |
| s3.4 | Claims are paid all year. Treat each year's payments as made mid-year, half a year earlier: the coins are nearer and bigger. Present value 155.79, discount 4.11. | yes |
| **d2 Your turn: a present value (decision)** | | |
| d2.1 | The 2026 payments are 35.55, due at the end of 2026: 2 years away. What are they worth on 31 December 2024? | - |
| d2.2 | Which is the present value of the 2026 payments? | - |
| d2.3 | 35.55 ÷ 1.0609 = 33.51. Two years, so the factor is 1.03 squared. | yes |
| **s4 Rates and duration (film)** | | |
| s4.1 | The rate is a judgement. Move it from 0% to 6% and watch the coins on the left: a higher rate shrinks every coin, and the far ones shrink most. | - |
| s4.2 | At 0% nothing is discounted: 159.90. At 4% the present value is 151.48, down 2.02 (1.32%) from 153.50 at 3%. | - |
| s4.3 | How sensitive is a liability to the rate? Duration, the average time to payment weighted by present value, is 1.38 years here. The longer it is, the more a rate change bites. | yes |
| **s5 Yield curves and timing slips (film)** | | |
| s5.1 | Rates differ by maturity. A yield curve gives one rate for each: here 2.50%, 3.00% and 3.25% for one, two and three years. Each payment uses its own rate. | yes |
| s5.2 | The timing trap in numbers: place every payment a year late, forgetting the − 1, and the present value falls from 153.50 to 149.03. | - |
| **s6 The cost of handling claims (film)** | | |
| s6.1 | Paying a claim costs money too. ALAE, allocated expenses, belong to one claim: a legal fee, an expert's report. ULAE, unallocated, are the claims department's own costs. | yes |
| s6.2 | The paid-to-paid ratio spreads ULAE by what is paid: ULAE paid in a calendar year ÷ claims paid in that year. Over 2022–2024, 32.05 ÷ 641.00 = 5.00%. | yes |
| s6.3 | Apply the ratio to the future payments: 5% × 111.15 = 5.56, 5% × 35.55 = 1.78, 5% × 13.20 = 0.66. The ULAE reserve is 8.00. | yes |
| s6.4 | Discounted like the claims, the ULAE is worth 7.68. Claims 153.50 + ULAE 7.68 = 161.18, the discounted best estimate. | - |
| **s7 In Python (film)** | | |
| s7.1 | In the notebook the projected triangle becomes a cash-flow table: difference across each row, keep the lower triangle, work out each cell's calendar year, then add by year. | yes |
| s7.2 | Vectorised discounting: one array of years, one of rates, one line of arithmetic. The flat rate and the yield curve each take a single line; duration takes one more. | yes |
| s7.3 | Finally a summary table for the accounts: payments, ULAE, and the present value of each, with a total row. This is the table you hand to finance. | - |
| **s8 A margin for risk (film)** | | |
| s8.1 | The best estimate, 161.18, is the mean of the possible outcomes: right on average, but real payments land above or below. Whoever carries that risk wants paying for it. | - |
| s8.2 | Solvency II prices risk as a cost of capital: holding capital against unpaid claims costs 6% a year. With illustrative capital of 25% of what is unpaid, the margin is 3.20. | yes |
| s8.3 | In the Solvency II rules the rate is 6% now and 4.75% from 30 January 2027 (as of 2026‑12). Same capital, smaller margin: 3.20 becomes 2.54. | yes |
| s8.4 | IFRS 17's risk adjustment is the compensation for uncertainty about amount and timing. No technique is named, but the confidence level must be disclosed. At 75%: 24.30. | yes |
| **s9 The frameworks (film)** | | |
| s9.1 | Under IFRS 17 the liability for incurred claims is the discounted best estimate plus a risk adjustment: 153.50 + 7.68 + 24.30 = 185.48. | yes |
| s9.2 | IFRS 17 also requires a claims development table: actual claims against previous estimates of the undiscounted amount. Here is how one is laid out, from the Tiny Triangle. | yes |
| s9.3 | In the UAE the Central Bank regulates insurers. Its rules require provisions with IBNR and expense reserves, approved by an actuary. Check the current rulebook. | yes |
| s9.4 | Solvency II, the EU reference: technical provisions = best estimate + risk margin. Cost-of-capital rate 6%, then 4.75% from 30 January 2027 (as of 2026‑12). | yes |
| s9.5 | Technical provisions: what an insurer holds for its obligations. One reserve gives several figures: 167.90 undiscounted, 161.18 discounted, 185.48 with the IFRS 17 adjustment. | yes |
| **d3 Which basis does this report need? (decision)** | | |
| d3.1 | Two reports are due. The first is the claims development table in the notes to the accounts: actual claims against earlier estimates. | - |
| d3.2 | Which basis does the claims development table need? | - |
| d3.3 | Undiscounted: that is what the table compares. The second report is the balance sheet's liability for incurred claims. | - |
| d3.4 | Which basis does the balance sheet liability for incurred claims need? | - |
| d3.5 | Discounted, with margin: 153.50 + 7.68 + 24.30 = 185.48. Name the basis on every report. | yes |

## Decisions and wrong-option hints
- **d1 which calendar year (AY2024 payment up to 24 months):** 2025 right. 2024: accident year, valuation is end 2024 so payments fall in 2025 or later. 2026: AY + age ÷ 12 with the − 1 forgotten. 2027: that is the payment up to 36 months.
- **d2 present value of the 2026 payments (35.55, two years, 3%):** 33.51 right. 34.51: divided once. 37.71: multiplied instead of dividing. 33.54: simple interest, ÷ 1.06 instead of 1.0609.
- **d3 which basis (two reports):** claims development table: undiscounted (discounted: IFRS 17 compares undiscounted estimates; with margin: the table compares claims not risk compensation). Balance sheet liability: discounted with margin (undiscounted: time value of money must be reflected; discounted only: the risk adjustment is missing).

## Quiz plan
10 new (fromEpisode 12): q01 payment from factors (picture: table); q02 calendar year; q03 PV of one payment; q04 PV of three payments; q05 effect of a higher rate (picture: bars); q06 paid-to-paid ratio (picture: table); q07 best estimate and liability (table format); q08 claims development table (multiSelect); q09 spot the error in a present value; q10 order the steps from projection to liability.
5 review: q11 reserve = case + IBNR (ep 1); q12 ultimate and reserve from CDF (ep 4); q13 BF reserve (ep 6); q14 coefficient of variation (ep 10); q15 what a bootstrap does (ep 11).

## Cheat sheet
Six lines: calendar year rule; PV formula; duration; ULAE by paid-to-paid ratio; IFRS 17 liability; claims development table undiscounted and always name the basis. Six terms: cash-flow pattern, present value, duration, ULAE, risk adjustment, technical provisions.
