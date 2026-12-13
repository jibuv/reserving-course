# Cram sheet generator

Builds `Motor_Reserving_Cram_Sheet.docx` (10 pages) from the course's figures, so its numbers
always match the course. Needs Python 3 with Pillow and Node with the `docx` package. The layout
library `lib.cjs` is shared with the motor pricing course's cram sheet.

```
cd tools/cram
python3 charts.py ../../design/bible-figures.json .
node build.cjs ../../design/bible-figures.json ../../Motor_Reserving_Cram_Sheet.docx
```
