/**
 * ep14_world.js — shared pictures and figures for episode 14 (The Repair Shop): the Tiny
 * Triangle's figures from the course bible with episode 14's own plug-in figures (repair
 * tickets, sensitivity tests, the reserve memo), and the drawing pieces every scene uses: a
 * repair ticket, a small triangle, an equation built term by term, a table and a code card.
 */

import { bibleFigures } from "../bible/figures.js";
import { triangleDraw } from "../shared/triangle_draw.js";
import { resText, resFactor } from "../shared/reserving_math.js";
import { formulaDraw } from "../../interfaces/formula/formula_draw.js";
import { fNum, fOp, fRow, fText } from "../../domain/formula/formula_nodes.js";
import { formulaSteps } from "../shared/formula_steps.js";
import { sceneText } from "../shared/scene_draw.js";

/** The Tiny Triangle figures (course bible) and episode 14's own figures. */
export const ep14T = bibleFigures.tiny;
export const ep14X = bibleFigures.ep14;
export const ep14Years = ep14T.years;
export const ep14Sens = ep14X.sensitivity;
export const ep14Memo = ep14X.memo;
/** The label every variant triangle carries. */
export const ep14Ill = "Illustration, not the Tiny Triangle";

/** A factor as text, 4 dp. @param {number} v @returns {string} */
export function ep14F(v) { return resText(v, 4); }

/** An amount as text, 2 dp. @param {number} v @returns {string} */
export function ep14M(v) { return resText(v, 2); }

/** A ratio as a percentage, 1 dp by default: 0.8421 → "84.2%". @param {number} v @param {number} [places] @returns {string} */
export function ep14Pct(v, places = 1) { return `${resText(v * 100, places)}%`; }

/** A signed change: "+9.25" or "−9.23". @param {number} v @returns {string} */
export function ep14Signed(v) { return `${v >= 0 ? "+" : ""}${resText(v, 2)}`; }

/** A list as words: "a, b and c". @param {string[]} items @returns {string} */
export function ep14List(items) { return items.join(", ").replace(/, ([^,]+)$/, " and $1"); }

/**
 * A repair ticket: a tag with a punched hole, its number in the accent, a title and a symptom.
 *
 * @param {Object} ctx Scene context.
 * @param {{x: number, y: number, no: number|string, title: string, lines?: string[], width?: number, hidden?: boolean}} spec Layout.
 * @returns {Element} The ticket's group.
 */
export function ep14Ticket(ctx, spec) {
  const w = spec.width || 520;
  const lines = spec.lines || [];
  const h = 96 + lines.length * 34;
  const g = ctx.el("g", { style: spec.hidden ? "opacity:0" : "" });
  ctx.el("rect", { x: spec.x, y: spec.y, width: w, height: h, rx: 14, style: "fill:rgba(255,122,69,0.10);stroke:var(--tone-accent);stroke-width:2.5" }, g);
  ctx.el("circle", { cx: spec.x + 30, cy: spec.y + 30, r: 9, style: "fill:#262626;stroke:var(--tone-accent);stroke-width:2" }, g);
  sceneText(ctx, g, `TICKET ${spec.no}`, spec.x + 54, spec.y + 40, { size: 24, tone: "accent" });
  sceneText(ctx, g, spec.title, spec.x + 24, spec.y + 80, { size: 27 });
  lines.forEach((line, i) => sceneText(ctx, g, line, spec.x + 24, spec.y + 116 + i * 34, { size: 22 }).style.opacity = "0.85");
  return g;
}

/**
 * Draw a triangle (any values by year) with its title, unit and an optional illustration label.
 *
 * @param {Object} ctx Scene context.
 * @param {Object<string, number[]>} values Cumulative values by year.
 * @param {{x?: number, y?: number, title?: string, tone?: string, cellW?: number, cellH?: number, size?: number, ill?: boolean, places?: number}} [opts] Options.
 * @returns {Object} The drawing (triangle_draw.js).
 */
export function ep14Tri(ctx, values, opts = {}) {
  const x = opts.x || 300;
  const y = opts.y || 200;
  const tri = triangleDraw(ctx, ctx.root, {
    x, y, years: ep14Years, ages: ep14T.ages, values, tone: opts.tone || "paid",
    title: opts.title || "Paid claims, cumulative", unit: "AED thousands", cellW: opts.cellW || 130,
    cellH: opts.cellH || 64, size: opts.size || 28, places: opts.places || 0,
  });
  if (opts.ill) sceneText(ctx, ctx.root, ep14Ill, x - 150, y - 128, { size: 20, tone: "accent" });
  return tri;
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
export async function ep14Equation(ctx, pieces, at) {
  const ops = new Set(["×", "÷", "=", "+", "−", "(", ")"]);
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
  const drawing = formulaDraw(ctx, fRow(items), { x: at.x, y: at.y, size: at.size || 36, align: at.align || "left" });
  if (!at.instant) await formulaSteps(ctx, drawing, ids, 90);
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
export function ep14Table(ctx, parent, spec) {
  const size = spec.size || 26;
  const step = spec.step || 50;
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
 * A code card: dark plate, monospaced lines (spaces kept), hidden until faded in.
 *
 * @param {Object} ctx Scene context.
 * @param {string[]} lines Code lines.
 * @param {{x?: number, y?: number, width?: number, size?: number}} [opts] Layout.
 * @returns {Element} The card's group.
 */
export function ep14Code(ctx, lines, opts = {}) {
  const x = opts.x || 160;
  const y = opts.y || 60;
  const size = opts.size || 23;
  const step = size * 1.55;
  const g = ctx.el("g", { style: "opacity:0" });
  ctx.el("rect", { x, y, width: opts.width || 1280, height: lines.length * step + 44, rx: 18, style: "fill:rgba(0,0,0,0.4);stroke:rgba(255,122,69,0.45)" }, g);
  lines.forEach((line, i) => {
    const node = sceneText(ctx, g, line.replace(/ /g, " "), x + 32, y + 44 + i * step, { size });
    node.style.fontFamily = "ui-monospace, Menlo, Consolas, monospace";
    if (line.trim().startsWith("#")) node.style.opacity = "0.6";
  });
  return g;
}

/**
 * Horizontal bars from a zero line (negative values go left), with a label and value each.
 *
 * @param {Object} ctx Scene context.
 * @param {Element} parent Where to draw.
 * @param {{x0: number, y: number, scale?: number, fit?: number, step?: number, rows: {label: string, value: number, tone: string, text?: string}[]}} spec Layout.
 * @returns {Element[]} One group per bar.
 */
export function ep14Bars(ctx, parent, spec) {
  const step = spec.step || 64;
  const scale = spec.fit ? spec.fit / Math.max(...spec.rows.map((r) => Math.abs(r.value))) : spec.scale;
  return spec.rows.map((row, i) => {
    const g = ctx.el("g", { style: "opacity:0" }, parent);
    const y = spec.y + i * step;
    const w = Math.abs(row.value) * scale;
    const x = row.value >= 0 ? spec.x0 : spec.x0 - w;
    ctx.el("rect", { x, y, width: Math.max(2, w), height: step - 18, rx: 6, style: `fill:var(--tone-${row.tone});fill-opacity:0.8` }, g);
    sceneText(ctx, g, row.label, spec.x0 - (row.value < 0 ? w : 0) - 16, y + step / 2, { anchor: "end", size: 24 });
    sceneText(ctx, g, row.text || ep14M(row.value), spec.x0 + (row.value >= 0 ? w : 0) + 14, y + step / 2, { size: 24, tone: row.tone });
    return g;
  });
}

/**
 * A block of text lines, hidden until faded in. A line is a string or [text, tone].
 *
 * @param {Object} ctx Scene context.
 * @param {Array<string|Array<string>>} lines The lines.
 * @param {{x: number, y: number, size?: number, step?: number, parent?: Element}} at Layout.
 * @returns {Element} The block's group.
 */
export function ep14Notes(ctx, lines, at) {
  const g = ctx.el("g", { style: "opacity:0" }, at.parent);
  lines.forEach((line, i) => {
    const [text, tone] = Array.isArray(line) ? line : [line, undefined];
    sceneText(ctx, g, text, at.x, at.y + i * (at.step || 44), { size: at.size || 26, tone });
  });
  return g;
}

/** A year's row of a figure list, by year. @param {{year: number}[]} rows @param {number} year @returns {Object} The row. */
export function ep14Row(rows, year) { return rows.find((r) => r.year === year); }

/** A link ratio from a triangle's values: column j+1 ÷ column j, 4 dp. @param {Object} values @param {number} year @param {number} j @returns {number} Ratio. */
export function ep14Link(values, year, j) { return resFactor(values[year][j + 1] / values[year][j]); }

/** A whole number with a true minus sign: -4 becomes "−4". @param {number} v @returns {string} Text. */
export function ep14Int(v) { return v < 0 ? `−${-v}` : `${v}`; }
