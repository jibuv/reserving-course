/**
 * ep12_world.js — shared figures and pictures for episode 12 (The Balance Sheet): the Tiny
 * Triangle's cash flows, present values and duration from the course bible, episode 12's own
 * plug-in figures (expenses, margins, the liability), number formats, an equation built term
 * by term, a small table, a code card and a dated note.
 */

import { bibleFigures } from "../bible/figures.js";
import { resText } from "../shared/reserving_math.js";
import { formulaDraw } from "../../interfaces/formula/formula_draw.js";
import { fNum, fOp, fRow, fText } from "../../domain/formula/formula_nodes.js";
import { formulaSteps } from "../shared/formula_steps.js";
import { sceneFadeIn, sceneText } from "../shared/scene_draw.js";

/** The Tiny Triangle figures (course bible) and episode 12's own figures. */
export const ep12T = bibleFigures.tiny;
export const ep12X = bibleFigures.ep12;
/** The date regulatory statements are true as of. */
export const ep12AsOf = bibleFigures.as_of;
/** The same date with a non-breaking hyphen, for captions. */
export const ep12AsOfNb = ep12AsOf.replace("-", "\u2011");
export const ep12Years = ep12T.years;
export const ep12Cf = ep12T.cash_flows;
export const ep12Pv = ep12T.pv_end_year;
export const ep12Mid = ep12T.pv_mid_year;
export const ep12Dur = ep12T.duration;
export const ep12Proj = ep12T.projected_paid;
export const ep12Ulae = ep12X.ulae;
export const ep12Coc = ep12X.coc;
export const ep12Ra = ep12X.ra;
export const ep12Lic = ep12X.lic;
export const ep12Curve = ep12X.curve;
/** The discount rate as a percentage: "3%". */
export const ep12Rate = `${Math.round(ep12Pv.rate * 100)}%`;

/** An amount as text, 2 dp. @param {number} v @returns {string} */
export function ep12M(v) { return resText(v, 2); }

/** A factor or ratio as text, 4 dp. @param {number} v @returns {string} */
export function ep12F(v) { return resText(v, 4); }

/** A discount factor as shown in the bible (up to 6 dp, no trailing zeros). @param {number} v @returns {string} */
export function ep12D(v) { return `${v}`; }

/** A percentage given in per cent: 2.5 → "2.50%" with places. @param {number} v @param {number} [places] @returns {string} */
export function ep12P(v, places = 0) { return `${resText(v, places)}%`; }

/** A list as words: "a, b and c". @param {string[]} items @returns {string} */
export function ep12List(items) { return items.join(", ").replace(/, ([^,]+)$/, " and $1"); }

/** The future payment for one accident year and age index: projected cell minus the one before. */
export function ep12Pay(year, j) { return ep12Cf.by_accident_year[`${year + j}`][`${year}`]; }

/**
 * Draw an equation from pieces and build it term by term.
 * A piece is a string (an operator if it is one of × ÷ = + − ( ) →) or [text, tone].
 *
 * @param {Object} ctx Scene context.
 * @param {Array<string|Array<string>>} pieces The terms, in order.
 * @param {{x: number, y: number, size?: number, align?: string, instant?: boolean, parent?: Element}} at Where.
 * @returns {Promise<Object>} The drawing.
 */
export async function ep12Equation(ctx, pieces, at) {
  const ops = new Set(["×", "÷", "=", "+", "−", "(", ")", "→"]);
  const ids = [];
  const raw = pieces.map((piece) => (Array.isArray(piece) ? piece : [piece, null]));
  const isOp = (k) => k >= 0 && k < raw.length && ops.has(raw[k][0]);
  const items = raw.map(([text, tone], i) => {
    const id = `t${i}`;
    ids.push(id);
    if (ops.has(text)) return fOp(text, { id });
    if (/^[\d.,−-]+$/.test(text)) return fNum(text, { id, tone });
    const before = i > 0 && !isOp(i - 1) ? " " : "";
    const after = i < raw.length - 1 && !isOp(i + 1) ? " " : "";
    return fText(`${before}${text}${after}`, { id, tone });
  });
  const drawing = formulaDraw(ctx, fRow(items), { x: at.x, y: at.y, size: at.size || 40, align: at.align || "left" });
  if (!at.instant) await formulaSteps(ctx, drawing, ids, 90);
  return drawing;
}

/**
 * A small table: a header row and body rows; each column may carry a tone.
 *
 * @param {Object} ctx Scene context.
 * @param {Element} parent Where to draw.
 * @param {{x: number, y: number, widths: number[], header: string[], rows: string[][],
 *   tones?: (string|null)[], size?: number, step?: number, left?: boolean}} spec Layout and content.
 * @returns {Element[]} One group per body row (for fading in row by row).
 */
export function ep12Table(ctx, parent, spec) {
  const size = spec.size || 28;
  const step = spec.step || 52;
  const lefts = spec.widths.map((_, i) => spec.x + spec.widths.slice(0, i).reduce((s, w) => s + w, 0));
  const at = (i) => (i === 0 && spec.left ? { x: lefts[0], anchor: "start" } : { x: lefts[i] + spec.widths[i] - 12, anchor: "end" });
  spec.header.forEach((h, i) => sceneText(ctx, parent, h, at(i).x, spec.y, { anchor: at(i).anchor, size: size - 6 }));
  const total = spec.widths.reduce((s, w) => s + w, 0);
  ctx.el("line", { x1: spec.x, y1: spec.y + 14, x2: spec.x + total, y2: spec.y + 14, style: "stroke:rgba(255,255,255,0.3);stroke-width:2" }, parent);
  return spec.rows.map((row, r) => {
    const g = ctx.el("g", {}, parent);
    row.forEach((cell, i) => {
      const tone = (spec.tones || [])[i] || undefined;
      sceneText(ctx, g, cell, at(i).x, spec.y + 14 + (r + 1) * step - 12, { anchor: at(i).anchor, size, tone });
    });
    return g;
  });
}

/**
 * A code card: dark plate, monospaced lines (spaces kept).
 *
 * @param {Object} ctx Scene context.
 * @param {string[]} lines Code lines.
 * @param {{x?: number, y?: number, width?: number, size?: number}} [opts] Layout.
 * @returns {Element} The card's group (hidden until faded in).
 */
export function ep12Code(ctx, lines, opts = {}) {
  const x = opts.x || 150;
  const y = opts.y || 100;
  const size = opts.size || 24;
  const step = size * 1.55;
  const g = ctx.el("g", { style: "opacity:0" });
  ctx.el("rect", { x, y, width: opts.width || 1300, height: lines.length * step + 44, rx: 18, style: "fill:rgba(0,0,0,0.35);stroke:rgba(255,210,122,0.4)" }, g);
  lines.forEach((line, i) => {
    const node = sceneText(ctx, g, line.replace(/ /g, " "), x + 32, y + 46 + i * step, { size, cls: "scene-label ep12-code" });
    node.style.fontFamily = "ui-monospace, Menlo, Consolas, monospace";
  });
  return g;
}

/**
 * A dated note card: a heading, lines of text and the "as of" date, for regulatory facts.
 *
 * @param {Object} ctx Scene context.
 * @param {{x: number, y: number, width: number, title: string, lines: string[], size?: number}} spec Layout.
 * @returns {Element} The card's group (hidden until faded in).
 */
export function ep12Card(ctx, spec) {
  const size = spec.size || 25;
  const step = size * 1.5;
  const g = ctx.el("g", { style: "opacity:0" });
  ctx.el("rect", { x: spec.x, y: spec.y, width: spec.width, height: 86 + spec.lines.length * step, rx: 16, style: "fill:rgba(255,210,122,0.08);stroke:var(--tone-accent);stroke-width:2" }, g);
  sceneText(ctx, g, spec.title, spec.x + 26, spec.y + 42, { size: size + 3, tone: "accent" });
  sceneText(ctx, g, `As of ${ep12AsOf}`, spec.x + spec.width - 24, spec.y + 42, { size: 19, anchor: "end", cls: "scene-note" });
  spec.lines.forEach((line, i) => sceneText(ctx, g, line, spec.x + 26, spec.y + 84 + i * step, { size }));
  return g;
}

/**
 * Fade one panel out and another in.
 *
 * @param {Object} ctx Scene context.
 * @param {Element|null} from The panel to hide (or null).
 * @param {Element} to The panel to show.
 * @returns {Promise<void>}
 */
export async function ep12Swap(ctx, from, to) {
  if (from) {
    await ctx.animate(from, [{ opacity: 1 }, { opacity: 0 }], { duration: 350 });
    from.style.opacity = "0";
  }
  await sceneFadeIn(ctx, to, 800);
}
