/**
 * ep05_world.js — shared pictures and figures for episode 5 (The Horizon): the Tiny
 * Triangle's tail figures and episode 5's own figures from the course bible (an illustrative
 * seven-year triangle for choosing factors; the least-squares working behind the tail), the
 * triangles drawn the course's way, an equation built term by term, and the log-scale chart.
 */

import { bibleFigures } from "../bible/figures.js";
import { triangleDraw } from "../shared/triangle_draw.js";
import { resText } from "../shared/reserving_math.js";
import { formulaDraw } from "../../interfaces/formula/formula_draw.js";
import { fNum, fOp, fRow, fText } from "../../domain/formula/formula_nodes.js";
import { formulaSteps } from "../shared/formula_steps.js";
import { sceneText } from "../shared/scene_draw.js";

/** The Tiny Triangle (course bible) and episode 5's own figures. */
export const ep05T = bibleFigures.tiny;
export const ep05X = bibleFigures.ep05;
export const ep05Sel = ep05X.selection;
export const ep05Ls = ep05X.least_squares;
export const ep05Tail = ep05T.tail;
export const ep05Effect = ep05X.effect;
export const ep05Cl = ep05T.paid_cl;
export const ep05Step1 = ep05Sel.steps[0];
export const ep05Big = ep05Sel.big_claim;

/** A factor as text, 4 dp. @param {number} v @returns {string} */
export function ep05F(v) { return resText(v, 4); }

/** An amount as text, 2 dp. @param {number} v @returns {string} */
export function ep05M(v) { return resText(v, 2); }

/** A logarithm in the working, 6 dp. @param {number} v @returns {string} */
export function ep05L(v) { return resText(v, 6); }

/** "a, b and c" from a list. @param {string[]} items @returns {string} */
export function ep05List(items) {
  return items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}

/** The years of a step, and their shown ratios. @param {Object} step @returns {{year: number, r: number}[]} */
export function ep05Ratios(step) { return step.years.map((year) => ({ year, r: step.ratios[`${year}`] })); }

/**
 * Draw the illustrative seven-year paid triangle (labelled as an illustration).
 *
 * @param {Object} ctx Scene context.
 * @param {{x?: number, y?: number}} [opts] Where.
 * @returns {Object} The triangle drawing.
 */
export function ep05IllTriangle(ctx, opts = {}) {
  const x = opts.x || 230;
  const y = opts.y || 180;
  const tri = triangleDraw(ctx, ctx.root, {
    x, y, years: ep05Sel.years, ages: ep05Sel.ages, values: ep05Sel.paid, tone: "paid",
    title: "Paid claims, cumulative (illustration)", unit: "AED thousands · a larger motor book, not the Tiny Triangle",
    cellW: 112, cellH: 56, size: 24,
  });
  return tri;
}

/**
 * Draw the Tiny Triangle's paid claims.
 *
 * @param {Object} ctx Scene context.
 * @param {{x?: number, y?: number, cellW?: number}} [opts] Where.
 * @returns {Object} The triangle drawing.
 */
export function ep05Tiny(ctx, opts = {}) {
  return triangleDraw(ctx, ctx.root, {
    x: opts.x || 330, y: opts.y || 180, years: ep05T.years, ages: ep05T.ages, values: ep05T.data.paid,
    tone: "paid", title: "The Tiny Triangle: paid claims, cumulative", unit: "AED thousands", cellW: opts.cellW,
  });
}

/**
 * Draw an equation from pieces and build it term by term.
 * A piece is a string (an operator if it is one of × ÷ = + − ( )) or [text, tone].
 *
 * @param {Object} ctx Scene context.
 * @param {Array<string|Array<string>>} pieces The terms, in order.
 * @param {{x: number, y: number, size?: number, align?: string, instant?: boolean, parent?: Element}} at Where.
 * @returns {Promise<Object>} The drawing.
 */
export async function ep05Equation(ctx, pieces, at) {
  const ops = new Set(["×", "÷", "=", "+", "−", "(", ")", "≈"]);
  const ids = [];
  const items = pieces.map((piece, i) => {
    const id = `t${i}`;
    ids.push(id);
    const [text, tone] = Array.isArray(piece) ? piece : [piece, null];
    if (ops.has(text)) return fOp(text, { id });
    if (/^[\d.,−-]+$/.test(text)) return fNum(text, { id, tone });
    return fText(text, { id, tone });
  });
  const drawing = formulaDraw(ctx, fRow(items), { x: at.x, y: at.y, size: at.size || 40, align: at.align || "left", parent: at.parent });
  if (!at.instant) await formulaSteps(ctx, drawing, ids, 120);
  return drawing;
}

/** The chart area for the log showpiece: k from 0 to 9 across, a value range up the side. */
export const ep05Box = { x: 170, y: 120, w: 840, h: 470, kMax: 9 };

/** x on the chart for a step k. @param {number} k @returns {number} */
export function ep05Kx(k) { return ep05Box.x + (k / ep05Box.kMax) * ep05Box.w; }

/**
 * A y-mapping for a value range. @param {number} lo @param {number} hi
 * @returns {function(number): number} value → y.
 */
export function ep05Yof(lo, hi) { return (v) => ep05Box.y + ((hi - v) / (hi - lo)) * ep05Box.h; }

/**
 * Draw the chart's axes: step k across (with the ages under it), labelled ticks up the side,
 * and the triangle's edge at k = 3 (48 months).
 *
 * @param {Object} ctx Scene context.
 * @param {Element} g Where to draw.
 * @param {{ticks: number[], yOf: function(number): number, label: string, places: number}} spec Up the side.
 * @returns {void}
 */
export function ep05Axes(ctx, g, spec) {
  const b = ep05Box;
  const line = (x1, y1, x2, y2, style) => ctx.el("line", { x1, y1, x2, y2, style }, g);
  line(b.x, b.y, b.x, b.y + b.h, "stroke:rgba(255,255,255,0.5);stroke-width:2");
  line(b.x, b.y + b.h, b.x + b.w, b.y + b.h, "stroke:rgba(255,255,255,0.5);stroke-width:2");
  spec.ticks.forEach((t) => {
    const y = spec.yOf(t);
    line(b.x - 8, y, b.x + b.w, y, "stroke:rgba(255,255,255,0.08);stroke-width:2");
    sceneText(ctx, g, resText(t, spec.places), b.x - 14, y + 8, { anchor: "end", size: 22 });
  });
  for (let k = 1; k < b.kMax; k += 1) {
    sceneText(ctx, g, `${k}`, ep05Kx(k), b.y + b.h + 32, { anchor: "middle", size: 22 });
  }
  sceneText(ctx, g, "step k (k = 1 is 12→24 months)", b.x + b.w, b.y + b.h + 66, { anchor: "end", size: 22 });
  sceneText(ctx, g, spec.label, b.x, b.y - 24, { size: 24 });
  const edge = ep05Kx(3.5);
  line(edge, b.y, edge, b.y + b.h, "stroke:var(--tone-accent);stroke-width:3;stroke-dasharray:10 8");
  sceneText(ctx, g, "edge of the triangle", edge + 12, b.y + 26, { size: 22, tone: "accent" });
}
