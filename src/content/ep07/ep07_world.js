/**
 * ep07_world.js — shared pictures and figures for episode 7 (The Cape): the Tiny Triangle's
 * premium, paid and Cape Cod figures from the course bible, the episode's own illustrations
 * (plug-in figures_ep07.py), the premium-and-paid bar chart with a figure table under it,
 * a term-by-term equation and a code card.
 */

import { bibleFigures } from "../bible/figures.js";
import { resText } from "../shared/reserving_math.js";
import { formulaDraw } from "../../interfaces/formula/formula_draw.js";
import { fNum, fOp, fRow, fText } from "../../domain/formula/formula_nodes.js";
import { formulaSteps } from "../shared/formula_steps.js";
import { sceneText } from "../shared/scene_draw.js";

/** The Tiny Triangle figures (course bible). */
export const ep07T = bibleFigures.tiny;
export const ep07Years = ep07T.years;
export const ep07Premium = ep07T.data.premium;
export const ep07Cc = ep07T.cape_cod;
export const ep07Bf = ep07T.bf;
export const ep07Cl = ep07T.paid_cl;
/** Episode 7's own figures (plug-in figures_ep07.py). */
export const ep07X = bibleFigures.ep07;

/** A ratio or factor as text, 4 dp. @param {number} v @returns {string} */
export function ep07F(v) { return resText(v, 4); }

/** An amount as text, 2 dp. @param {number} v @returns {string} */
export function ep07M(v) { return resText(v, 2); }

/** A ratio as a percentage, 1 dp: 0.771 → "77.1%". @param {number} v @returns {string} */
export function ep07Pct(v) { return `${resText(v * 100, 1)}%`; }

/** A list as words: [a, b, c] → "a, b and c". @param {string[]} items @returns {string} */
export function ep07List(items) { return items.join(", ").replace(/, ([^,]+)$/, " and $1"); }

/** Latest paid for a year. @param {number|string} year @returns {number} */
export function ep07Paid(year) { const row = ep07T.data.paid[year]; return row[row.length - 1]; }

/** The chain-ladder row (CDF, latest) for a year. @param {number} year @returns {Object} */
export function ep07ClRow(year) { return ep07Cl.rows.find((r) => r.year === year); }

/** The Cape Cod row (z, unpaid, expected, reserve) for a year. @param {number} year @returns {Object} */
export function ep07CcRow(year) { return ep07Cc.rows.find((r) => r.year === year); }

/** Where the bar chart sits: bar centres, baseline, scale (pixels per AED thousand). */
export const ep07Chart = { x: [380, 560, 740, 920], base: 470, scale: 0.8, rowX: 170, rowY: 512, rowStep: 38, bar: 62 };

/**
 * The bar chart: per year a premium bar (a dashed ghost at full premium and a solid bar that
 * can shrink to its used-up size) and a paid bar beside it, years under the bars, and a
 * figure table under that. Bars start as given; the scene animates them.
 *
 * @param {Object} ctx Scene context.
 * @param {{premium?: Object, used?: Object, paid?: Object, title?: string}} [opts]
 *   premium and used by year (used defaults to premium); paid by year (defaults to none).
 * @returns {Object} `{ group, bars, shrink, pour, setPremium }`.
 */
export function ep07BarChart(ctx, opts = {}) {
  const c = ep07Chart;
  const group = ctx.el("g", {});
  sceneText(ctx, group, opts.title || "Premium and paid by accident year", c.rowX, 92, { size: 30 });
  sceneText(ctx, group, "AED thousands", c.rowX, 124, { cls: "scene-note" });
  ctx.el("line", { x1: c.x[0] - 110, y1: c.base, x2: c.x[3] + 110, y2: c.base, style: "stroke:rgba(255,255,255,0.4);stroke-width:2" }, group);
  const premium = opts.premium || ep07Premium;
  const used = opts.used || premium;
  const bars = {};
  ep07Years.forEach((year, i) => {
    const x = c.x[i];
    const ph = premium[year] * c.scale;
    const uh = used[year] * c.scale;
    const ghost = ctx.el("rect", { x: x - c.bar - 4, y: c.base - ph, width: c.bar, height: ph, rx: 6, style: "fill:none;stroke:var(--tone-premium);stroke-width:2;stroke-dasharray:7 6;opacity:0.8" }, group);
    const solid = ctx.el("rect", { x: x - c.bar - 4, y: c.base - uh, width: c.bar, height: uh, rx: 6, style: "fill:var(--tone-premium);fill-opacity:0.85" }, group);
    const p = opts.paid ? opts.paid[year] : 0;
    const paid = ctx.el("rect", { x: x + 4, y: c.base - p * c.scale, width: c.bar, height: p * c.scale, rx: 6, style: "fill:var(--tone-paid);fill-opacity:0.9" }, group);
    sceneText(ctx, group, `${year}`, x, c.base + 34, { anchor: "middle", size: 26 });
    bars[year] = { ghost, solid, paid, x };
  });
  /** Animate one year's solid bar to a height in AED thousands. */
  const toHeight = async (rect, value, ms) => {
    const h = value * c.scale;
    const from = { y: `${rect.getAttribute("y")}px`, height: `${rect.getAttribute("height")}px` };
    await ctx.animate(rect, [from, { y: `${c.base - h}px`, height: `${h}px` }], { duration: ms, easing: "ease-in-out" });
    rect.setAttribute("y", c.base - h);
    rect.setAttribute("height", h);
  };
  return {
    group, bars,
    /** Shrink every premium bar to its used-up size. @returns {Promise<void>} */
    shrink: (values, ms = 1200, years = ep07Years) => Promise.all(years.map((y) => toHeight(bars[y].solid, values[y], ms))),
    /** Pour paid into the paid bars. @returns {Promise<void>} */
    pour: (values, ms = 1200, years = ep07Years) => Promise.all(years.map((y) => toHeight(bars[y].paid, values[y], ms))),
    /** Move the ghost (full premium) bars, e.g. to on-level premium. @returns {Promise<void>} */
    setPremium: (values, ms = 900, years = ep07Years) => Promise.all(years.map(async (y) => {
      await toHeight(bars[y].ghost, values[y], ms);
      await toHeight(bars[y].solid, values[y], ms);
    })),
  };
}

/**
 * A figure row under the chart: a label at the left and one value per year under its bar.
 *
 * @param {Object} ctx Scene context.
 * @param {Element} parent Where to draw.
 * @param {number} row Row number (0 = first row under the years).
 * @param {string} label The row's name.
 * @param {string[]} values One text per year.
 * @param {string} [tone] A data tone.
 * @returns {{group: Element, cells: Element[]}} The row (starts hidden).
 */
export function ep07Row(ctx, parent, row, label, values, tone) {
  const c = ep07Chart;
  const y = c.rowY + 38 + row * c.rowStep;
  const group = ctx.el("g", { style: "opacity:0" }, parent);
  sceneText(ctx, group, label, c.rowX, y, { size: 24, tone });
  const cells = values.map((v, i) => sceneText(ctx, group, v, c.x[i], y, { anchor: "middle", size: 26, tone }));
  return { group, cells };
}

/**
 * Draw an equation from pieces and build it term by term.
 * A piece is a string (an operator if it is one of × ÷ = + −) or [text, tone].
 *
 * @param {Object} ctx Scene context.
 * @param {Array<string|Array<string>>} pieces The terms, in order.
 * @param {{x: number, y: number, size?: number, align?: string, instant?: boolean}} at Where (baseline).
 * @returns {Promise<Object>} The drawing.
 */
export async function ep07Equation(ctx, pieces, at) {
  const ops = new Set(["×", "÷", "=", "+", "−", "(", ")"]);
  const ids = [];
  const items = pieces.map((piece, i) => {
    const id = `t${i}`;
    ids.push(id);
    const [text, tone] = Array.isArray(piece) ? piece : [piece, null];
    if (ops.has(text)) return fOp(text, { id });
    if (/^[\d.,−-]+%?$/.test(text)) return fNum(text, { id, tone });
    return fText(text, { id, tone });
  });
  const drawing = formulaDraw(ctx, fRow(items), { x: at.x, y: at.y, size: at.size || 40, align: at.align || "left" });
  if (!at.instant) await formulaSteps(ctx, drawing, ids, 100);
  return drawing;
}

/**
 * A code card: a dark panel with monospace lines; comments in the sand accent.
 *
 * @param {Object} ctx Scene context.
 * @param {string[]} lines The code.
 * @param {{x?: number, y?: number, width?: number, size?: number}} [at] Where.
 * @returns {Element} The card's group (starts hidden).
 */
export function ep07CodeCard(ctx, lines, at = {}) {
  const x = at.x || 150;
  const y = at.y || 100;
  const size = at.size || 24;
  const step = size * 1.6;
  const g = ctx.el("g", { style: "opacity:0" });
  ctx.el("rect", { x, y, width: at.width || 1300, height: lines.length * step + 46, rx: 18, style: "fill:rgba(0,0,0,0.38);stroke:rgba(247,215,116,0.35)" }, g);
  lines.forEach((line, i) => {
    const hash = line.indexOf("#");
    const t = ctx.el("text", { class: "scene-label", x: x + 34, y: y + 48 + i * step, style: `font-family:ui-monospace,Menlo,Consolas,monospace;font-size:${size}px` }, g);
    const code = hash >= 0 ? line.slice(0, hash) : line;
    t.textContent = code.replace(/ /g, " ");
    if (hash >= 0) {
      const note = ctx.el("tspan", { style: "fill:var(--tone-accent)" }, t);
      note.textContent = line.slice(hash).replace(/ /g, " ");
    }
  });
  return g;
}

/**
 * Horizontal bars with a label and a value each (e.g. three reserves side by side).
 *
 * @param {Object} ctx Scene context.
 * @param {Element} parent Where to draw.
 * @param {{label: string, value: number, text: string, tone: string}[]} rows The bars.
 * @param {{x: number, y: number, scale: number, step?: number, labelWidth?: number}} at Where.
 * @returns {Element[]} One group per bar (start hidden).
 */
export function ep07HBars(ctx, parent, rows, at) {
  const step = at.step || 64;
  return rows.map((row, i) => {
    const y = at.y + i * step;
    const g = ctx.el("g", { style: "opacity:0" }, parent);
    sceneText(ctx, g, row.label, at.x, y + 10, { size: 26 });
    const x0 = at.x + (at.labelWidth || 330);
    ctx.el("rect", { x: x0, y: y - 18, width: row.value * at.scale, height: 36, rx: 8, style: `fill:var(--tone-${row.tone});fill-opacity:0.85` }, g);
    sceneText(ctx, g, row.text, x0 + row.value * at.scale + 16, y + 10, { size: 28, tone: row.tone });
    return g;
  });
}
