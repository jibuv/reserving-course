# Visual design plan

Version 1, 2026-12-13. Applies to every episode. Builds on the kit's standing decisions
(`COURSE-DESIGN.md` Part 1) and the worked example in `reference/worked-examples/`.

## Layout

The stage is 1600 × 900 units. Artwork stays above y = 680; the caption sits below it and the
slim bar at the bottom. Nothing is drawn over the picture. Decision points use the engine's
freeze-frame look. The home screen is the journey map (`src/content/course/stations.js`):
two rows of seven stations on six coloured lines, labels alternating above and below.

## Colour: data colours are the same in every episode

The learner meets paid, case reserves, IBNR and ultimates in every episode, so their colours
never change (`src/interfaces/styles/worlds.css`). Every coloured element also has a text label.

| Tone | Hex | Always means |
|---|---|---|
| `--tone-paid` | `#3DDBB5` | paid claims |
| `--tone-case` | `#FF9F6B` | case reserves |
| `--tone-incurred` | `#FFB3C7` | incurred (paid + case) |
| `--tone-ibnr` | `#B79CFF` | IBNR |
| `--tone-reserve` | `#F28CE0` | the total reserve still to pay |
| `--tone-ultimate` | `#7FC8FF` | the ultimate |
| `--tone-premium` | `#E8D9A8` | premium and the prior loss ratio |
| `--tone-factor` | `#FFC23D` | development factors and CDFs |
| `--tone-right` / `--tone-wrong` | `#C8F25A` / `#FF4F6D` | right and wrong answers only |

## Colour worlds (background and accent per episode)

| Ep | Background | Accent | Motif |
|---|---|---|---|
| 1 | `#1E2433` night asphalt | `#FFB547` hazard amber | the road, the crash, a timeline |
| 2 | `#0F3D33` ledger green | `#7FE0B5` | index cards dropping into a grid |
| 3 | `#1F1D4F` graph-paper indigo | `#9DB4FF` | rows, columns, diagonals lighting up |
| 4 | `#0E4A52` deep teal | `#FFC23D` ladder gold | rungs climbed one factor at a time |
| 5 | `#2E1F47` dusk violet | `#FF9F6B` | a horizon past the triangle's edge |
| 6 | `#13294B` navy | `#6FD3FF` compass cyan | a needle between data and prior |
| 7 | `#0D3B57` sea blue | `#F7D774` sand | premium bars shrinking like a tide |
| 8 | `#3D1A24` oxblood | `#F2B5A0` | two ledgers side by side |
| 9 | `#1C3A24` forest | `#D8F07A` | price tags, coins, stretching diagonals |
| 10 | `#2A3540` slate | `#B8D0E0` | fog over the young years |
| 11 | `#24133F` midnight purple | `#E69CFF` | flickering pseudo-triangles, a histogram |
| 12 | `#3A2A14` walnut | `#FFD27A` brass | coins travelling back to today |
| 13 | `#0E3A46` clinic blue-green | `#7FF0D8` | a dashboard filling up |
| 14 | `#262626` graphite | `#FF7A45` spark orange | repair tickets on a workbench |

## Type

System fonts only (`tokens.css`): Georgia for captions and titles; the system sans for
figures. Triangle cells use the figure font at 30–34 px; never below 22 px on the stage.

## The triangle on screen

One shared drawing (`src/content/shared/triangle_draw.js`) shows every triangle the same way:
accident years down the left, ages across the top, the unit ("AED thousands") under the title,
observed cells solid, projected cells outlined in the factor or ultimate tone. It can light a
row, a column, a diagonal or one cell, and fill a cell with a counting number. Episodes reuse it
so the learner always reads a triangle the same way.

## Motion

Movement explains: cells fill as they are computed, factors climb, bars shrink. Each page has
one main movement (≤ 1.5 s), then holds. Reduced motion and step mode are respected by the
engine's helpers; beats draw only through `ctx` so pages rebuild when the learner goes back.
