/**
 * capstone_world.js — figures and pictures for the capstone: a full reserve review of a real
 * motor book (CAS company 620, private passenger auto liability/medical, US$ thousands),
 * valued at 31 December 1997 and then checked against what actually happened.
 * Figures: bibleFigures.ep15 (tools/bible/figures_ep15.py).
 */

import { bibleFigures } from "../bible/figures.js";
import { triangleDraw } from "../shared/triangle_draw.js";
import { resText, resMoney } from "../shared/reserving_math.js";

/** The capstone figures. */
export const capE = bibleFigures.ep15;
export const capYears = capE.years;
export const capAges = capYears.map((_, i) => 12 * (i + 1));

/** Whole thousands with separators: 70575 → "70,575". */
export function capK(v) {
  const n = Math.round(v);
  return `${n < 0 ? "−" : ""}${Math.abs(n).toLocaleString("en-GB")}`;
}

/** A factor or ratio, 4 dp. */
export function capF(v) { return resText(v, 4); }

/** A percentage from a ratio, 1 dp. */
export function capPct(v) { return `${resText(v * 100, 1)}%`; }

/** The paid (or incurred) triangle drawn small enough for ten years. */
export function capTriangle(ctx, values, title, tone = "paid") {
  return triangleDraw(ctx, ctx.root, {
    x: 300, y: 150, years: capYears, ages: capAges, values, tone, title, unit: "US$ thousands",
    cellW: 112, cellH: 42, size: 17,
  });
}

/** Derived figures, computed here from the script's figures (never typed). */
export const capDerived = {
  low: resMoney(capE.chosen.total - capE.mack_total_se),
  high: resMoney(capE.chosen.total + capE.mack_total_se),
  zCl: resText((capE.actual.future_paid - capE.paid_cl.total) / capE.mack_total_se, 2),
  pctCl: resText(((capE.actual.future_paid - capE.paid_cl.total) / capE.paid_cl.total) * 100, 1),
};
