/**
 * ep03_world.js — shared pictures and figures for episode 3 (The Grid): the Tiny Triangle
 * and the illustration triangles from the course bible, the paid triangle drawn the course's
 * way, a link-ratio grid shaded as a heatmap, a code card and a term-by-term equation.
 */

import { bibleFigures } from "../bible/figures.js";
import { triangleDraw } from "../shared/triangle_draw.js";
import { resText } from "../shared/reserving_math.js";
import { formulaDraw } from "../../interfaces/formula/formula_draw.js";
import { fNum, fOp, fRow, fText } from "../../domain/formula/formula_nodes.js";
import { formulaSteps } from "../shared/formula_steps.js";
import { sceneText } from "../shared/scene_draw.js";

/** The Tiny Triangle figures (course bible). */
export const ep03T = bibleFigures.tiny;
export const ep03Years = ep03T.years;
export const ep03Ages = ep03T.ages;
export const ep03Paid = ep03T.data.paid;
export const ep03Incurred = ep03T.data.incurred;
/** Episode 3's own figures: the illustration triangles (plug-in figures_ep03.py). */
export const ep03X = bibleFigures.ep03;

/** A ratio as text, 4 dp. @param {number} v @returns {string} */
export function ep03F(v) { return resText(v, 4); }

/** A percentage of a ratio, 1 dp: 0.8421 → "84.2%". @param {number} v @returns {string} */
export function ep03Pct(v) { return `${resText(v * 100, 1)}%`; }

/** A Tiny Triangle link ratio by year and starting age. @returns {number} */
export function ep03Lr(year, age) { return ep03T.link_ratios[`${year}_${age}`]; }

/** Calendar year of a cell: accident year + age in years − 1. @returns {number} */
export function ep03Cy(year, age) { return year + age / 12 - 1; }

/** A list as words: [a, b, c] → "a, b and c". @param {string[]} items @returns {string} */
export function ep03List(items) { return items.join(", ").replace(/, ([^,]+)$/, " and $1"); }

/**
 * Draw the Tiny paid triangle (or another) the course's way.
 *
 * @param {Object} ctx Scene context.
 * @param {{values?: Object, tone?: string, title?: string, x?: number, y?: number, cellW?: number, cellH?: number, size?: number}} [opts] Options.
 * @returns {Object} The triangle drawing.
 */
export function ep03Triangle(ctx, opts = {}) {
  return triangleDraw(ctx, ctx.root, {
    x: opts.x || 330, y: opts.y || 180, years: opts.years || ep03Years, ages: opts.ages || ep03Ages,
    values: opts.values || ep03Paid, tone: opts.tone || "paid",
    title: opts.title || "Paid claims, cumulative", unit: opts.unit || "AED thousands",
    cellW: opts.cellW, cellH: opts.cellH, size: opts.size,
  });
}

/** Shading strength for an excess: full brightness at 4 points of extra growth. */
export function ep03Heat(excess) { return 0.05 + 0.5 * Math.min(1, excess / 0.04); }

/**
 * Draw a link-ratio grid: one row per accident year, one column per step ("12–24"). Every
 * shape is drawn through ctx. `shade()` lights each cell by its excess (the heatmap).
 *
 * @param {Object} ctx Scene context.
 * @param {{years: number[], ages: number[], ratios: Object<string, number[]>, excess?: Object<string, number[]>,
 *   x: number, y: number, title: string, unit: string, cellW?: number, cellH?: number, size?: number}} spec The grid.
 * @returns {Object} The triangle drawing plus `shade(ctx)` returning the light shapes.
 */
export function ep03RatioGrid(ctx, spec) {
  const steps = spec.ages.slice(0, -1).map((a, j) => `${a}–${spec.ages[j + 1]}`);
  const tri = triangleDraw(ctx, ctx.root, {
    x: spec.x, y: spec.y, years: spec.years, ages: steps, values: spec.ratios, places: 4, tone: "factor",
    title: spec.title, unit: spec.unit, cellW: spec.cellW || 150, cellH: spec.cellH, size: spec.size || 28,
  });
  tri.shade = () => {
    const out = [];
    spec.years.forEach((year) => (spec.excess[year] || []).forEach((ex, j) => {
      out.push(...tri.light("cell", [year, j], "accent", ep03Heat(ex)));
    }));
    return out;
  };
  return tri;
}

/**
 * A code card: a dark panel with monospace lines.
 *
 * @param {Object} ctx Scene context.
 * @param {string[]} lines The code.
 * @param {{x?: number, y?: number, width?: number, size?: number}} [at] Where.
 * @returns {Element} The card's group (starts hidden).
 */
export function ep03CodeCard(ctx, lines, at = {}) {
  const x = at.x || 160;
  const y = at.y || 110;
  const size = at.size || 25;
  const step = size * 1.6;
  const g = ctx.el("g", { style: "opacity:0" });
  ctx.el("rect", { x, y, width: at.width || 1280, height: lines.length * step + 50, rx: 18, style: "fill:rgba(0,0,0,0.38);stroke:rgba(157,180,255,0.35)" }, g);
  lines.forEach((line, i) => {
    const t = ctx.el("text", { class: "scene-label", x: x + 36, y: y + 50 + i * step, style: `font-family:ui-monospace,Menlo,Consolas,monospace;font-size:${size}px` }, g);
    t.textContent = line.replace(/ /g, "\u00A0");
    if (line.trim().startsWith("#")) t.style.fill = "var(--tone-accent)";
  });
  return g;
}

/**
 * Outline cells of a grid in a tone, drawn on top so the numbers stay readable.
 *
 * @param {Object} ctx Scene context.
 * @param {Object} tri A triangle drawing.
 * @param {Array<Array<number>>} cells [[year, j], …].
 * @param {string} [tone] A data tone name, or "paper" for the text colour.
 * @returns {Element[]} The outlines.
 */
export function ep03Outline(ctx, tri, cells, tone = "premium") {
  const { cellW, cellH } = tri.geometry;
  const stroke = tone === "paper" ? "var(--colour-paper)" : `var(--tone-${tone})`;
  return cells.map(([year, j]) => {
    const c = tri.cell(year, j);
    return ctx.el("rect", { x: c.x + 3, y: c.y + 3, width: cellW - 6, height: cellH - 6, rx: 11, style: `fill:none;stroke:${stroke};stroke-width:5` }, tri.group);
  });
}

/** A small legend for the heatmaps, drawn at (x, y). @returns {Element} The group. */
export function ep03HeatLegend(ctx, x, y) {
  const g = ctx.el("g", {});
  [0, 0.01, 0.02, 0.03, 0.04].forEach((ex, i) => {
    ctx.el("rect", { x: x + i * 44, y, width: 40, height: 30, rx: 6, style: `fill:var(--tone-accent);fill-opacity:${ep03Heat(ex)}` }, g);
  });
  sceneText(ctx, g, "0", x + 20, y + 56, { size: 20, anchor: "middle" });
  sceneText(ctx, g, "0.04+", x + 196, y + 56, { size: 20, anchor: "middle" });
  sceneText(ctx, g, "ratio minus its", x, y + 90, { size: 20 });
  sceneText(ctx, g, "column's lowest", x, y + 114, { size: 20 });
  return g;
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
export async function ep03Equation(ctx, pieces, at) {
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
