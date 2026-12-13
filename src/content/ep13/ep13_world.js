/**
 * ep13_world.js — shared pictures and figures for episode 13 (The Check-up): the Tiny
 * Triangle's cash flows, A vs E and Mack figures from the course bible with episode 13's own
 * plug-in figures (quarters, yardstick, roll-forward, back-test), number formats, an equation
 * built term by term, a small table, a code card and the quarterly dashboard.
 */

import { bibleFigures } from "../bible/figures.js";
import { resText } from "../shared/reserving_math.js";
import { formulaDraw } from "../../interfaces/formula/formula_draw.js";
import { fNum, fOp, fRow, fText } from "../../domain/formula/formula_nodes.js";
import { formulaSteps } from "../shared/formula_steps.js";
import { sceneText } from "../shared/scene_draw.js";

/** The Tiny Triangle figures (course bible) and episode 13's own figures. */
export const ep13T = bibleFigures.tiny;
export const ep13X = bibleFigures.ep13;
export const ep13Ave = ep13T.ave;
export const ep13Cf = ep13T.cash_flows;
export const ep13Mack = ep13T.mack;
export const ep13Cl = ep13T.paid_cl;
export const ep13Q = ep13X.quarters.rows;
export const ep13Yard = ep13X.yardstick;
export const ep13Roll = ep13X.roll;
export const ep13Back = ep13X.back;
export const ep13ByYear = ep13X.by_year;

/** A factor as text, 4 dp. @param {number} v @returns {string} */
export function ep13F(v) { return resText(v, 4); }

/** An amount as text, 2 dp. @param {number} v @returns {string} */
export function ep13M(v) { return resText(v, 2); }

/** A signed amount, 2 dp: "+8.85", "−0.72". @param {number} v @returns {string} */
export function ep13S(v) { return `${v > 0 ? "+" : ""}${resText(v, 2)}`; }

/** A signed percentage, 1 dp: "+8.0%". @param {number} v Percent. @returns {string} */
export function ep13P(v) { return `${v > 0 ? "+" : ""}${resText(v, 1)}%`; }

/** A percentage, 1 dp, no sign: "22.5%". @param {number} v Percent. @returns {string} */
export function ep13Pc(v) { return `${resText(v, 1)}%`; }

/** A share as a whole percentage: 0.28 → "28%". @param {number} v @returns {string} */
export function ep13Sh(v) { return `${Math.round(v * 100)}%`; }

/** Whole US$ thousands with separators, signed when asked: 35149 → "35,149". */
export function ep13K(v, signed = false) {
  const text = Math.abs(Math.round(v)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  const sign = v < 0 ? "−" : (signed && v > 0 ? "+" : "");
  return `${sign}${text}`;
}

/** A ratio, 2 dp. @param {number} v @returns {string} */
export function ep13R(v) { return resText(v, 2); }

/** A list as words: "a, b and c". @param {string[]} items @returns {string} */
export function ep13List(items) { return items.join(", ").replace(/, ([^,]+)$/, " and $1"); }

/** A row of the by-year A vs E table. @param {number} year @returns {Object} */
export function ep13Year(year) { return ep13ByYear.find((r) => r.year === year); }

/**
 * Draw an equation from pieces and build it term by term.
 * A piece is a string (an operator if it is one of × ÷ = + − ( )) or [text, tone].
 *
 * @param {Object} ctx Scene context.
 * @param {Array<string|Array<string>>} pieces The terms, in order.
 * @param {{x: number, y: number, size?: number, align?: string, instant?: boolean}} at Where.
 * @returns {Promise<Object>} The drawing.
 */
export async function ep13Equation(ctx, pieces, at) {
  const ops = new Set(["×", "÷", "=", "+", "−", "(", ")"]);
  const ids = [];
  const raw = pieces.map((piece) => (Array.isArray(piece) ? piece : [piece, null]));
  const isOp = (k) => k >= 0 && k < raw.length && ops.has(raw[k][0]);
  const items = raw.map(([text, tone], i) => {
    const id = `t${i}`;
    ids.push(id);
    if (ops.has(text)) return fOp(text, { id });
    if (/^[\d.,−+-]+$/.test(text)) return fNum(text, { id, tone });
    const before = i > 0 && !isOp(i - 1) ? " " : "";
    const after = i < raw.length - 1 && !isOp(i + 1) ? " " : "";
    return fText(`${before}${text}${after}`, { id, tone });
  });
  const drawing = formulaDraw(ctx, fRow(items), { x: at.x, y: at.y, size: at.size || 40, align: at.align || "left" });
  if (!at.instant) await formulaSteps(ctx, drawing, ids, 100);
  return drawing;
}

/**
 * A small table: a header row and body rows; each column may carry a tone. Right-aligned.
 *
 * @param {Object} ctx Scene context.
 * @param {Element} parent Where to draw.
 * @param {{x: number, y: number, widths: number[], header: string[], rows: string[][],
 *   tones?: (string|null)[], size?: number, step?: number}} spec Layout and content.
 * @returns {Element[]} One group per body row (for fading in or lighting row by row).
 */
export function ep13Table(ctx, parent, spec) {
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
 * A light band behind one table row (for pointing at it).
 *
 * @returns {Element} The band (hidden until faded in).
 */
export function ep13RowBand(ctx, parent, spec, r, tone = "accent") {
  const total = spec.widths.reduce((s, w) => s + w, 0);
  const step = spec.step || 52;
  return ctx.el("rect", { x: spec.x - 8, y: spec.y + 14 + r * step + 6, width: total + 16, height: step - 4, rx: 10, style: `fill:var(--tone-${tone});fill-opacity:0.16;opacity:0` }, parent);
}

/**
 * A code card: dark plate, monospaced lines (spaces kept).
 *
 * @param {Object} ctx Scene context.
 * @param {string[]} lines Code lines.
 * @param {{x?: number, y?: number, width?: number, size?: number}} [opts] Layout.
 * @returns {Element} The card's group (hidden until faded in).
 */
export function ep13Code(ctx, lines, opts = {}) {
  const x = opts.x || 150;
  const y = opts.y || 100;
  const size = opts.size || 24;
  const step = size * 1.55;
  const g = ctx.el("g", { style: "opacity:0" });
  ctx.el("rect", { x, y, width: opts.width || 1300, height: lines.length * step + 44, rx: 18, style: "fill:rgba(0,0,0,0.35);stroke:rgba(127,240,216,0.4)" }, g);
  lines.forEach((line, i) => {
    const node = sceneText(ctx, g, line.replace(/ /g, " "), x + 32, y + 46 + i * step, { size, cls: "scene-label" });
    node.style.fontFamily = "ui-monospace, Menlo, Consolas, monospace";
  });
  return g;
}
