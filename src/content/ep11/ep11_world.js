/**
 * ep11_world.js — shared pictures and figures for episode 11 (The Thousand Futures): the
 * Tiny Triangle's ODP fit and one pseudo-triangle (mechanics only), the real bootstrap on a
 * CAS private passenger auto triangle (bibleFigures.ep11, fixed seed), and drawing helpers:
 * an equation built term by term, a histogram, a small residual grid and a code card.
 */

import { bibleFigures } from "../bible/figures.js";
import { resText } from "../shared/reserving_math.js";
import { formulaDraw } from "../../interfaces/formula/formula_draw.js";
import { fNum, fOp, fRow, fText } from "../../domain/formula/formula_nodes.js";
import { formulaSteps } from "../shared/formula_steps.js";
import { sceneText } from "../shared/scene_draw.js";

/** The Tiny Triangle (course bible) and episode 11's own figures. */
export const ep11T = bibleFigures.tiny;
export const ep11X = bibleFigures.ep11;
export const ep11Odp = ep11X.tiny;
export const ep11Pseudo = ep11X.tiny_pseudo;
export const ep11Real = ep11X.real;
export const ep11Sum = ep11Real.summary;
export const ep11Dice = ep11X.dice;
export const ep11Neg = ep11X.negative;
export const ep11Years = ep11T.years;
export const ep11Ages = ep11T.ages;

/** A factor or ratio, 4 dp. @param {number} v @returns {string} */
export function ep11F(v) { return resText(v, 4); }

/** An amount, 2 dp. @param {number} v @returns {string} */
export function ep11M(v) { return resText(v, 2); }

/**
 * A whole amount with thousands separators: 70634 → "70,634" (US$ thousands on screen).
 *
 * @param {number} v The amount.
 * @returns {string} Text.
 */
export function ep11K(v) {
  const n = Math.round(Math.abs(v));
  const text = String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return v < 0 ? `−${text}` : text;
}

/** A percentile from the full run. @param {number} p e.g. 75 or 99.5 @returns {number} */
export function ep11Pct(p) { return ep11Sum.percentiles.find((x) => x.p === p).value; }

/** A percentile's name: 75 → "75th", 99.5 → "99.5th". @param {number} p @returns {string} */
export function ep11Th(p) { return `${p}th`; }

/** A list as words: "a, b and c". @param {string[]} items @returns {string} */
export function ep11List(items) { return items.join(", ").replace(/, ([^,]+)$/, " and $1"); }

/** The real data's label, said on screen wherever the real triangle appears. */
export const ep11Source = `CAS database · private passenger auto · company ${ep11Real.grcode} · paid · end-${ep11Real.as_at} · US$ thousands`;

/**
 * Draw an equation from pieces and build it term by term.
 * A piece is a string (an operator if it is one of × ÷ = + − ( ) √) or [text, tone].
 *
 * @param {Object} ctx Scene context.
 * @param {Array<string|Array<string>>} pieces The terms, in order.
 * @param {{x: number, y: number, size?: number, align?: string, instant?: boolean, parent?: Element}} at Where.
 * @returns {Promise<Object>} The drawing.
 */
export async function ep11Equation(ctx, pieces, at) {
  const ops = new Set(["×", "÷", "=", "+", "−", "(", ")", "≈"]);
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
  const drawing = formulaDraw(ctx, fRow(items), { x: at.x, y: at.y, size: at.size || 38, align: at.align || "left", parent: at.parent });
  if (!at.instant) await formulaSteps(ctx, drawing, ids, 90);
  return drawing;
}

/**
 * A histogram: one bar per bin, an axis with labels in US$ thousands, bars grow on `set`.
 *
 * @param {Object} ctx Scene context.
 * @param {Element} parent Where to draw.
 * @param {{x: number, y: number, width: number, height: number, lo: number, binWidth: number, bins: number,
 *   ticks: number[], tone?: string}} spec Bottom-left corner (x, y), size and bins.
 * @returns {{bars: Element[], xOf: function(number): number, set: function(number[], number=): void, group: Element}} The chart.
 */
export function ep11Histogram(ctx, parent, spec) {
  const group = ctx.el("g", {}, parent);
  const step = spec.width / spec.bins;
  const xOf = (v) => spec.x + ((v - spec.lo) / (spec.binWidth * spec.bins)) * spec.width;
  ctx.el("line", { x1: spec.x, y1: spec.y, x2: spec.x + spec.width, y2: spec.y, style: "stroke:rgba(255,255,255,0.55);stroke-width:2" }, group);
  for (const t of spec.ticks) {
    ctx.el("line", { x1: xOf(t), y1: spec.y, x2: xOf(t), y2: spec.y + 10, style: "stroke:rgba(255,255,255,0.55);stroke-width:2" }, group);
    sceneText(ctx, group, ep11K(t), xOf(t), spec.y + 36, { anchor: "middle", size: 22 });
  }
  const bars = [];
  for (let k = 0; k < spec.bins; k += 1) {
    bars.push(ctx.el("rect", { x: spec.x + k * step + 1.5, y: spec.y, width: Math.max(1, step - 3), height: 0, rx: 3, style: `fill:var(--tone-${spec.tone || "accent"});fill-opacity:0.75` }, group));
  }
  return {
    group, bars, xOf,
    /** Set bar heights from counts, scaled so `max` fills the height. */
    set(counts, max) {
      const top = max || Math.max(...counts, 1);
      counts.forEach((c, k) => {
        const h = (c / top) * spec.height;
        bars[k].setAttribute("y", String(spec.y - h));
        bars[k].setAttribute("height", String(h));
      });
    },
  };
}

/**
 * A small residual grid: one square per cell of a triangle, shaded by the residual's sign and
 * size (accent for positive, ultimate blue for negative).
 *
 * @param {Object} ctx Scene context.
 * @param {Element} parent Where to draw.
 * @param {{x: number, y: number, rows: number, size?: number}} spec Top-left and shape.
 * @returns {{paint: function(Object<string, number[]>, number[]): void}} Paint residuals by year.
 */
export function ep11Grid(ctx, parent, spec) {
  const size = spec.size || 26;
  const cells = [];
  for (let i = 0; i < spec.rows; i += 1) {
    const row = [];
    for (let j = 0; j < spec.rows - i; j += 1) {
      row.push(ctx.el("rect", { x: spec.x + j * size, y: spec.y + i * size, width: size - 3, height: size - 3, rx: 3, style: "fill:rgba(255,255,255,0.1)" }, parent));
    }
    cells.push(row);
  }
  return {
    paint(byYear, years) {
      years.forEach((year, i) => {
        (byYear[year] || []).forEach((r, j) => {
          const strength = Math.min(1, 0.2 + Math.abs(r) / 2.5);
          cells[i][j].setAttribute("style", `fill:var(--tone-${r >= 0 ? "accent" : "ultimate"});fill-opacity:${strength.toFixed(2)}`);
        });
      });
    },
  };
}

/**
 * A code card: dark plate, monospaced lines (spaces kept).
 *
 * @param {Object} ctx Scene context.
 * @param {string[]} lines Code lines.
 * @param {{x?: number, y?: number, width?: number, size?: number}} [opts] Layout.
 * @returns {Element} The card's group (hidden until faded in).
 */
export function ep11Code(ctx, lines, opts = {}) {
  const x = opts.x || 180;
  const y = opts.y || 100;
  const size = opts.size || 24;
  const step = size * 1.55;
  const g = ctx.el("g", { style: "opacity:0" });
  ctx.el("rect", { x, y, width: opts.width || 1240, height: lines.length * step + 46, rx: 18, style: "fill:rgba(0,0,0,0.35);stroke:rgba(230,156,255,0.35)" }, g);
  lines.forEach((line, i) => {
    const node = sceneText(ctx, g, line.replace(/ /g, " "), x + 34, y + 48 + i * step, { size, cls: "scene-label ep11-code" });
    node.style.fontFamily = "ui-monospace, Menlo, Consolas, monospace";
  });
  return g;
}

/**
 * A card with a heading and lines of text (used for traps and summaries).
 *
 * @param {Object} ctx Scene context.
 * @param {{x: number, y: number, width: number, title: string, lines: string[], tone?: string}} spec Card.
 * @returns {Element} The group (hidden until faded in).
 */
export function ep11Card(ctx, spec) {
  const g = ctx.el("g", { style: "opacity:0" });
  const h = 86 + spec.lines.length * 44;
  ctx.el("rect", { x: spec.x, y: spec.y, width: spec.width, height: h, rx: 18, style: `fill:rgba(255,255,255,0.05);stroke:var(--tone-${spec.tone || "accent"});stroke-width:2` }, g);
  sceneText(ctx, g, spec.title, spec.x + 30, spec.y + 52, { size: 30, tone: spec.tone || "accent" });
  spec.lines.forEach((line, i) => sceneText(ctx, g, line, spec.x + 30, spec.y + 100 + i * 44, { size: 25 }));
  return g;
}
