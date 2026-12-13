# Episode 8: Paid versus incurred (The Two Ledgers)

Built on the episode 4 pattern. Figures come from the bible (`incurred_cl`, `paid_cl`, `paid_to_incurred`) and from the plug-in `tools/bible/figures_ep08.py` (`bibleFigures.ep08`).

## Purpose
After this episode the learner can set paid and incurred claims side by side, find the case reserves between them, read the paid-to-incurred ratio triangle, and explain why the two chain ladders disagree (paid 159.90 against incurred-based 147.62, a gap of 12.28). They can compute the effect of a 10% case-reserve strengthening on the latest diagonal, the incurred factors and the IBNR, restate a triangle with a simple Berquist-Sherman adjustment, and say in words what the Munich chain ladder does. In Python they build two aligned triangles, the ratio triangle and a gap-flagging comparison function.

## Outcomes
- Say what paid and incurred each measure, and why paid is objective but slow while incurred is faster but judged.
- Compute case reserves as incurred minus paid; know that only the latest diagonal is still open (AY2021's 4.00 is the plant).
- Read case reserve adequacy, strengthening or weakening, and a change in settlement rate, from the paid-to-incurred ratio.
- Run the chain ladder on incurred: factors 1.3000, 1.0556, 1.0118; CDFs 1.3885, 1.0681, 1.0118; IBNR 91.62 (91.55 at full precision) plus case reserves 56.00 = 147.62.
- Show that strengthening the latest diagonal inflates every incurred factor and double counts.
- Restate older cells (Berquist-Sherman) before projecting; describe the Munich chain ladder as a concept.
- Avoid the two traps: reading a policy change as a rise in claims, and averaging paid and incurred without asking why.

## Colour world
Deep oxblood `#3D1A24` (world `ep08`), rose-copper accent. Data tones as in every episode: paid teal, factors gold, case reserves orange, incurred pink, reserve magenta.

## Terms introduced
case reserve adequacy · case reserve strengthening · settlement rate · paid-to-incurred ratio · Berquist-Sherman · Munich chain ladder. (Earlier terms used: paid, incurred, case reserve, IBNR, chain ladder, age-to-age factor, CDF, link ratio.)

## Scenes and pages

| Page | Caption | What moves | Figures | More info |
|---|---|---|---|---|

## Decisions
1. **d1 What is held today?** Options: 56.00 (right: 4 + 7 + 15 + 30 on the latest diagonal); the sum of every cell of the case triangle (wrong: a case reserve is a balance, older cells are history); the 12-month column total (wrong: each year at its youngest age, not today); 91.62 (wrong: that is the IBNR, not the case reserves). Not a guess: 2.2 showed the balance idea.
2. **d2 Which do you trust?** Prompt: "The projections disagree by 12.28. Which do you trust, and what would you check?" Options: the average 153.76 (wrong: averaging hides the cause, half the error stays in); paid (wrong: cash is objective but old slow factors overstate young years if settlement sped up); incurred (wrong: if case reserves were set lower in 2024 the projection is too low); neither yet, find out what changed in 2024 (right). Not a guess: 4.2 showed the 2024 diagonal out of line.
3. **d3 What happened in the incurred ledger?** Link ratios ending in 2024 rose for incurred, paid unchanged. Right: case reserves were raised. Wrong with hints: claims cost more (paid would move), settlement sped up (paid ratios identical), AY2024 a bad year (one row, not a diagonal).

## Showpiece
Two ledgers side by side; the 5.4 slider sets the policy from 0% to 20% and shows case reserves, every factor and the IBNR rise together (10%: 61.60, 96.13, total 157.73, an unneeded 10.11). 6.x then restates the triangle and the factors fall back (1.2843, 1.0515, 1.0082; total 146.71).

## Quiz plan (15)
New (`fromEpisode: 8`): q01 case reserves total from a latest-diagonal table (numeric, table picture) · q02 paid-to-incurred ratio (numeric) · q03 reading a diagonal shift (multiSelect) · q04 new 12->24 factor after strengthening (numeric) · q05 which projection a change distorts, and which way (choice) · q06 restated incurred cell (numeric) · q07 spot the error in a case-reserve total or a comparison (spotError) · q08 case reserves and incurred rise after a % strengthening (table) · q09 order the Berquist-Sherman steps (order) · q10 which years compare() flags (multiSelect, bars picture).
Review: q11 calendar-year versus accident-year effect (ep 3) · q12 CDF from factors (ep 4) · q13 ultimate with a tail factor (ep 5) · q14 Bornhuetter-Ferguson reserve (ep 6) · q15 Cape Cod ELR (ep 7).

## Cheat sheet
Lines: case reserves = incurred - paid · paid objective but slow, incurred faster but judged · paid-to-incurred = paid / incurred, read down each column · strengthening the latest diagonal inflates every incurred factor · Berquist-Sherman: restated incurred = paid + today's level x case · never average paid and incurred before asking why they differ. Terms: case reserve adequacy, case reserve strengthening, settlement rate, Berquist-Sherman, Munich chain ladder, paid-to-incurred ratio.

## Hands on to later episodes
(None: the Munich chain ladder is shown as a concept only; its formulas are not used later.)

## Checks before building
Figures exist in the bible or the ep08 plug-in; the 91.62 against 91.55 rounding is explained in a More info on page 3.2. Terms: only episodes 1-8.
