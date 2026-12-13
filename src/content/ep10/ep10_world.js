/**
 * ep10_world.js — shared pictures and figures for episode 10 (The Fog): the Tiny Triangle's
 * Mack figures from the course bible, episode 10's own worked figures (plug-in
 * figures_ep10.py), the paid triangle with its projected cells, fog drawn with a blur, a
 * small table, a residual plot, a code card and a term-by-term equation.
 */

import { bibleFigures } from "../bible/figures.js";
import { triangleDraw } from "../shared/triangle_draw.js";
import { resText } from "../shared/reserving_math.js";
import { formulaDraw } from "../../interfaces/formula/formula_draw.js";
import { fNum, fOp, fRow, fText } from "../../domain/formula/formula_nodes.js";
import { formulaSteps } from "../shared/formula_steps.js";
import { sceneText } from "../shared/scene_draw.js";

/** The Tiny Triangle figures (course bible). */
export const ep10T = bibleFigures.tiny;
export const ep10Years = ep10T.years;
export const ep10Ages = ep10T.ages;
export const ep10Paid = ep10T.data.paid;
export const ep10Cl = ep10T.paid_cl;
export const ep10Projected = ep10T.projected_paid;
/** The bible's Mack figures (full precision, shown rounded). */
export const ep10Mack = ep10T.mack;
/** Episode 10's own worked figures (plug-in figures_ep10.py). */
export const ep10X = bibleFigures.ep10;

/** A factor or σ² as text, 4 dp. @param {number} v @returns {string} */
export function ep10F(v) { return resText(v, 4); }

/** An amount as text, 2 dp. @param {number} v @returns {string} */
export function ep10A(v) { return resText(v, 2); }

/** A percentage, 1 dp: 98.1 → "98.1%". @param {number} v @returns {string} */
export function ep10Pct(v) { return `${resText(v, 1)}%`; }

/** A list as words: [a, b, c] → "a, b and c". @param {string[]} items @returns {string} */
export function ep10List(items) { return items.join(", ").replace(/, ([^,]+)$/, " and $1"); }

/** Episode 10's mse working for one accident year. @param {number} year @returns {Object} */
export function ep10Mse(year) { return ep10X.mse.find((r) => r.year === year); }

/** The process and parameter tones: the future's fog, and the factors' gold. */
export const ep10Tones = { process: "accent", parameter: "factor" };

/**
 * Draw the paid triangle, optionally with its projected cells filled (outlined, sky).
 *
 * @param {Object} ctx Scene context.
 * @param {{projected?: boolean, x?: number, y?: number, cellW?: number, title?: string}} [opts] Options.
 * @returns {Object} The triangle drawing.
 */
export function ep10Triangle(ctx, opts = {}) {
  const tri = triangleDraw(ctx, ctx.root, {
    x: opts.x || 330, y: opts.y || 180, years: ep10Years, ages: ep10Ages, values: ep10Paid, tone: "paid",
    title: opts.title || "Paid claims, cumulative", unit: "AED thousands", cellW: opts.cellW,
  });
  if (opts.projected) {
    ep10Years.forEach((year) => {
      for (let j = ep10Paid[year].length; j < ep10Ages.length; j += 1) tri.fill(year, j, ep10Projected[year][j]);
    });
  }
  return tri;
}

/**
 * Add the fog filter (a soft blur) to the scene. Call once in setup, before drawing fog.
 *
 * @param {Object} ctx Scene context.
 * @returns {void}
 */
export function ep10FogDefs(ctx) {
  const defs = ctx.el("defs", {});
  const filter = ctx.el("filter", { id: "ep10-fog", x: "-40%", y: "-60%", width: "180%", height: "220%" }, defs);
  ctx.el("feGaussianBlur", { stdDeviation: "14" }, filter);
}

/**
 * A patch of fog: a blurred, rounded rectangle in the world's fog colour (or another tone).
 *
 * @param {Object} ctx Scene context.
 * @param {Element} parent Where to draw.
 * @param {{x: number, y: number, width: number, height: number, opacity?: number, tone?: string}} at The patch.
 * @returns {Element} The patch.
 */
export function ep10Fog(ctx, parent, at) {
  return ctx.el("rect", {
    x: at.x, y: at.y, width: at.width, height: at.height, rx: Math.min(30, at.height / 2), filter: "url(#ep10-fog)",
    style: `fill:var(--tone-${at.tone || "accent"});fill-opacity:${at.opacity === undefined ? 0.5 : at.opacity}`,
  }, parent);
}

/**
 * A small table of text: one header row, then rows. Columns are placed by x and anchor.
 *
 * @param {Object} ctx Scene context.
 * @param {Element} parent Where to draw.
 * @param {{y: number, rowH?: number, size?: number, cols: {x: number, label: string, anchor?: string, tone?: string}[],
 *   rows: string[][]}} spec The table.
 * @returns {{cells: Element[][], header: Element[]}} The text nodes, by row and column.
 */
export function ep10Table(ctx, parent, spec) {
  const rowH = spec.rowH || 62;
  const size = spec.size || 28;
  const header = spec.cols.map((c) => sceneText(ctx, parent, c.label, c.x, spec.y, { anchor: c.anchor || "middle", size: 22, cls: "scene-note" }));
  const cells = spec.rows.map((row, i) => row.map((text, j) => {
    const c = spec.cols[j];
    return sceneText(ctx, parent, text, c.x, spec.y + 58 + i * rowH, { anchor: c.anchor || "middle", size, tone: c.tone });
  }));
  return { cells, header };
}

/**
 * A residual plot: residuals (−2 to 2) up the side against a value along the bottom.
 *
 * @param {Object} ctx Scene context.
 * @param {Element} parent Where to draw.
 * @param {{x: number, y: number, width: number, height: number, title: string, key: string,
 *   min: number, max: number, ticks: number[], points: Object[], band?: number}} spec The plot.
 * @returns {Element} Its group.
 */
export function ep10ResidualPlot(ctx, parent, spec) {
  const g = ctx.el("g", {}, parent);
  const px = (v) => spec.x + 30 + ((v - spec.min) / (spec.max - spec.min)) * (spec.width - 60);
  const py = (r) => spec.y + spec.height / 2 - (r / 2) * (spec.height / 2);
  ctx.el("rect", { x: spec.x, y: spec.y, width: spec.width, height: spec.height, rx: 12, style: "fill:rgba(0,0,0,0.18);stroke:rgba(255,255,255,0.18)" }, g);
  if (spec.band !== undefined) {
    ctx.el("rect", { x: px(spec.band) - 34, y: spec.y + 4, width: 68, height: spec.height - 8, rx: 10, style: "fill:rgba(255,255,255,0.14)" }, g);
  }
  ctx.el("line", { x1: spec.x, y1: py(0), x2: spec.x + spec.width, y2: py(0), style: "stroke:rgba(255,255,255,0.45);stroke-width:2;stroke-dasharray:6 6" }, g);
  [2, 0, -2].forEach((r) => sceneText(ctx, g, r === 0 ? "0" : resText(r, 0), spec.x - 12, py(r) + 7, { anchor: "end", size: 20 }));
  spec.ticks.forEach((t) => sceneText(ctx, g, `${t}`, px(t), spec.y + spec.height + 28, { anchor: "middle", size: 20 }));
  sceneText(ctx, g, spec.title, spec.x, spec.y - 16, { size: 24 });
  spec.points.forEach((p) => {
    ctx.el("circle", { cx: px(p[spec.key]), cy: py(Math.max(-2, Math.min(2, p.residual))), r: 10, style: "fill:var(--tone-accent);stroke:#2A3540;stroke-width:2" }, g);
  });
  return g;
}

/**
 * A code card: a dark panel with monospace lines (comments in the accent colour).
 *
 * @param {Object} ctx Scene context.
 * @param {string[]} lines The code.
 * @param {{x?: number, y?: number, width?: number, size?: number}} [at] Where.
 * @returns {Element} The card's group (starts hidden).
 */
export function ep10CodeCard(ctx, lines, at = {}) {
  const x = at.x || 160;
  const y = at.y || 100;
  const size = at.size || 22;
  const step = size * 1.5;
  const g = ctx.el("g", { style: "opacity:0" });
  ctx.el("rect", { x, y, width: at.width || 1280, height: lines.length * step + 44, rx: 18, style: "fill:rgba(0,0,0,0.38);stroke:rgba(184,208,224,0.35)" }, g);
  lines.forEach((line, i) => {
    const t = ctx.el("text", { class: "scene-label", x: x + 32, y: y + 44 + i * step, style: `font-family:ui-monospace,Menlo,Consolas,monospace;font-size:${size}px` }, g);
    t.textContent = line.replace(/ /g, " ");
    if (line.trim().startsWith("#")) t.style.fill = "var(--tone-accent)";
  });
  return g;
}

/**
 * Draw an equation from pieces and build it term by term.
 * A piece is a string (an operator if it is one of × ÷ = + − ±) or [text, tone].
 *
 * @param {Object} ctx Scene context.
 * @param {Array<string|Array<string>>} pieces The terms, in order.
 * @param {{x: number, y: number, size?: number, align?: string, instant?: boolean}} at Where.
 * @returns {Promise<Object>} The drawing.
 */
export async function ep10Equation(ctx, pieces, at) {
  const ops = new Set(["×", "÷", "=", "+", "−", "±"]);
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
  if (!at.instant) await formulaSteps(ctx, drawing, ids, 100);
  return drawing;
}
