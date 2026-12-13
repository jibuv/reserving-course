/**
 * ep08_world.js — shared pictures and figures for episode 8 (The Two Ledgers): the Tiny
 * Triangle's paid and incurred figures from the course bible, the episode's own figures
 * (bibleFigures.ep08: case reserves, paid-to-incurred ratios, the strengthening and the
 * Berquist-Sherman restatement), two ledgers drawn side by side, a code card and an equation
 * builder.
 */

import { bibleFigures } from "../bible/figures.js";
import { triangleDraw } from "../shared/triangle_draw.js";
import { resText } from "../shared/reserving_math.js";
import { formulaDraw } from "../../interfaces/formula/formula_draw.js";
import { fNum, fOp, fRow, fText } from "../../domain/formula/formula_nodes.js";
import { formulaSteps } from "../shared/formula_steps.js";

/** The Tiny Triangle figures (course bible) and episode 8's own. */
export const ep08T = bibleFigures.tiny;
export const ep08X = bibleFigures.ep08;
export const ep08Years = ep08T.years;
export const ep08Ages = ep08T.ages;
export const ep08Paid = ep08T.data.paid;
export const ep08Incurred = ep08T.data.incurred;
export const ep08PaidCl = ep08T.paid_cl;
export const ep08IncCl = ep08T.incurred_cl;
export const ep08Strong = ep08X.strengthen;
export const ep08Bs = ep08X.berquist_sherman;
export const ep08Cmp = ep08X.compare;

/** The policy: "10%" and its multiplier "1.10". */
export const ep08Pct = `${Math.round(ep08Strong.pct * 100)}%`;
export const ep08Mult = resText(1 + ep08Strong.pct, 2);

/** A factor or ratio as text, 4 dp. @param {number} v @returns {string} */
export function ep08F(v) { return resText(v, 4); }

/** An amount as text, 2 dp. @param {number} v @returns {string} */
export function ep08M(v) { return resText(v, 2); }

/** A list in words: "a, b and c". @param {string[]} items @returns {string} */
export function ep08List(items) { return items.join(", ").replace(/, ([^,]+)$/, " and $1"); }

/**
 * Draw a triangle the course's way.
 *
 * @param {Object} ctx Scene context.
 * @param {{values?: Object, tone?: string, title?: string, x?: number, y?: number, cellW?: number,
 *   cellH?: number, size?: number, places?: number, ages?: Array, parent?: Element, unit?: string}} [opts] Options.
 * @returns {Object} The triangle drawing.
 */
export function ep08Triangle(ctx, opts = {}) {
  return triangleDraw(ctx, opts.parent || ctx.root, {
    x: opts.x || 330, y: opts.y || 180, years: ep08Years, ages: opts.ages || ep08Ages,
    values: opts.values || ep08Paid, tone: opts.tone || "paid", places: opts.places,
    title: opts.title || "Paid claims, cumulative", unit: opts.unit || "AED thousands",
    cellW: opts.cellW, cellH: opts.cellH, size: opts.size,
  });
}

/** Where the two ledgers sit: paid on the left, incurred on the right. */
export const ep08LedgerAt = { left: 220, right: 960, y: 200, cellW: 125, cellH: 70, size: 28 };

/**
 * Draw two triangles side by side (by default the paid and incurred ledgers).
 *
 * @param {Object} ctx Scene context.
 * @param {{left?: Object, right?: Object}} [opts] Overrides for each side (values, tone, title, places).
 * @returns {{paid: Object, inc: Object}} The two drawings.
 */
export function ep08Ledgers(ctx, opts = {}) {
  const at = ep08LedgerAt;
  const common = { y: at.y, cellW: at.cellW, cellH: at.cellH, size: at.size };
  const paid = ep08Triangle(ctx, { ...common, x: at.left, title: "Paid, cumulative", ...(opts.left || {}) });
  const inc = ep08Triangle(ctx, {
    ...common, x: at.right, values: ep08Incurred, tone: "incurred", title: "Incurred = paid + case", ...(opts.right || {}),
  });
  return { paid, inc };
}

/**
 * A code card: a dark panel with monospace lines; comment lines in the accent colour.
 *
 * @param {Object} ctx Scene context.
 * @param {string[]} lines The code.
 * @param {{x?: number, y?: number, width?: number, size?: number}} [at] Where.
 * @returns {Element} The card's group (starts hidden).
 */
export function ep08CodeCard(ctx, lines, at = {}) {
  const x = at.x || 150;
  const y = at.y || 100;
  const size = at.size || 24;
  const step = size * 1.55;
  const g = ctx.el("g", { style: "opacity:0" });
  ctx.el("rect", { x, y, width: at.width || 1300, height: lines.length * step + 46, rx: 18, style: "fill:rgba(0,0,0,0.38);stroke:rgba(242,181,160,0.4)" }, g);
  lines.forEach((line, i) => {
    const t = ctx.el("text", { class: "scene-label", x: x + 36, y: y + 48 + i * step, style: `font-family:ui-monospace,Menlo,Consolas,monospace;font-size:${size}px` }, g);
    t.textContent = line.replace(/ /g, " ");
    if (line.trim().startsWith("#")) t.style.fill = "var(--tone-accent)";
  });
  return g;
}

/**
 * Draw an equation from pieces and build it term by term.
 * A piece is a string (an operator if it is one of × ÷ = + − ( )) or [text, tone].
 *
 * @param {Object} ctx Scene context.
 * @param {Array<string|Array<string>>} pieces The terms, in order.
 * @param {{x: number, y: number, size?: number, align?: string, instant?: boolean}} at Where.
 * @returns {Promise<Object>} The drawing.
 */
export async function ep08Equation(ctx, pieces, at) {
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
  const drawing = formulaDraw(ctx, fRow(items), { x: at.x, y: at.y, size: at.size || 40, align: at.align || "left" });
  if (!at.instant) await formulaSteps(ctx, drawing, ids, 120);
  return drawing;
}

/** The step labels "12–24", "24–36", "36–48". */
export const ep08Steps = ep08Ages.slice(0, -1).map((a, j) => `${a}–${ep08Ages[j + 1]}`);
