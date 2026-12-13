/**
 * scenes_code.js — episode 3, scene 8: the grid in Python: a first function,
 * link_ratios(triangle), by vectorised division, then a line chart and a heatmap.
 */

import { ep03F, ep03Lr, ep03CodeCard } from "./ep03_world.js";
import { sceneFadeIn } from "../shared/scene_draw.js";

const ep03Code1 = [
  "import pandas as pd",
  "",
  "def link_ratios(triangle):",
  "    # each cell divided by the cell before it, every row at once",
  "    later = triangle.iloc[:, 1:].to_numpy()",
  "    earlier = triangle.iloc[:, :-1].to_numpy()",
  "    cols = triangle.columns",
  "    steps = [f\"{a}-{b}\" for a, b in zip(cols[:-1], cols[1:])]",
  "    return pd.DataFrame(later / earlier, index=triangle.index,",
  "                        columns=steps).round(4)",
];
const ep03Code2 = [
  "import matplotlib.pyplot as plt",
  "",
  "ax = paid.T.plot(marker=\"o\")      # one line per accident year",
  "ax.set_xlabel(\"Age (months)\"); ax.set_ylabel(\"Paid, AED thousands\")",
  "",
  "ratios = link_ratios(paid)",
  "excess = ratios - ratios.min()    # minus each column's lowest",
  "fig, ax = plt.subplots()",
  "im = ax.imshow(excess.to_numpy(dtype=float), cmap=\"Blues\", vmin=0, vmax=0.04)",
  "ax.set_xticks(range(len(excess.columns)), excess.columns)",
  "ax.set_yticks(range(len(excess.index)), excess.index)",
  "fig.colorbar(im)",
];
const ep03s8State = { one: null, two: null };

/** Episode 3, scene 8: in Python. */
export const ep03Scene8 = {
  id: "ep03-s8",
  title: "The grid in Python",
  kind: "film",
  setup(ctx) {
    ep03s8State.one = ep03CodeCard(ctx, ep03Code1, { x: 150, y: 120, width: 1300, size: 24 });
    ep03s8State.two = ep03CodeCard(ctx, ep03Code2, { x: 150, y: 90, width: 1300, size: 22 });
  },
  beats: [
    {
      caption: "In the notebook you write your first function, link_ratios(triangle). One division handles every cell at once, and blank cells stay blank.",
      more: {
        title: "The function, line by line",
        text: [
          "The triangle is a pandas DataFrame: one row per accident year, one column per age, empty cells left blank (pandas calls them missing values).",
          "triangle.iloc[:, 1:] is every column but the first: the later cells. triangle.iloc[:, :-1] is every column but the last: the earlier cells. Dividing the two whole tables at once is vectorised division: no loop over cells.",
          "Why to_numpy()? Dividing two DataFrames lines them up by column name, so the 24-month column would be divided by itself. Plain arrays line up by position instead, which pairs each cell with its neighbour. A blank divided by anything stays blank.",
          `The result is rounded to four decimals and labelled 12-24, 24-36, 36-48. On the Tiny Triangle it gives ${ep03F(ep03Lr(2021, 24))} and ${ep03F(ep03Lr(2022, 24))} in the 24-36 column, as by hand.`,
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep03s8State.one, 800),
    },
    {
      caption: "Two pictures in a few lines: paid.T.plot() draws the development curves, and imshow draws the heatmap, shaded by each ratio minus its column's lowest.",
      more: {
        title: "The charts, explained",
        text: [
          "paid.T turns the triangle on its side, so ages run down the index and each accident year becomes a column. A DataFrame's plot() then draws one line per column: one development curve per year.",
          "ratios.min() finds the lowest ratio in each column; subtracting it from the table works column by column. imshow colours each cell by that excess, from 0 to 0.04 as on screen; blank cells are left uncoloured. The colour bar is the legend.",
          "Run both on the illustration triangles in the notebook and the planted diagonal lights up exactly as it did here.",
        ],
      },
      run: async (ctx) => {
        ep03s8State.one.remove();
        await sceneFadeIn(ctx, ep03s8State.two, 800);
      },
    },
  ],
};
