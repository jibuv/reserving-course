# Episode 1: Why reserves exist (The Accident)

The first station. Follows one crash from occurrence to settlement and meets the small motor
book the whole course uses. Pattern: episode 4's files.

## Purpose
After this episode the learner can say what a reserve is and why an insurer must hold one;
follow a claim through its lifecycle and name its reporting and settlement delays; split the
insurer's view of a claim at any valuation date into paid, case reserve and IBNR (IBNER and
pure IBNR); compute ultimate = paid + case + IBNR and incurred = paid + case; explain why
incurred is not ultimate, why a reserve that is too high or too low both do harm, and why
short-tail and long-tail claims sit side by side inside motor insurance. In Python they can
run a cell, use variables and lists, and build a first pandas DataFrame.

## Outcomes
- Classify an amount on a valuation date as paid, case reserve, IBNER or pure IBNR.
- Compute ultimate from paid, case reserves and IBNR; incurred from paid and case; IBNR as
  ultimate − incurred; the reserve as case + IBNR.
- Order the claim lifecycle and compute a reporting or settlement delay in days.
- Tell short-tail from long-tail motor claims (own damage, glass, theft against bodily injury,
  blood money).
- Say who uses the reserve and what goes wrong when it is too low or too high.
- Spot the trap "incurred = ultimate" in a worked calculation.

## Colour world
Night asphalt `#1E2433`, hazard amber accent `#FFB547` (the road, the crash, the timeline,
headings). Data tones as everywhere: paid teal, case reserve orange, IBNR violet, incurred
pink, ultimate sky, reserve magenta, premium sand.

## Terms introduced
- **reserve**: what the insurer must still pay for crashes that have already happened.
- **claim lifecycle**: occurrence → reporting → first case estimate → payments → settlement
  (→ possible reopening).
- **reporting delay**: days from the crash to the report. **settlement delay**: days from the
  report to the last payment.
- **case reserve**: a claims handler's estimate of what is still to pay on one reported claim.
- **IBNR**: incurred but not reported; in practice IBNER + pure IBNR.
- **IBNER**: incurred but not enough reported: more cost to come on reported claims.
- **pure IBNR**: cost of claims that happened but have not been reported.
- **paid**: money already handed over. **incurred**: paid + case reserves.
  **ultimate**: the final cost once every claim is settled.
- **short-tail / long-tail**: settled within months / open for years.
- **valuation date**: the day every figure is taken as at.

## Figures
Plug-in `tools/bible/figures_ep01.py` → `bibleFigures.ep01.crash` (AED, not thousands; an
illustration, never added into the book's figures): `events` (part, date, kind, label, paid,
case after), `own_damage` and `injury` (reported, settled, delays in days, payments,
ultimate 16,400 and 117,000), `ultimate` 133,400, `snapshots` at 2023-03-31, 2023-12-31,
2024-12-31, 2026-02-14 (paid, case, IBNER, pure IBNR, IBNR, incurred, reserve, ultimate),
`dataframe` (the own-damage claim's five events). From `tiny`: `data` (latest paid and
incurred per year) and `incurred_cl.case_reserves` (4, 7, 15, 30).

## Scenes and pages

| Page | Caption | What moves | Figures | More info |
|---|---|---|---|---|
| **s1 Premium now, claims later** (film) | | | | |
| 1.1 | An insurer is paid first and pays later. The premium arrives when the policy starts; the bills for a crash arrive months, sometimes years, afterwards. | money line: premium, crash, three bills | — | — |
| 1.2 | Between the crash and the last bill the insurer owes money it has not yet paid. The amount it sets aside for that debt is the reserve. | magenta band crash → last bill | — | yes: a reserve is a debt, estimated |
| 1.3 | Meet a small motor insurer's last four years, one row per year. Real books are far bigger; these numbers were chosen so every sum fits on a page. | table fades in: year, paid so far, case reserves, incurred so far | `tiny.data`, `incurred_cl.case_reserves` | yes: what each column means, 210 + 15 = 225, why the book is tiny |
| 1.4 | Every figure is a snapshot on one day, the valuation date: here 31 December 2024. Later payments and reports are not in it. The crash ahead happened in 2023. | valuation stamp; 2023 row outlined | `tiny.valuation_date` | yes: the valuation date; the crash is a story told apart |
| **s2 The crash** (film, showpiece timeline) | | | | |
| 2.1 | 3 March 2023, a junction in Dubai. A car insured by our small motor insurer is hit. Two claims follow: repairs to its own car, and the other driver's injury. | junction picture, crash dots on both lanes; event card | `crash.date` | yes: one crash, two claims; illustration |
| 2.2 | The policyholder reports the damage the next day. On 6 March a claims handler sets a first estimate of 15,000 dirhams: a case reserve on a known claim. | own-damage mark; card: paid 0, case 15,000 | `events` | yes: what a case reserve is |
| 2.3 | The garage is paid 15,000 on 10 April. On 2 May car hire of 1,400 is paid and the claim closes: 16,400 in all, two months after the crash. | own-damage life bar and close mark | `own_damage.payments` | — |
| 2.4 | The injury claim reaches the insurer only on 20 June, in a lawyer's letter: 109 days after the crash. Until then the insurer did not know it existed. | injury reported mark | `injury.reporting_delay_days` | yes: owed before known |
| 2.5 | A first estimate of 60,000 is set on 25 June. Medical bills of 22,000 are paid in October, leaving 38,000 in the case reserve. | payment mark; card | `events` | yes: 60,000 − 22,000 = 38,000 |
| 2.6 | March 2024: a medical report shows a slower recovery, and the handler raises the estimate to 110,000 in all. Loss of earnings, 30,000, is paid in August. | raise and payment marks | `events` | yes: 110,000 − 22,000 = 88,000; − 30,000 = 58,000 |
| 2.7 | 14 February 2026: the court's award, 65,000, is paid and the claim closes. The injury cost 117,000, almost three years after the crash. | injury life bar, close mark | `injury.ultimate`, `crash.ultimate` | yes: sums of payments; ultimate known only now |
| **s3 The road every claim takes** (film) | | | | |
| 3.1 | Every claim travels the same road: occurrence, reporting, a first case estimate, payments, settlement. That road is the claim lifecycle, and a closed claim can still be reopened. | five chips, dashed way back | — | yes: each stage; reopening |
| 3.2 | The wait from crash to report is the reporting delay; from report to settlement, the settlement delay. Own damage: 1 and 59 days. Injury: 109 and 970 days. | delay bars on one day scale | delays | yes: dates and why each delay creates a reserve |
| 3.3 | Own damage settles in months: short-tail. Bodily injury runs for years through doctors and courts: long-tail. Inside motor insurance, both sit side by side. | short-tail / long-tail labels | — | yes: glass, theft, injury, blood money (diya) |
| **d1 Short or long?** (decision, drag) | | | | |
| 4.1 | Sort these motor claims. Which settle in months, and which can stay open for years? Drag each one into its slot. | drag 4 tokens onto two slots | — | — |
| 4.2 | Repairs and windscreens are short-tail, like the own damage closed in 60 days. Injury and blood money are long-tail, like the injury open for 1,079 days. | — | `life_days` | yes: why the tail matters |
| **s4 Three parts of the insurer's view** (film) | | | | |
| 5.1 | Stop the clock at 31 December 2023, the insurer's year end. For this crash it has paid 38,400 so far: the whole own-damage claim plus the medical bills. | paid segment of stacked bar | `snapshots.2023-12-31` | yes: 16,400 + 22,000 |
| 5.2 | It also holds a case reserve of 38,000: the handler's estimate of what is still to pay on the injury claim it knows about. | case segment | | — |
| 5.3 | With hindsight, the injury cost 57,000 more than paid plus case reserve. Extra cost still to come on a reported claim is IBNER: incurred but not enough reported. | IBNR segment | | yes: 117,000 − 22,000 − 38,000 |
| 5.4 | A claim nobody has reported yet is pure IBNR: incurred but not reported, like this injury before its letter came. In practice IBNR means IBNER plus pure IBNR. | "= IBNER 57,000 + pure IBNR 0" | | yes: two kinds of IBNR |
| 5.5 | Add the three parts and you have the ultimate: paid + case reserve + IBNR = 133,400, the crash's final cost. | ultimate bracket, equation builds | | yes: reserve = case + IBNR = 95,000 |
| 5.6 | Paid plus case reserves is incurred: 76,400. Incurred is not ultimate. It leaves out IBNR, the cost nobody has written down yet. | incurred bracket, equation | | yes: the trap, with numbers |
| 5.7 | This split used hindsight. On the real 31 December nobody knows the 57,000: IBNR has to be estimated from how many similar past claims grew. That is the work ahead. | hold | | yes: estimating IBNR from many claims |
| **d2 Rewind to 31 March 2023** (decision, drag: "Where does this amount belong?") | | | | |
| 6.1 | Rewind to 31 March 2023, four weeks after the crash. Here is everything the crash will cost that is still unpaid on that day. | three described amounts | `snapshots.2023-03-31` | — |
| 6.2 | Where does each amount belong? Drag it into paid, case reserve or IBNR. | drag 15,000 / 1,400 / 117,000 onto Paid · Case reserve · IBNR | | — |
| 6.3 | Paid 0, case reserve 15,000, IBNR 118,400. Almost all of the crash's cost is still invisible to the claim files on this day. | equation 0 + 15,000 + 118,400 = 133,400 | | yes: the split, incurred 15,000 |
| **d3 Which is pure IBNR?** (decision, choice) | | | | |
| 7.1 | Two amounts went into IBNR on 31 March 2023. Which of these is pure IBNR? | 4 options | | — |
| 7.2 | 117,000 is pure IBNR: the injury had happened but nobody had reported it. The 1,400 is IBNER, more cost on a claim already reported. | — | | yes: the one question to ask |
| **d4 31 December 2024** (decision, drag) | | | | |
| 8.1 | Now jump to the small motor book's valuation date, 31 December 2024. This is the crash's file on that day, with one amount only hindsight can see. | five described amounts | `snapshots.2024-12-31` | — |
| 8.2 | Where does each amount belong? Drag it into paid, case reserve or IBNR. | drag 16,400 / 22,000 / 30,000 / 58,000 / 7,000 | | — |
| 8.3 | Paid 68,400, case reserve 58,000, IBNR 7,000: again 133,400. The ultimate stays put; only its split moves as bills are paid and estimates change. | equation | all snapshots | yes: one ultimate, four splits |
| **s5 Who uses the reserve** (film) | | | | |
| 9.1 | Many people read the reserve. The accounts use it for profit, the regulator to check solvency, pricing to set next year's premiums, management to plan. | four user cards around the reserve | — | yes: how each uses it |
| 9.2 | Too low, and profit looks better than it is: money leaves as dividends, premiums are set too cheap, and one day the claims cannot all be paid. | "Too low" panel | `snapshots.2023-12-31` | yes: holding only case 38,000 understates by 57,000 |
| 9.3 | Too high, and premiums are set too dear, customers leave, and profit and capital sit hidden. The aim is the most accurate estimate: neither cautious nor hopeful. | "Too high" panel | — | yes: why too high also harms |
| **d5 Incurred is not ultimate** (decision, spot the error) | | | | |
| 10.1 | Back to the small motor book on 31 December 2024. A colleague works out the ultimate of the 2023 claims, in AED thousands. One line is wrong. | header strip | `tiny.data` 2023 | — |
| 10.2 | Which line holds the mistake? | four lines as options | | — |
| 10.3 | Line 4. Incurred is not ultimate: the 2023 claims still need IBNR on top of 225.00, for late reports and estimates that grow. Estimating it is what the methods ahead do. | — | | yes: why it matters, with the crash |
| **s6 From hand to code** (film) | | | | |
| 11.1 | In the notebook you install Python and Jupyter, run your first cell, and keep the crash's amounts in a variable and a list. | code card: variable, list, print(sum(...)) | `own_damage.payments` | yes: install, cells, variables, lists |
| 11.2 | Then your first pandas DataFrame: the own-damage claim's five events, one row each. Adding up the paid column gives 16,400, the claim's final cost. | code card: pd.DataFrame of five events | `crash.dataframe` | yes: the code line by line |

38 pages; More info on 25.

## Decisions
1. **d1 Short or long?** (drag). Car repair, Windscreen → Short-tail; Injury, Blood money →
   Long-tail. Wrong-drop hints: repair "quoted, done and paid within weeks"; windscreen "replaced
   in a day"; injury "recovery, lawyers, courts take years"; blood money "often follows a court
   case". Not a guess: 3.2 and 3.3 showed own damage against injury.
2. **d2 31 March 2023** (drag onto Paid · Case reserve · IBNR). 15,000 → case; 1,400 → IBNR;
   117,000 → IBNR. Hints: "nothing paid yet; a handler's written estimate on a known claim";
   "not paid, in no estimate: cost the files do not show"; "no estimate can exist for an
   unreported claim". Not a guess: s2 showed every date and amount; s4 defined the parts.
3. **d3 Which is pure IBNR?** (choice). 117,000 right. 1,400: "reported on 4 March; extra cost
   on a reported claim is IBNER"; 15,000: "in a claim file: a case reserve"; both: "only one
   belongs to an unreported claim". Not a guess: 5.3 and 5.4 defined both.
4. **d4 31 December 2024** (drag). 16,400, 22,000, 30,000 → paid; 58,000 → case; 7,000 → IBNR.
   Each wrong drop names why (settled before the valuation date; a written estimate; in no file).
5. **d5 Spot the error** (choice over lines). Line 4 (ultimate = incurred). Lines 1–2: "copied
   correctly"; line 3: "paid plus case is exactly incurred; look at what was done with it next".
   Not a guess: 5.6 stated the trap.

## Quiz plan (15, all new, `fromEpisode: 1`)
q01 ultimate from paid, case, IBNR (numeric, **bars picture**) · q02 incurred of one claim in
AED (numeric) · q03 IBNR = ultimate − incurred (numeric) · q04 where does this amount belong
(choice, 6 scenarios) · q05 what the reserve is made of (multiSelect) · q06 lifecycle in order
(order) · q07 short-tail or long-tail (choice, 6 claim types) · q08 reporting or settlement
delay in days from random dates (numeric) · q09 spot the error: incurred as ultimate or case
left out (spotError) · q10 paid and case reserve on a valuation date from a claim file, with the
raise before or after the date (table) · q11 harm of too low / too high (choice) · q12 which
payments count by the valuation date (multiSelect) · q13 reserve = case + IBNER + pure IBNR
(numeric, **bars picture**) · q14 incurred against ultimate (choice) · q15 case reserves =
incurred − paid from the small book, random year (numeric, **table picture**).

## Cheat sheet
Lines: ultimate = paid + case + IBNR · incurred = paid + case · IBNR = IBNER + pure IBNR ·
reserve = case + IBNR · lifecycle with its two delays · own damage short-tail, injury long-tail
(every figure as at one valuation date). Terms: reserve, case reserve, IBNR, incurred,
ultimate, valuation date.

## Checks before building
Figures: plug-in `figures_ep01.py` with reconcile tests (every snapshot sums to the same
ultimate; delays; five DataFrame events; the crash is not in the book). Term check clean (only
episode 1 terms). No decision rests on a fact not shown. Nothing spoils the plants: incurred
is not ultimate is planted here and paid off when later stations estimate IBNR.

## Hands on to later episodes
The book of 1.3 is the Tiny Triangle; its rows become accident years and its columns
development ages in episode 2. The crash returns as one of the 2023 claims' transactions.
