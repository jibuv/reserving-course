/**
 * scenes_record.js — episode 5, scenes 3 and 4: the selected factors with a record of every
 * choice (and what the choice is worth), then back to the Tiny Triangle, whose development
 * does not stop at its last age: the tail factor and where one comes from.
 */

import { ep05T, ep05Sel, ep05Big, ep05Cl, ep05X, ep05Tiny, ep05Equation, ep05F, ep05M } from "./ep05_world.js";
import { sceneFadeIn, sceneText } from "../shared/scene_draw.js";

/** A short note for a step's line in the record. @param {Object} step @param {number} j @returns {string} */
export function ep05Note(step, j) {
  const parts = [];
  if (step.excluded.length) parts.push(j === 0 ? `AY${ep05Big.year} out: big claim of ${ep05Big.amount}` : `AY${ep05Big.year} out (same claim)`);
  if (j === ep05Sel.no_cause.step) parts.push(`AY${ep05Sel.no_cause.year} kept: no cause`);
  if (!parts.length) parts.push(step.years.length > 1 ? "all years" : "one year only");
  return parts.join("; ");
}

const ep05s3State = { table: null, worth: null };
const ep05A24 = ep05Sel.ay2024;

/** The record of choices as a table. */
function ep05s3Table(ctx) {
  const g = ctx.el("g", { style: "opacity:0" });
  sceneText(ctx, g, "Selected factors and the record of choices (illustration)", 110, 120, { size: 30 });
  const head = [["Step", 110, "start"], ["Selected", 400, "end"], ["Years used", 440, "start"], ["Why", 840, "start"]];
  head.forEach(([t, x, anchor]) => sceneText(ctx, g, t, x, 180, { size: 22, anchor, cls: "scene-note" }));
  ep05Sel.steps.forEach((s, j) => {
    const y = 232 + j * 60;
    const kept = s.years.filter((year) => !s.excluded.includes(year));
    sceneText(ctx, g, `${s.from}→${s.to}`, 110, y, { size: 26 });
    sceneText(ctx, g, ep05F(s.selected), 400, y, { size: 28, anchor: "end", tone: "factor" });
    sceneText(ctx, g, kept.join(", "), 440, y, { size: 22 });
    sceneText(ctx, g, ep05Note(s, j), 840, y, { size: 22, tone: s.excluded.length ? "accent" : undefined });
  });
  return g;
}

/** Episode 5, scene 3: the selected factor and its record. */
export const ep05Scene3 = {
  id: "ep05-s3",
  title: "The selected factor and its record",
  kind: "film",
  setup(ctx) {
    ep05s3State.table = ep05s3Table(ctx);
    ep05s3State.worth = ctx.el("g", {});
  },
  beats: [
    {
      caption: "The factor you decide to use at each step is the selected factor. Beside it, write down which years you used and why any were left out.",
      more: {
        title: "Why the record matters",
        text: [
          `The same claim of ${ep05Big.amount} sits in AY${ep05Big.year}'s paid amounts from 24 months on. It inflates the value each later ratio divides by, so AY${ep05Big.year}'s later ratios are pushed down: from 24 to 36 months it is ${ep05F(ep05Sel.steps[1].ratios[`${ep05Big.year}`])} against about ${ep05F(ep05Sel.steps[1].selected)} for the rest. One cause, recorded once, explains every step where the year is left out.`,
          "A reviewer, an auditor, or you next year must be able to see what was chosen and why. A factor with no record cannot be checked, and an exclusion with no reason looks like a thumb on the scale.",
          `Each selected factor here is the simple average of the years kept. Where only one or two years reach a step, there is nothing to choose: ${ep05F(ep05Sel.steps[5].selected)} from 72 to 84 months rests on AY2018 alone.`,
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep05s3State.table, 900),
    },
    {
      caption: `The choice matters. Selected factors give AY2024 an ultimate of ${ep05M(ep05A24.ult_selected)}; plain all-years averages would give ${ep05M(ep05A24.ult_all_simple)}, ${ep05M(ep05A24.difference)} more.`,
      more: {
        title: "What the choice is worth",
        text: [
          `Multiplying the selected factors from 12 months to the end gives a CDF of ${ep05F(ep05Sel.cdf_selected[0])}. The all-years simple averages give ${ep05F(ep05Sel.cdf_all_simple[0])}.`,
          `AY2024 has paid ${ep05A24.latest}. Selected: ${ep05A24.latest} × ${ep05F(ep05Sel.cdf_selected[0])} = ${ep05M(ep05A24.ult_selected)}. All years: ${ep05A24.latest} × ${ep05F(ep05Sel.cdf_all_simple[0])} = ${ep05M(ep05A24.ult_all_simple)}. The difference, ${ep05M(ep05A24.difference)}, is a reserve the book would hold because of one claim in another year.`,
        ],
      },
      run: async (ctx) => {
        ep05s3State.worth.replaceChildren();
        sceneText(ctx, ep05s3State.worth, "Selected factors", 110, 600, { size: 28 });
        sceneText(ctx, ep05s3State.worth, "All-years averages", 110, 656, { size: 28 });
        await ep05Equation(ctx, [[`${ep05A24.latest}`, "paid"], "×", [ep05F(ep05Sel.cdf_selected[0]), "factor"], "=", [ep05M(ep05A24.ult_selected), "ultimate"]], { x: 400, y: 606, size: 34, parent: ep05s3State.worth });
        await ep05Equation(ctx, [[`${ep05A24.latest}`, "paid"], "×", [ep05F(ep05Sel.cdf_all_simple[0]), "factor"], "=", [ep05M(ep05A24.ult_all_simple), "ultimate"]], { x: 400, y: 662, size: 34, parent: ep05s3State.worth });
      },
    },
  ],
};

const ep05s4State = { tri: null, cdf: null, open: null, sources: null };
const ep05Inc21 = ep05T.data.incurred["2021"];
const ep05Paid21 = ep05T.data.paid["2021"];
const ep05Case21 = ep05T.incurred_cl.case_reserves["2021"];

/** The three sources of a tail, on the right. */
function ep05s4Sources(ctx) {
  const g = ctx.el("g", { style: "opacity:0" });
  sceneText(ctx, g, "Where a tail comes from", 1070, 200, { size: 28, tone: "accent" });
  const lines = [
    ["1. Fit a curve to the factors", "and follow it past the edge"],
    ["2. A benchmark: older or", "industry triangles"],
    ["3. Incurred ÷ paid, AY2021:", `${ep05Inc21[3]} ÷ ${ep05Paid21[3]} = ${ep05F(ep05X.effect.ay2021_incurred_to_paid)}`],
  ];
  lines.forEach(([a, b], i) => {
    sceneText(ctx, g, a, 1070, 262 + i * 96, { size: 26 });
    if (b) sceneText(ctx, g, b, 1104, 298 + i * 96, { size: 26, tone: i === 2 ? "incurred" : undefined });
  });
  return g;
}

/** Episode 5, scene 4: past the edge. */
export const ep05Scene4 = {
  id: "ep05-s4",
  title: "Past the edge",
  kind: "film",
  setup(ctx) {
    ep05s4State.tri = ep05Tiny(ctx, { cellW: 150 });
    const cdf = ctx.el("g", { style: "opacity:0" });
    sceneText(ctx, cdf, "CDF", 306, 518, { anchor: "end", tone: "factor", size: 28 });
    ep05T.ages.forEach((a, j) => sceneText(ctx, cdf, ep05F(ep05Cl.cdf[`${a}`]), 330 + j * 150 + 75, 518, { anchor: "middle", tone: "factor", size: 30 }));
    ep05s4State.cdf = cdf;
    const open = ctx.el("g", { style: "opacity:0" });
    sceneText(ctx, open, `AY2021: incurred ${ep05Inc21[3]} − paid ${ep05Paid21[3]} = ${ep05M(ep05Case21)} of case reserves still open`, 180, 610, { size: 28, tone: "case" });
    ep05s4State.open = open;
    ep05s4State.sources = ep05s4Sources(ctx);
  },
  beats: [
    {
      caption: `Back to the Tiny Triangle. Its last factor runs from 36 to 48 months, so the CDF at 48 months is ${ep05F(ep05Cl.cdf["48"])}: it assumes nothing more is paid after four years.`,
      run: (ctx) => sceneFadeIn(ctx, ep05s4State.cdf, 800),
    },
    {
      caption: `Yet AY2021 still has ${ep05M(ep05Case21)} of case reserves open. Development goes on past the last age, and a tail factor covers it: from 48 months to ultimate.`,
      more: {
        title: "Why development continues",
        text: [
          "Own-damage claims on a car are repaired and paid within months. Injury claims are not: treatment goes on, liability can be disputed, and a court award or blood money can take years. On a motor book the injury claims make the tail.",
          `The paid chain ladder in The Ladder gave AY2021 a reserve of 0, because the triangle stops at 48 months and the CDF there is 1. The claims handlers disagree: they still hold ${ep05M(ep05Case21)} on open claims.`,
          "The tail factor is the CDF from the oldest age in the triangle to ultimate. A long-tail line needs one most; a short-tail line may manage with a tail close to 1.",
        ],
      },
      run: async (ctx) => {
        await Promise.all([sceneFadeIn(ctx, ep05s4State.tri.light("row", 2021, "case", 0.22)[0], 700), sceneFadeIn(ctx, ep05s4State.open, 700)]);
      },
    },
    {
      caption: "A tail can come from three places: a curve fitted to the factors you have, a benchmark from longer triangles, or how far incurred runs ahead of paid.",
      more: {
        title: "Three sources of a tail",
        text: [
          "Curve fitting: the factors shrink towards 1 as the ages rise. Fit a smooth curve to that shrinking and follow it past the last age. This is the main tool of this episode.",
          "Benchmarks: an older part of the company's own data with more ages, or published industry triangles for a similar line. Useful, but someone else's book may not develop like yours.",
          `Incurred to paid: incurred already includes the claims handlers' estimates of what is still to come on known claims. For AY2021, ${ep05Inc21[3]} ÷ ${ep05Paid21[3]} = ${ep05F(ep05X.effect.ay2021_incurred_to_paid)}: paid has at least that much further to grow, before any IBNR.`,
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep05s4State.sources, 800),
    },
  ],
};
