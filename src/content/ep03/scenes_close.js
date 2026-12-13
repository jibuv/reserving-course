/**
 * scenes_close.js — episode 3, scenes 6 and 7: development curves, and paid-to-incurred
 * ratios as a picture of settlement.
 */

import {
  ep03T, ep03Paid, ep03Incurred, ep03Years, ep03Ages, ep03F, ep03Pct, ep03Lr,
} from "./ep03_world.js";
import { sceneFadeIn, sceneText } from "../shared/scene_draw.js";

const ep03ChartX = (age) => 280 + ((age - 12) / 36) * 780;
const ep03ChartY = (v) => 620 - (v / 240) * 440;
const ep03s6State = { lines: [], hi: null };

/** Axes, gridlines and one line per accident year (each line starts hidden). */
function ep03Curves(ctx) {
  const axes = ctx.el("g", {});
  sceneText(ctx, axes, "Development curves: paid by age", 130, 120, { size: 30 });
  sceneText(ctx, axes, "AED thousands", 130, 150, { cls: "scene-note" });
  [0, 50, 100, 150, 200].forEach((v) => {
    ctx.el("line", { x1: 280, x2: 1060, y1: ep03ChartY(v), y2: ep03ChartY(v), style: "stroke:rgba(255,255,255,0.12);stroke-width:1" }, axes);
    sceneText(ctx, axes, `${v}`, 262, ep03ChartY(v) + 8, { anchor: "end", size: 22 });
  });
  ep03Ages.forEach((a) => sceneText(ctx, axes, `${a}`, ep03ChartX(a), 656, { anchor: "middle", size: 24 }));
  sceneText(ctx, axes, "months", 1090, 656, { cls: "scene-note" });
  return ep03Years.map((year) => {
    const g = ctx.el("g", { style: "opacity:0" });
    const pts = ep03Paid[year].map((v, j) => [ep03ChartX(ep03Ages[j]), ep03ChartY(v)]);
    if (pts.length > 1) ctx.el("polyline", { points: pts.map((p) => p.join(",")).join(" "), style: "fill:none;stroke:var(--tone-paid);stroke-width:3" }, g);
    pts.forEach(([x, y]) => ctx.el("circle", { cx: x, cy: y, r: 7, style: "fill:var(--tone-paid);stroke:var(--colour-deep-water);stroke-width:2" }, g));
    const [lx, ly] = pts[pts.length - 1];
    if (pts.length > 1) sceneText(ctx, g, `AY${year}`, lx + 16, ly - 12, { size: 24 });
    else sceneText(ctx, g, `AY${year}`, lx, ly - 22, { size: 24, anchor: "middle" });
    return g;
  });
}

/** Episode 3, scene 6: development curves. */
export const ep03Scene6 = {
  id: "ep03-s6",
  title: "Development curves",
  kind: "film",
  setup(ctx) { ep03s6State.lines = ep03Curves(ctx); },
  beats: [
    {
      caption: "Plot each row against age and you get its development curve. Paid climbs steeply in the first steps, then flattens as claims settle.",
      more: {
        title: "Reading development curves",
        text: [
          "Each line is one accident year: its cumulative paid at 12, 24, 36 and 48 months. The steep start is the many quick claims; the flat end is the few slow ones still open.",
          `The curves start at different heights because the years differ in size: AY2024 begins at ${ep03Paid["2024"][0]}, AY2021 at ${ep03Paid["2021"][0]}. What matters is the shape. Curves with the same shape at different heights mean the same development; a curve with a different shape is a year that developed differently.`,
        ],
      },
      run: async (ctx) => {
        for (const g of ep03s6State.lines) {
          await sceneFadeIn(ctx, g, 500);
          await ctx.wait(150);
        }
      },
    },
    {
      caption: `Slopes are link ratios in pictures. From 24 to 36 months AY2022 climbs from ${ep03Paid["2022"][1]} to ${ep03Paid["2022"][2]}, AY2021 only from ${ep03Paid["2021"][1]} to ${ep03Paid["2021"][2]}: ${ep03F(ep03Lr(2022, 24))} against ${ep03F(ep03Lr(2021, 24))}.`,
      more: {
        title: "What a curve can and cannot show",
        text: [
          `AY2022's segment from 24 to 36 months rises ${ep03Paid["2022"][2] - ep03Paid["2022"][1]} from ${ep03Paid["2022"][1]}; AY2021's rises ${ep03Paid["2021"][2] - ep03Paid["2021"][1]} from ${ep03Paid["2021"][1]}. Relative to where each started, that is growth of ${ep03Pct(ep03Lr(2022, 24) - 1)} against ${ep03Pct(ep03Lr(2021, 24) - 1)}.`,
          "Curves show rows well. A calendar-year effect is harder to see on them, because it bends every curve at a different age: the same year falls at 24 months for one accident year and 48 for another. That is why the heatmap and its diagonals sit beside the curves.",
        ],
      },
      run: async (ctx) => {
        const g = ctx.el("g", { style: "opacity:0" });
        [2021, 2022].forEach((y) => ctx.el("line", {
          x1: ep03ChartX(24), y1: ep03ChartY(ep03Paid[y][1]), x2: ep03ChartX(36), y2: ep03ChartY(ep03Paid[y][2]),
          style: "stroke:var(--tone-accent);stroke-width:8;stroke-linecap:round;stroke-opacity:0.7",
        }, g));
        await sceneFadeIn(ctx, g, 700);
      },
    },
  ],
};

const ep03Pi = ep03T.paid_to_incurred;
const ep03s7State = { bars: null, notes: null };

/** One bar per year: the incurred track, filled with paid. */
function ep03PiBars(ctx) {
  const g = ctx.el("g", {});
  const notes = ctx.el("g", { style: "opacity:0" });
  sceneText(ctx, g, "Latest paid as a share of latest incurred", 200, 140, { size: 30 });
  sceneText(ctx, g, "outline = incurred (paid + case reserves) · fill = paid", 200, 172, { cls: "scene-note" });
  ep03Years.forEach((year, i) => {
    const y = 220 + i * 100;
    const paid = ep03Paid[year][ep03Paid[year].length - 1];
    const inc = ep03Incurred[year][ep03Incurred[year].length - 1];
    sceneText(ctx, g, `AY${year}`, 280, y + 38, { anchor: "end", size: 28 });
    ctx.el("rect", { x: 300, y, width: 700, height: 56, rx: 6, style: "fill:none;stroke:var(--tone-incurred);stroke-width:3" }, g);
    ctx.el("rect", { x: 300, y, width: 700 * ep03Pi[year], height: 56, rx: 6, style: "fill:var(--tone-paid);fill-opacity:0.85" }, g);
    sceneText(ctx, g, `${paid} ÷ ${inc} = ${ep03F(ep03Pi[year])}`, 1030, y + 38, { size: 28 });
    sceneText(ctx, notes, ep03Pct(ep03Pi[year]), 1330, y + 38, { size: 28, tone: "accent" });
  });
  return { g, notes };
}

/** Episode 3, scene 7: paid-to-incurred. */
export const ep03Scene7 = {
  id: "ep03-s7",
  title: "Paid against incurred",
  kind: "film",
  setup(ctx) {
    const drawn = ep03PiBars(ctx);
    ep03s7State.bars = drawn.g;
    ep03s7State.notes = drawn.notes;
    drawn.g.style.opacity = "0";
  },
  beats: [
    {
      caption: `Divide latest paid by latest incurred: the paid-to-incurred ratio. AY2021: ${ep03Paid["2021"][3]} ÷ ${ep03Incurred["2021"][3]} = ${ep03F(ep03Pi["2021"])}. Almost everything known about it is paid.`,
      run: (ctx) => sceneFadeIn(ctx, ep03s7State.bars, 900),
    },
    {
      caption: `The younger the year, the lower the ratio: AY2024 has paid ${ep03Pct(ep03Pi["2024"])} of what it knows about. The bars are a picture of how far settlement has gone.`,
      more: {
        title: "What the gap is",
        text: [
          `Incurred is paid plus case reserves, so the unfilled part of each bar is the case reserves still open: ${ep03Years.map((y) => `AY${y} ${ep03Incurred[y][ep03Incurred[y].length - 1]} − ${ep03Paid[y][ep03Paid[y].length - 1]} = ${ep03Incurred[y][ep03Incurred[y].length - 1] - ep03Paid[y][ep03Paid[y].length - 1]}`).join("; ")}.`,
          "Older years are nearly settled, so their ratios approach 1. The same ratio can be worked out for every cell, giving a triangle of its own; read down its columns like any other.",
          "If one diagonal's ratios suddenly fall, payments may have slowed or case estimates grown. The ratio tells you where to ask, not which it was.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep03s7State.notes, 700),
    },
  ],
};
