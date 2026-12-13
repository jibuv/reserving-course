/**
 * scenes_columns.js — episode 3, scenes 3 and 4: reading the ratio triangle down its
 * columns (what a stable column means, the planted AY2022 ratio), then heatmaps: the Tiny
 * Triangle's, and the illustration triangle calm and then with something changed.
 */

import {
  ep03Paid, ep03X, ep03RatioGrid, ep03HeatLegend, ep03Outline, ep03F, ep03Pct, ep03Lr, ep03List, ep03Years, ep03Ages,
} from "./ep03_world.js";
import { sceneFadeIn, sceneFadeOut, sceneText, sceneWord } from "../shared/scene_draw.js";
import { resText } from "../shared/reserving_math.js";

const ep03Ratios = ep03X.tiny_ratios;
const ep03Col1 = ep03Years.filter((y) => ep03Paid[y].length > 1).map((y) => ep03Lr(y, 12));
const ep03Low1 = Math.min(...ep03Col1);
const ep03High1 = Math.max(...ep03Col1);

/** The Tiny ratio grid, large, in the middle of the stage. */
function ep03BigGrid(ctx, excess) {
  return ep03RatioGrid(ctx, { years: ep03Years, ages: ep03Ages, ratios: ep03Ratios, excess, x: 520, y: 200, cellW: 190, size: 34, title: "Tiny Triangle: link ratios", unit: "later ÷ earlier, same row" });
}

const ep03s3State = { grid: null, marks: [] };

/** Episode 3, scene 3: what a stable column means. */
export const ep03Scene3 = {
  id: "ep03-s3",
  title: "What a stable column means",
  kind: "film",
  setup(ctx) { ep03s3State.grid = ep03BigGrid(ctx); },
  beats: [
    {
      caption: `Read the ratios down a column. From 12 to 24 months: ${ep03List(ep03Col1.map(ep03F))}. Close together: the three years grew in much the same way.`,
      more: {
        title: "How close is close",
        text: [
          `As growth, the column reads ${ep03List(ep03Col1.map((r) => ep03Pct(r - 1)))}: each year's paid rose by about half between 12 and 24 months. The lowest ratio is ${ep03F(ep03Low1)} and the highest ${ep03F(ep03High1)}, a gap of ${resText(ep03High1 - ep03Low1, 4)}.`,
          "There is no fixed rule for stable. Ask whether the gap is small next to the growth itself, and whether the ratios wander at random or drift in one direction from older years to younger ones. Here the gap is modest and has no direction.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep03s3State.grid.light("col", 0, "accent", 0.22)[0], 700),
    },
    {
      caption: "A stable column is good news: a younger year will probably grow the same way. A scattered column warns that no single number describes every year.",
      more: {
        title: "Why stability matters",
        text: [
          "Reserving uses the older years' growth to estimate the younger years' future. That only works if the growth is a property of the age, the same from year to year.",
          "When a column is stable, the years agree, and any of their ratios tells much the same story. When it is scattered, the years disagree, and you must find out why before trusting any of them. How to turn a column into one number is a question for later; here you only judge how tightly the ratios sit.",
        ],
      },
      run: (ctx) => ctx.wait(500),
    },
    {
      caption: `From 24 to 36 months AY2022's ${ep03F(ep03Lr(2022, 24))} is well above AY2021's ${ep03F(ep03Lr(2021, 24))}: growth of ${ep03Pct(ep03Lr(2022, 24) - 1)} against ${ep03Pct(ep03Lr(2021, 24) - 1)}. Keep this pair in mind.`,
      more: {
        title: "A gap to remember",
        text: [
          `AY2021 grew from ${ep03Paid["2021"][1]} to ${ep03Paid["2021"][2]} in that step; AY2022 from ${ep03Paid["2022"][1]} to ${ep03Paid["2022"][2]}. AY2022's growth is almost twice AY2021's.`,
          "This column has only two years in it, so there is nothing else to compare them with. Whether the gap matters, and how much each year should count, is not settled here. It returns later in the course.",
        ],
      },
      run: async (ctx) => {
        ep03s3State.grid.clearLights();
        const g = ctx.el("g", {});
        [2021, 2022].forEach((y, i) => sceneText(ctx, g, `AY${y}: +${ep03Pct(ep03Lr(y, 24) - 1)}`, 1130, 250 + i * 74, { size: 28, tone: "accent" }));
        ep03s3State.marks = [...ep03Outline(ctx, ep03s3State.grid, [[2021, 1], [2022, 1]], "accent"), g];
        await Promise.all(ep03s3State.marks.map((s) => sceneFadeIn(ctx, s, 700)));
      },
    },
    {
      caption: `Ratios fall with age: ${ep03F(ep03Lr(2021, 12))} in the first step for AY2021, ${ep03F(ep03Lr(2021, 36))} by the last. Most paying happens early; later steps add little.`,
      more: {
        title: "Ratios fall towards 1",
        text: [
          `Along AY2021's row the ratios are ${ep03List(ep03Ages.slice(0, 3).map((a) => ep03F(ep03Lr(2021, a))))}: growth of ${ep03List(ep03Ages.slice(0, 3).map((a) => ep03Pct(ep03Lr(2021, a) - 1)))}.`,
          "Each step adds less because fewer claims are still open. Once every claim is settled nothing more is paid, and the ratio is exactly 1. How fast a column's ratios fall towards 1 tells you how quickly a line of business settles: motor own damage within months, injury claims over years.",
        ],
      },
      run: async (ctx) => {
        ep03s3State.grid.clearLights();
        ep03s3State.marks.forEach((m) => m.remove());
        await sceneFadeIn(ctx, ep03s3State.grid.light("row", 2021, "accent", 0.2)[0], 700);
      },
    },
  ],
};

const ep03s4State = { tiny: null, big: null, legend: null };
const ep03Tx = ep03X.tiny_excess;

/** The illustration grid for one version, shaded. */
export function ep03IllusGrid(ctx, version) {
  const v = ep03X[version];
  const grid = ep03RatioGrid(ctx, { years: ep03X.years, ages: ep03X.ages, ratios: v.ratios, excess: v.excess, x: 360, y: 190, cellW: 150, cellH: 66, size: 26, title: "Illustration: a larger motor triangle", unit: "link ratios, shaded within each column" });
  grid.shade();
  return grid;
}

/** Episode 3, scene 4: heatmaps. */
export const ep03Scene4 = {
  id: "ep03-s4",
  title: "Heatmaps",
  kind: "film",
  setup(ctx) {
    ep03s4State.tiny = ep03BigGrid(ctx, ep03Tx);
    ep03s4State.legend = ep03HeatLegend(ctx, 1210, 220);
  },
  beats: [
    {
      caption: `Shade each ratio by how much faster its row grew than the slowest in its column: a heatmap. AY2022's ${ep03F(ep03Lr(2022, 12))} stays dark; its ${ep03F(ep03Lr(2022, 24))} glows.`,
      more: {
        title: "How the shading is worked out",
        text: [
          `Within each column, subtract the lowest ratio. 12→24: the lowest is ${ep03F(ep03Low1)}, so the shades are ${ep03List(ep03Col1.map((r) => resText(r - ep03Low1, 4)))}. 24→36: ${ep03F(ep03Lr(2022, 24))} − ${ep03F(ep03Lr(2021, 24))} = ${resText(ep03Tx["2022"][1], 4)}.`,
          "A difference of 0.04 is 4 points of extra growth; anything at or above that is fully bright. The shading compares years within a column, because comparing across columns would only repeat that early ratios are bigger than late ones.",
          "A heatmap does not replace the numbers. It tells your eye where to look first.",
        ],
      },
      run: (ctx) => Promise.all(ep03s4State.tiny.shade().map((s) => sceneFadeIn(ctx, s, 800))),
    },
    {
      caption: `Real books are bigger. This illustration has ${sceneWord(ep03X.years.length)} accident years and ages to ${ep03X.ages[ep03X.ages.length - 1]} months. Shaded the same way, it shows only a faint shimmer: ordinary noise.`,
      more: {
        title: "The illustration triangle",
        text: [
          `This is not the Tiny Triangle. It is a made-up motor triangle of the same kind, AED thousands, accident years ${ep03X.years[0]} to ${ep03X.years[ep03X.years.length - 1]}, built so that each column is calm.`,
          `The largest shade in it is ${resText(Math.max(...Object.values(ep03X.normal.excess).flat()), 4)}, about one point of extra growth. Real years never grow identically; a little shimmer is what calm looks like.`,
        ],
      },
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep03s4State.tiny.group, 400);
        ep03s4State.tiny.group.remove();
        ep03s4State.big = ep03IllusGrid(ctx, "normal");
        await sceneFadeIn(ctx, ep03s4State.big.group, 800);
      },
    },
    {
      caption: "Now the same book with one thing changed. Several cells glow. Before naming a cause, ask which line through the grid joins them.",
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep03s4State.big.group, 400);
        ep03s4State.big.group.remove();
        ep03s4State.big = ep03IllusGrid(ctx, "diagonal");
        await sceneFadeIn(ctx, ep03s4State.big.group, 800);
      },
    },
  ],
};
