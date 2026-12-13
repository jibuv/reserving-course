/**
 * scenes_select.js — episode 5, scenes 1 and 2: a larger (illustrative) triangle whose
 * 12→24 link ratios hold one outlier with a known cause, and four ways to average them.
 */

import { ep05Sel, ep05Step1, ep05Big, ep05IllTriangle, ep05F, ep05Ratios, ep05List } from "./ep05_world.js";
import { sceneFadeIn, sceneText } from "../shared/scene_draw.js";

const ep05s1Rows = ep05Ratios(ep05Step1);
const ep05s1Others = ep05s1Rows.filter((r) => r.year !== ep05Big.year).map((r) => r.r);
const ep05s1State = { tri: null, panel: null };

/**
 * The 12→24 link ratios as a list, one row per year; returns the rows for lighting.
 *
 * @param {Object} ctx Scene context.
 * @param {{x: number, y: number, gap?: number}} at Top-left.
 * @returns {{g: Element, rows: Map<number, Element>}} The panel.
 */
export function ep05RatioPanel(ctx, at) {
  const g = ctx.el("g", {});
  const rows = new Map();
  const gap = at.gap || 56;
  sceneText(ctx, g, "Link ratio, 12 → 24", at.x, at.y, { size: 26 });
  ep05s1Rows.forEach((r, i) => {
    const row = ctx.el("g", {}, g);
    const tone = r.year === ep05Big.year ? "accent" : "factor";
    sceneText(ctx, row, `AY${r.year}`, at.x, at.y + 54 + i * gap, { size: 26 });
    sceneText(ctx, row, ep05F(r.r), at.x + 270, at.y + 54 + i * gap, { anchor: "end", size: 30, tone });
    rows.set(r.year, row);
  });
  return { g, rows };
}

/** Episode 5, scene 1: a bigger triangle and an outlier. */
export const ep05Scene1 = {
  id: "ep05-s1",
  title: "A point that stands apart",
  kind: "film",
  setup(ctx) {
    ep05s1State.tri = ep05IllTriangle(ctx);
    ep05s1State.tri.group.style.opacity = "0";
    ep05s1State.panel = ep05RatioPanel(ctx, { x: 1180, y: 190, gap: 58 });
    ep05s1State.panel.g.style.opacity = "0";
  },
  beats: [
    {
      caption: "Choosing between averages needs more years than the Tiny Triangle has. So here is a larger motor book, an illustration: seven accident years, in AED thousands.",
      run: (ctx) => sceneFadeIn(ctx, ep05s1State.tri.group, 900),
    },
    {
      caption: `Its link ratios from 12 to 24 months: five sit between ${ep05F(Math.min(...ep05s1Others))} and ${ep05F(Math.max(...ep05s1Others))}. AY${ep05Big.year}'s is ${ep05F(ep05Step1.ratios[`${ep05Big.year}`])}.`,
      run: async (ctx) => {
        const cells = ep05Step1.years.flatMap((y) => [[y, 0], [y, 1]]);
        await Promise.all([
          ...ep05s1State.tri.light("cells", cells, "factor", 0.16).map((s) => sceneFadeIn(ctx, s, 600)),
          sceneFadeIn(ctx, ep05s1State.panel.g, 700),
        ]);
      },
    },
    {
      caption: `The claims file explains it: AY${ep05Big.year} holds ${ep05Big.cause}. A point far from the rest is an outlier.`,
      more: {
        title: "An outlier and its cause",
        text: [
          `AY${ep05Big.year} paid ${ep05Sel.paid[`${ep05Big.year}`][0]} in its first year and ${ep05Sel.paid[`${ep05Big.year}`][1]} by 24 months. Without the one claim of ${ep05Big.amount}, it would have been ${ep05Big.without}: ${ep05Big.without} ÷ ${ep05Sel.paid[`${ep05Big.year}`][0]} = ${ep05F(ep05Big.as_if_ratio)}, right among the other years.`,
          "An outlier is a link ratio far from the others. Common causes: one unusually large claim, a one-off event such as a hailstorm or a flood, a data error, or a change in how claims are handled or paid.",
          "The first three are one-offs: they will not repeat in the same way, so they should not shape every future year's factor. A change in handling is different: it is a new pattern, and the newest years show it best.",
        ],
      },
      run: async (ctx) => {
        const shapes = ep05s1State.tri.light("cell", [ep05Big.year, 1], "accent", 0.45);
        await sceneFadeIn(ctx, shapes[0], 700);
      },
    },
  ],
};

const ep05s2State = { panel: null, rows: [] };
const ep05Trim = ep05Step1.trimmed;
const ep05Kept = ep05s1Rows.filter((r) => r.year !== ep05Big.year);
const ep05Plus = (list) => list.map(ep05F).join(" + ");

/** The four averages, each with the years it uses. */
export const ep05Averages = [
  { id: "all", name: "All six years", value: ep05Step1.all_simple, years: ep05Step1.years, sum: `${ep05F(ep05Sel.sum_12_24)} ÷ ${ep05Step1.years.length}` },
  { id: "latest", name: "Latest three years", value: ep05Step1.latest3.f, years: ep05Step1.latest3.years, sum: `(${ep05Plus(ep05Step1.latest3.years.map((y) => ep05Step1.ratios[`${y}`]))}) ÷ 3` },
  { id: "trim", name: "Without highest and lowest", value: ep05Trim.f, years: ep05s1Rows.filter((r) => r.r !== ep05Trim.high && r.r !== ep05Trim.low).map((r) => r.year), sum: `(${ep05Plus(ep05Trim.kept)}) ÷ ${ep05Trim.kept.length}` },
  { id: "excl", name: `Without AY${ep05Big.year}, cause recorded`, value: ep05Step1.selected, years: ep05Kept.map((r) => r.year), sum: `(${ep05Plus(ep05Kept.map((r) => r.r))}) ÷ ${ep05Kept.length}` },
];

/** Show which years an average uses: the others dim. */
function ep05Use(years) {
  ep05s2State.panel.rows.forEach((row, year) => { row.style.opacity = years.includes(year) ? "1" : "0.28"; });
}

/** Draw the averages' rows (hidden). */
function ep05s2Rows(ctx) {
  return ep05Averages.map((a, i) => {
    const g = ctx.el("g", { style: "opacity:0" });
    const y = 210 + i * 112;
    sceneText(ctx, g, `${a.name}: ${ep05F(a.value)}`, 600, y, { size: 30, tone: a.id === "excl" ? "right" : "factor" });
    sceneText(ctx, g, `${a.sum} = ${ep05F(a.value)}`, 600, y + 42, { size: 24 });
    return g;
  });
}

/** One beat per average: light its years and show its row. */
function ep05AverageBeat(i) {
  return async (ctx) => {
    ep05Use(ep05Averages[i].years);
    await sceneFadeIn(ctx, ep05s2State.rows[i], 700);
  };
}

/** Episode 5, scene 2: four ways to average. */
export const ep05Scene2 = {
  id: "ep05-s2",
  title: "Four ways to average",
  kind: "film",
  setup(ctx) {
    ep05s2State.panel = ep05RatioPanel(ctx, { x: 160, y: 170, gap: 60 });
    ep05s2State.rows = ep05s2Rows(ctx);
  },
  beats: [
    {
      caption: `All six years, simply averaged: ${ep05F(ep05Step1.all_simple)}. The volume-weighted factor, ${ep05F(ep05Step1.weighted.f)}, is pulled up too: one claim moves both.`,
      more: {
        title: "The all-years averages",
        text: [
          `Simple average: (${ep05Plus(ep05s1Rows.map((r) => r.r))}) ÷ 6 = ${ep05F(ep05Sel.sum_12_24)} ÷ 6 = ${ep05F(ep05Step1.all_simple)}.`,
          `Volume-weighted: the 24-month column over the 12-month column for the same years, ${ep05Step1.weighted.num} ÷ ${ep05Step1.weighted.den} = ${ep05F(ep05Step1.weighted.f)}.`,
          `Both sit well above the five ordinary years, because AY${ep05Big.year}'s ${ep05F(ep05Step1.ratios[`${ep05Big.year}`])} is in both. An all-years average is right when every year is a fair sample of the future: no outliers with a known cause, no change in the pattern.`,
        ],
      },
      run: ep05AverageBeat(0),
    },
    {
      caption: `The latest three years: ${ep05F(ep05Step1.latest3.f)}. Use this when something has changed, such as claims being paid faster, so older years no longer describe the future.`,
      more: {
        title: "When the latest years are justified",
        text: [
          `Latest three: (${ep05Plus(ep05Step1.latest3.years.map((y) => ep05Step1.ratios[`${y}`]))}) ÷ 3 = ${ep05F(ep05Step1.latest3.f)}.`,
          "Averaging only recent years is right when the pattern has moved: a new claims system that pays faster, a new mix of business, a change in the law on injury awards. The old years then describe a book that no longer exists.",
          `The cost is fewer points, so one odd year moves the average more. Here it leaves out AY${ep05Big.year} only by luck: it is not among the latest three.`,
        ],
      },
      run: ep05AverageBeat(1),
    },
    {
      caption: `Leave out the highest and the lowest: ${ep05F(ep05Trim.f)}. A mechanical rule that blunts any single extreme, but it needs enough years and drops a normal one too.`,
      more: {
        title: "Excluding the highest and lowest",
        text: [
          `Highest ${ep05F(ep05Trim.high)} and lowest ${ep05F(ep05Trim.low)} go; the middle ${ep05Trim.kept.length} remain: (${ep05Plus(ep05Trim.kept)}) ÷ ${ep05Trim.kept.length} = ${ep05F(ep05Trim.f)}.`,
          "It needs no judgement about causes, which makes it quick and hard to bias. But with four or fewer ratios it leaves too little, and it always removes one low point as well, even when that point is perfectly ordinary.",
        ],
      },
      run: ep05AverageBeat(2),
    },
    {
      caption: `Leave out only AY${ep05Big.year}, because of its known cause: ${ep05F(ep05Step1.selected)}. Every ordinary year stays in, and the reason can be written down.`,
      more: {
        title: "Excluding a point for a stated cause",
        text: [
          `${ep05List(ep05Kept.map((r) => `AY${r.year}`))} stay: (${ep05Plus(ep05Kept.map((r) => r.r))}) ÷ ${ep05Kept.length} = ${ep05F(ep05Step1.selected)}.`,
          `The big claim does not disappear: it is real money. It is already in AY${ep05Big.year}'s paid amounts, so its cost is counted. What is removed is its effect on the pattern applied to other years. Its value without the claim, ${ep05F(ep05Big.as_if_ratio)}, shows it behaved like the rest otherwise.`,
        ],
      },
      run: ep05AverageBeat(3),
    },
  ],
};
