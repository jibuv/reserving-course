# Data

## CAS Loss Reserving Database (real data)

`ppauto_pos.csv` (private passenger auto) and `comauto_pos.csv` (commercial auto): Schedule P
triangles for US insurers, accident years 1988–1997, ten development years each, **including
the later diagonals that were held back**, so a projection made at 1997 can be checked against
what actually happened (the capstone does this).

- Source: Casualty Actuarial Society, Loss Reserving Data Pulled From NAIC Schedule P
  (Glenn Meyers and Peng Shi), https://www.casact.org/publications-research/research/research-resources/loss-reserving-data-pulled-naic-schedule-p
- Files downloaded 2026-12-13 from https://www.casact.org/sites/default/files/2021-04/ppauto_pos.csv
  and .../comauto_pos.csv.
- **Amounts are in US dollars, thousands** (the course's Tiny Triangle is in AED thousands).
- The ppauto file is Schedule P private passenger auto liability/medical; comauto is commercial auto liability/medical.
- Columns used: `GRCODE`, `GRNAME`, `AccidentYear`, `DevelopmentLag` (1–10 years),
  `CumPaidLoss_B`, `IncurLoss_B`, `EarnedPremNet_B`.
- The course's reference company is GRCODE 620 (private passenger auto), chosen because its
  triangles are complete, positive and steady. Any company can be used in the exercises.

## The Tiny Triangle

`tiny_triangle.json` is written by `tools/notebooks/make_notebooks.py` from the course bible:
the data and every headline figure, so each notebook can check its own results against the
figures shown in the course.
