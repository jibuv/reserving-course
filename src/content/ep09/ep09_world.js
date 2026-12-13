/**
 * ep09_world.js — shared pictures and figures for episode 9 (The Price Tag): the Tiny
 * Triangle's counts, severities and inflation from the course bible and the episode's own
 * plug-in (figures_ep09.py), a triangle drawn the course's way, price-tag coins, a code card
 * and a term-by-term equation. Tones: counts = paper, severity coins = ultimate sky,
 * inflation and the index = the world's lime accent, paid = paid teal.
 */

import { bibleFigures } from "../bible/figures.js";
import { triangleDraw } from "../shared/triangle_draw.js";
import { resText } from "../shared/reserving_math.js";
import { formulaDraw } from "../../interfaces/formula/formula_draw.js";
import { fNum, fOp, fRow, fText } from "../../domain/formula/formula_nodes.js";
import { formulaSteps } from "../shared/formula_steps.js";
import { sceneText } from "../shared/scene_draw.js";

/** The Tiny Triangle figures (course bible). */
export const ep09T = bibleFigures.tiny;
export const ep09Years = ep09T.years;
export const ep09Ages = ep09T.ages;
export const ep09Counts = ep09T.data.counts;
export const ep09Ccl = ep09T.counts_cl;
export const ep09Pcl = ep09T.paid_cl;
/** Episode 9's own figures (plug-in figures_ep09.py). */
export const ep09X = bibleFigures.ep09;
/** Deflate, project, re-inflate. */
export const ep09D = ep09X.dpr;
/** Severity in 2024 money, superimposed inflation, frequency-severity. */
export const ep09S = ep09X.severity_story;

/** The bible's inflation rate as words ("5%") and as one year's factor ("1.05"). */
export const ep09RatePct = `${resText(ep09X.rate * 100, 0)}%`;
export const ep09Step = resText(1 + ep09X.rate, 2);

/** A factor as text, 4 dp. @param {number} v @returns {string} */
export function ep09F(v) { return resText(v, 4); }

/** An amount as text, 2 dp. @param {number} v @returns {string} */
export function ep09M(v) { return resText(v, 2); }

/** A percentage as text, 1 dp: 26.2 → "26.2%". @param {number} v @returns {string} */
export function ep09P(v) { return `${resText(v, 1)}%`; }

/** A list as words: [a, b, c] → "a, b and c". @param {string[]} items @returns {string} */
export function ep09List(items) { return items.join(", ").replace(/, ([^,]+)$/, " and $1"); }

/** Inflation factor for n years at the bible's rate, 4 dp. @param {number} n @returns {number} */
export function ep09G(n) { return ep09X.growth[`${n}`]; }

/** A paid chain-ladder row by year. @param {number} year @returns {Object} */
export function ep09PaidRow(year) { return ep09Pcl.rows.find((r) => r.year === year); }

/** A count chain-ladder row by year. @param {number} year @returns {Object} */
export function ep09CountRow(year) { return ep09Ccl.rows.find((r) => r.year === year); }

/** Severity in AED, whole dirhams with a thousands comma: 6.72 → "AED 6,720". @returns {string} */
export function ep09Aed(v) { return `AED ${Math.round(v * 1000).toLocaleString("en-GB")}`; }

/**
 * Draw a triangle the course's way (default: reported claim counts at the standard place).
 *
 * @param {Object} ctx Scene context.
 * @param {{values?: Object, tone?: string, title?: string, unit?: string, x?: number, y?: number,
 *   cellW?: number, cellH?: number, size?: number, places?: number}} [opts] Options.
 * @returns {Object} The triangle drawing.
 */
export function ep09Triangle(ctx, opts = {}) {
  return triangleDraw(ctx, ctx.root, {
    x: opts.x || 330, y: opts.y || 180, years: ep09Years, ages: ep09Ages,
    values: opts.values || ep09Counts, tone: opts.tone || "paper", places: opts.places,
    title: opts.title || "Reported claim counts, cumulative", unit: opts.unit || "number of claims",
    cellW: opts.cellW, cellH: opts.cellH, size: opts.size,
  });
}

/**
 * A coin: a circle in the severity tone with its value inside, centred at (cx, cy).
 *
 * @param {Object} ctx Scene context.
 * @param {Element} parent Where to draw.
 * @param {number} cx Centre x.
 * @param {number} cy Centre y.
 * @param {number} r Radius.
 * @param {string} label The text inside.
 * @returns {Element} The coin's group (starts hidden).
 */
export function ep09Coin(ctx, parent, cx, cy, r, label) {
  const g = ctx.el("g", { style: "opacity:0" }, parent);
  ctx.el("circle", { cx, cy, r, style: "fill:rgba(127,200,255,0.18);stroke:var(--tone-ultimate);stroke-width:4" }, g);
  ctx.el("circle", { cx, cy, r: r - 9, style: "fill:none;stroke:var(--tone-ultimate);stroke-width:1.5;stroke-opacity:0.6" }, g);
  sceneText(ctx, g, label, cx, cy + 8, { anchor: "middle", tone: "ultimate", size: 24 });
  return g;
}

/**
 * A price tag: a lime-edged label with a hole, text centred, at (x, y) top-left.
 *
 * @returns {Element} The tag's group (starts hidden).
 */
export function ep09Tag(ctx, parent, x, y, top, bottom, w = 230) {
  const g = ctx.el("g", { style: "opacity:0" }, parent);
  ctx.el("path", { d: `M ${x + 34} ${y} H ${x + w} V ${y + 120} H ${x + 34} L ${x} ${y + 60} Z`, style: "fill:rgba(216,240,122,0.12);stroke:var(--tone-accent);stroke-width:3" }, g);
  ctx.el("circle", { cx: x + 30, cy: y + 60, r: 8, style: "fill:none;stroke:var(--tone-accent);stroke-width:2" }, g);
  sceneText(ctx, g, top, x + 34 + (w - 34) / 2, y + 44, { anchor: "middle", size: 24 });
  sceneText(ctx, g, bottom, x + 34 + (w - 34) / 2, y + 92, { anchor: "middle", tone: "accent", size: 34 });
  return g;
}

/**
 * A code card: a dark panel with monospace lines; comment lines in the accent.
 *
 * @param {Object} ctx Scene context.
 * @param {string[]} lines The code.
 * @param {{x?: number, y?: number, width?: number, size?: number}} [at] Where.
 * @returns {Element} The card's group (starts hidden).
 */
export function ep09CodeCard(ctx, lines, at = {}) {
  const x = at.x || 150;
  const y = at.y || 100;
  const size = at.size || 24;
  const step = size * 1.6;
  const g = ctx.el("g", { style: "opacity:0" });
  ctx.el("rect", { x, y, width: at.width || 1300, height: lines.length * step + 46, rx: 18, style: "fill:rgba(0,0,0,0.38);stroke:rgba(216,240,122,0.35)" }, g);
  lines.forEach((line, i) => {
    const t = ctx.el("text", { class: "scene-label", x: x + 32, y: y + 48 + i * step, style: `font-family:ui-monospace,Menlo,Consolas,monospace;font-size:${size}px` }, g);
    t.textContent = line.replace(/ /g, " ");
    if (line.trim().startsWith("#")) t.style.fill = "var(--tone-accent)";
  });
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
export async function ep09Equation(ctx, pieces, at) {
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

/** Severity by year (AED thousands a claim) and the price index (2021 = 100). */
export const ep09Sev = ep09X.severity;
export const ep09Ix = ep09X.index;
