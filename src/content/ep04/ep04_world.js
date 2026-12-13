/**
 * ep04_world.js — shared pictures and figures for episode 4 (The Ladder): the Tiny
 * Triangle's paid and incurred figures from the course bible, the paid triangle drawn the
 * course's way, and a helper that builds an equation term by term.
 */

import { bibleFigures } from "../bible/figures.js";
import { triangleDraw } from "../shared/triangle_draw.js";
import { resText } from "../shared/reserving_math.js";
import { formulaDraw } from "../../interfaces/formula/formula_draw.js";
import { fNum, fOp, fRow, fText } from "../../domain/formula/formula_nodes.js";
import { formulaSteps } from "../shared/formula_steps.js";

/** The Tiny Triangle figures (course bible). */
export const ep04T = bibleFigures.tiny;
export const ep04Years = ep04T.years;
export const ep04Ages = ep04T.ages;
export const ep04Paid = ep04T.data.paid;
export const ep04Incurred = ep04T.data.incurred;
export const ep04Cl = ep04T.paid_cl;
export const ep04Inc = ep04T.incurred_cl;
export const ep04Projected = ep04T.projected_paid;

/** A factor as text, 4 dp. @param {number} v @returns {string} */
export function ep04F(v) { return resText(v, 4); }

/** An amount as text, 2 dp. @param {number} v @returns {string} */
export function ep04M(v) { return resText(v, 2); }

/** A chain-ladder row by year. @param {number} year @returns {Object} */
export function ep04Row(year) { return ep04Cl.rows.find((r) => r.year === year); }

/** Where the triangle sits on every ep04 page. */
export const ep04TriAt = { x: 330, y: 180 };

/**
 * Draw the paid triangle (or incurred, with tone "incurred") at the standard place.
 *
 * @param {Object} ctx Scene context.
 * @param {{values?: Object, tone?: string, title?: string, x?: number, y?: number}} [opts] Options.
 * @returns {Object} The triangle drawing.
 */
export function ep04Triangle(ctx, opts = {}) {
  return triangleDraw(ctx, ctx.root, {
    x: opts.x || ep04TriAt.x, y: opts.y || ep04TriAt.y, years: ep04Years, ages: ep04Ages,
    values: opts.values || ep04Paid, tone: opts.tone || "paid",
    title: opts.title || "Paid claims, cumulative", unit: "AED thousands", cellW: opts.cellW, size: opts.size,
  });
}

/**
 * Draw an equation from pieces and build it term by term.
 * A piece is a string (an operator if it is one of × ÷ = + −) or [text, tone].
 *
 * @param {Object} ctx Scene context.
 * @param {Array<string|Array<string>>} pieces The terms, in order.
 * @param {{x: number, y: number, size?: number, align?: string, instant?: boolean}} at Where.
 * @returns {Promise<Object>} The drawing.
 */
export async function ep04Equation(ctx, pieces, at) {
  const ops = new Set(["×", "÷", "=", "+", "−", "(", ")"]);
  const ids = [];
  const items = pieces.map((piece, i) => {
    const id = `t${i}`;
    ids.push(id);
    const [text, tone] = Array.isArray(piece) ? piece : [piece, null];
    if (ops.has(text)) return fOp(text, { id });
    if (/^[\d.,−-]+$/.test(text)) return fNum(text, { id, tone });
    return fText(text, { id, tone });
  });
  const drawing = formulaDraw(ctx, fRow(items), { x: at.x, y: at.y, size: at.size || 44, align: at.align || "left" });
  if (!at.instant) await formulaSteps(ctx, drawing, ids, 120);
  return drawing;
}
