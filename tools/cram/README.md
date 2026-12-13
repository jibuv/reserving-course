# Cram sheet generator

Builds `Motor_Reserving_Cram_Sheet.docx` (about 32 pages: one chapter per episode, a capstone
chapter and a formula sheet) from the course itself, so its numbers and wording always match.
Needs Python 3 with Pillow and Node with the `docx` package. The layout library `lib.cjs` is
shared with the motor pricing course's cram sheet (plus code, outcomes and sheet-line helpers).

```
cd tools/cram
node export_sheets.mjs sheets.json                      # each episode's sheet lines, terms, outcomes
python3 charts.py ../../design/bible-figures.json .     # the charts
node build.cjs ../../design/bible-figures.json ../../Motor_Reserving_Cram_Sheet.docx
```

Chapter texts are in `chapters_a.cjs` (episodes 1–5), `chapters_b.cjs` (6–10) and
`chapters_c.cjs` (11–14 and the capstone); every figure in them is read from the bible.
If `docx` is installed globally, run `build.cjs` with `NODE_PATH=$(npm root -g)`.
