/**
 * ep01_world.js — shared pictures and figures for episode 1 (The Accident): the crash's
 * figures from the course bible (plug-in figures_ep01.py), the small motor book's latest
 * values, text formats for dirham amounts and dates, a stacked bar that splits the
 * insurer's view into paid, case reserve and IBNR, and an equation built term by term.
 */

import { bibleFigures } from "../bible/figures.js";
import { resText } from "../shared/reserving_math.js";
import { sceneText } from "../shared/scene_draw.js";
import { formulaDraw } from "../../interfaces/formula/formula_draw.js";
import { fNum, fOp, fRow, fText } from "../../domain/formula/formula_nodes.js";
import { formulaSteps } from "../shared/formula_steps.js";

/** The crash (AED, not thousands). */
export const ep01Crash = bibleFigures.ep01.crash;
export const ep01Od = ep01Crash.own_damage;
export const ep01Inj = ep01Crash.injury;
export const ep01Snap = ep01Crash.snapshots;

/** The small motor book (AED thousands). */
export const ep01T = bibleFigures.tiny;
export const ep01Years = ep01T.years;
export const ep01Case = ep01T.incurred_cl.case_reserves;
/** Latest paid and incurred by year. @param {string} kind @param {number} year @returns {number} */
export function ep01Latest(kind, year) { const row = ep01T.data[kind][`${year}`]; return row[row.length - 1]; }

/** Whole dirhams with thousands commas: 133400 → "133,400". @param {number} v @returns {string} */
export function ep01Aed(v) {
  const s = String(Math.round(Math.abs(v))).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return v < 0 ? `−${s}` : s;
}

/** AED thousands, 2 dp, as the bible writes them. @param {number} v @returns {string} */
export function ep01K(v) { return resText(v, 2); }

const ep01Months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** "2023-03-03" → "3 March 2023" (or "3 March" with `short`). @returns {string} */
export function ep01Date(iso, short = false) {
  const [y, m, d] = iso.split("-").map(Number);
  return short ? `${d} ${ep01Months[m - 1]}` : `${d} ${ep01Months[m - 1]} ${y}`;
}

/** One event of the crash by part and kind (the nth of that kind). @returns {Object} */
export function ep01Event(part, kind, n = 0) {
  return ep01Crash.events.filter((e) => e.part === part && e.kind === kind)[n];
}

/** The three parts of the view, their tones and names. */
export const ep01Parts = [
  { key: "paid", name: "Paid", tone: "paid" },
  { key: "case", name: "Case reserve", tone: "case" },
  { key: "ibnr", name: "IBNR", tone: "ibnr" },
];

/**
 * A stacked bar of one snapshot: paid, case reserve, IBNR, on the scale of the crash's
 * ultimate. Each segment is its own group (hidden) so a beat can fade it in.
 *
 * @param {Object} ctx Scene context.
 * @param {Object} snap A snapshot from the bible.
 * @param {{x: number, y: number, width: number, height?: number}} at Where.
 * @returns {{paid: Element, case: Element, ibnr: Element, scale: number}} Segment groups.
 */
export function ep01Bar(ctx, snap, at) {
  const height = at.height || 90;
  const scale = at.width / ep01Crash.ultimate;
  const out = { scale };
  let x = at.x;
  for (const part of ep01Parts) {
    const g = ctx.el("g", { style: "opacity:0" });
    const w = snap[part.key] * scale;
    if (w > 0) {
      ctx.el("rect", { x, y: at.y, width: w, height, rx: 8, style: `fill:var(--tone-${part.tone});fill-opacity:0.85` }, g);
      if (w > 130) sceneText(ctx, g, ep01Aed(snap[part.key]), x + w / 2, at.y + height / 2 + 11, { anchor: "middle", size: 30 }).style.fill = "var(--colour-ink)";
    }
    out[part.key] = g;
    x += w;
  }
  return out;
}

/**
 * The legend under a bar: name and amount for each part, at fixed places.
 *
 * @returns {Object<string, Element>} One group per part (hidden).
 */
export function ep01Legend(ctx, snap, y, xs = [200, 600, 1000]) {
  const out = {};
  ep01Parts.forEach((part, i) => {
    const g = ctx.el("g", { style: "opacity:0" });
    ctx.el("rect", { x: xs[i], y: y - 22, width: 26, height: 26, rx: 5, style: `fill:var(--tone-${part.tone})` }, g);
    sceneText(ctx, g, `${part.name}: ${ep01Aed(snap[part.key])}`, xs[i] + 40, y, { size: 30, tone: part.tone });
    out[part.key] = g;
  });
  return out;
}

/**
 * A bracket over a stretch of the bar with a label above it.
 *
 * @returns {Element} Its group (hidden).
 */
export function ep01Bracket(ctx, x1, x2, y, label, tone) {
  const g = ctx.el("g", { style: "opacity:0" });
  ctx.el("path", { d: `M${x1} ${y + 14} V${y} H${x2} V${y + 14}`, style: `fill:none;stroke:var(--tone-${tone});stroke-width:3` }, g);
  sceneText(ctx, g, label, x1, y - 12, { size: 26, tone });
  return g;
}

/**
 * Draw an equation from pieces and build it term by term. A piece is a string (an operator
 * if it is one of × ÷ = + −) or [text, tone].
 *
 * @returns {Promise<Object>} The drawing.
 */
export async function ep01Equation(ctx, pieces, at) {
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
  if (!at.instant) await formulaSteps(ctx, drawing, ids, 100);
  return drawing;
}

/** paid + case + IBNR = ultimate, as equation pieces for one snapshot. @returns {Array} */
export function ep01UltPieces(snap) {
  return [[ep01Aed(snap.paid), "paid"], "+", [ep01Aed(snap.case), "case"], "+", [ep01Aed(snap.ibnr), "ibnr"], "=", [ep01Aed(snap.ultimate), "ultimate"]];
}
