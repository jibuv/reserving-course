/**
 * ep06_world.js — shared pictures and figures for episode 6 (The Compass): the Tiny
 * Triangle's chain-ladder, ELR-method, Bornhuetter-Ferguson and Benktander figures from the
 * course bible (with episode 6's own plug-in figures), the paid triangle with its premium
 * column, an equation built term by term, a small table and a code card.
 */

import { bibleFigures } from "../bible/figures.js";
import { triangleDraw } from "../shared/triangle_draw.js";
import { resText } from "../shared/reserving_math.js";
import { formulaDraw } from "../../interfaces/formula/formula_draw.js";
import { fNum, fOp, fRow, fText } from "../../domain/formula/formula_nodes.js";
import { formulaSteps } from "../shared/formula_steps.js";
import { sceneText } from "../shared/scene_draw.js";

/** The Tiny Triangle figures (course bible) and episode 6's own figures. */
export const ep06T = bibleFigures.tiny;
export const ep06X = bibleFigures.ep06;
export const ep06Years = ep06T.years;
export const ep06Paid = ep06T.data.paid;
export const ep06Prem = ep06T.data.premium;
export const ep06Elr = ep06T.data.elr;
/** The ELR as a decimal for equations: "0.80". */
export const ep06E = resText(ep06T.data.elr, 2);
export const ep06Cl = ep06T.paid_cl;
export const ep06Bf = ep06T.bf;
export const ep06Em = ep06T.elr_method;
export const ep06Bk = ep06T.benktander;

/** A factor as text, 4 dp. @param {number} v @returns {string} */
export function ep06F(v) { return resText(v, 4); }

/** An amount as text, 2 dp. @param {number} v @returns {string} */
export function ep06M(v) { return resText(v, 2); }

/** A ratio as a percentage: 0.8 → "80%" (places 0) or "42.3%". @param {number} v @param {number} [places] @returns {string} */
export function ep06Pct(v, places = 0) { return `${resText(v * 100, places)}%`; }

/** Rows by year. @param {number} year @returns {Object} */
export function ep06ClRow(year) { return ep06Cl.rows.find((r) => r.year === year); }
/** @param {number} year @returns {Object} */
export function ep06BfRow(year) { return ep06Bf.rows.find((r) => r.year === year); }
/** @param {number} year @returns {Object} */
export function ep06EmRow(year) { return ep06Em.rows.find((r) => r.year === year); }
/** @param {number} year @returns {Object} */
export function ep06BkRow(year) { return ep06Bk.rows.find((r) => r.year === year); }

/** A list as words: "a, b and c". @param {string[]} items @returns {string} */
export function ep06List(items) { return items.join(", ").replace(/, ([^,]+)$/, " and $1"); }

/**
 * Draw the paid triangle with an earned premium column on its right.
 *
 * @param {Object} ctx Scene context.
 * @param {{x?: number, y?: number, premium?: boolean, cellW?: number}} [opts] Options.
 * @returns {{tri: Object, prem: Element}} The triangle drawing and the premium column group.
 */
export function ep06Triangle(ctx, opts = {}) {
  const x = opts.x || 300;
  const y = opts.y || 190;
  const cellW = opts.cellW || 150;
  const tri = triangleDraw(ctx, ctx.root, {
    x, y, years: ep06Years, ages: ep06T.ages, values: ep06Paid, tone: "paid",
    title: "Paid claims, cumulative", unit: "AED thousands", cellW,
  });
  const prem = ctx.el("g", { style: opts.premium ? "" : "opacity:0" });
  const px = x + cellW * 4 + 90;
  sceneText(ctx, prem, "Premium", px + 70, y - 20, { anchor: "middle", tone: "premium", size: 26 });
  ep06Years.forEach((year, i) => {
    ctx.el("rect", { x: px, y: y + i * 74 + 4, width: 140, height: 66, rx: 10, style: "fill:var(--tone-premium);fill-opacity:0.14;stroke:var(--tone-premium);stroke-width:2" }, prem);
    sceneText(ctx, prem, `${ep06Prem[year]}`, px + 70, y + i * 74 + 48, { anchor: "middle", tone: "premium", size: 32 });
  });
  return { tri, prem };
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
export async function ep06Equation(ctx, pieces, at) {
  const ops = new Set(["×", "÷", "=", "+", "−", "(", ")"]);
  const ids = [];
  const raw = pieces.map((piece) => (Array.isArray(piece) ? piece : [piece, null]));
  const isOp = (k) => k >= 0 && k < raw.length && ops.has(raw[k][0]);
  const items = raw.map(([text, tone], i) => {
    const id = `t${i}`;
    ids.push(id);
    if (ops.has(text)) return fOp(text, { id });
    if (/^[\d.,−-]+$/.test(text)) return fNum(text, { id, tone });
    // Words next to a number or another word need a visible gap (SVG drops plain spaces).
    const before = i > 0 && !isOp(i - 1) ? "\u00a0" : "";
    const after = i < raw.length - 1 && !isOp(i + 1) ? "\u00a0" : "";
    return fText(`${before}${text}${after}`, { id, tone });
  });
  const drawing = formulaDraw(ctx, fRow(items), { x: at.x, y: at.y, size: at.size || 40, align: at.align || "left" });
  if (!at.instant) await formulaSteps(ctx, drawing, ids, 100);
  return drawing;
}

/**
 * A small table: a header row and body rows; each column may carry a tone.
 *
 * @param {Object} ctx Scene context.
 * @param {Element} parent Where to draw.
 * @param {{x: number, y: number, widths: number[], header: string[], rows: string[][],
 *   tones?: (string|null)[], size?: number, step?: number}} spec Layout and content.
 * @returns {Element[]} One group per body row (for fading in row by row).
 */
export function ep06Table(ctx, parent, spec) {
  const size = spec.size || 28;
  const step = spec.step || 52;
  const lefts = spec.widths.map((_, i) => spec.x + spec.widths.slice(0, i).reduce((s, w) => s + w, 0));
  spec.header.forEach((h, i) => sceneText(ctx, parent, h, lefts[i] + spec.widths[i] - 12, spec.y, { anchor: "end", size: size - 6 }));
  const total = spec.widths.reduce((s, w) => s + w, 0);
  ctx.el("line", { x1: spec.x, y1: spec.y + 14, x2: spec.x + total, y2: spec.y + 14, style: "stroke:rgba(255,255,255,0.3);stroke-width:2" }, parent);
  return spec.rows.map((row, r) => {
    const g = ctx.el("g", {}, parent);
    row.forEach((cell, i) => {
      const tone = (spec.tones || [])[i] || undefined;
      sceneText(ctx, g, cell, lefts[i] + spec.widths[i] - 12, spec.y + 14 + (r + 1) * step - 12, { anchor: "end", size, tone });
    });
    return g;
  });
}

/**
 * A code card: dark plate, monospaced lines (spaces kept), optional title.
 *
 * @param {Object} ctx Scene context.
 * @param {string[]} lines Code lines.
 * @param {{x?: number, y?: number, width?: number, size?: number, title?: string}} [opts] Layout.
 * @returns {Element} The card's group (hidden until faded in).
 */
export function ep06Code(ctx, lines, opts = {}) {
  const x = opts.x || 200;
  const y = opts.y || 110;
  const size = opts.size || 25;
  const step = size * 1.6;
  const g = ctx.el("g", { style: "opacity:0" });
  ctx.el("rect", { x, y, width: opts.width || 1200, height: lines.length * step + 50, rx: 18, style: "fill:rgba(0,0,0,0.35);stroke:rgba(111,211,255,0.35)" }, g);
  lines.forEach((line, i) => {
    const node = sceneText(ctx, g, line.replace(/ /g, "\u00a0"), x + 36, y + 50 + i * step, { size, cls: "scene-label ep06-code" });
    node.style.fontFamily = "ui-monospace, Menlo, Consolas, monospace";
  });
  return g;
}
