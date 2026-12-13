/**
 * ep02_world.js — shared pictures and figures for episode 2 (The Claims Desk): the Tiny
 * Triangle and the teaching ledger from the course bible (`bibleFigures.ep02`), dates as
 * words, the ledger table, an index card for one transaction, the triangle drawn the
 * course's way, a code card, and an equation built term by term.
 */

import { bibleFigures } from "../bible/figures.js";
import { triangleDraw } from "../shared/triangle_draw.js";
import { resText } from "../shared/reserving_math.js";
import { sceneText } from "../shared/scene_draw.js";
import { formulaDraw } from "../../interfaces/formula/formula_draw.js";
import { fNum, fOp, fRow, fText } from "../../domain/formula/formula_nodes.js";
import { formulaSteps } from "../shared/formula_steps.js";

/** The Tiny Triangle figures and the ledger (course bible). */
export const ep02T = bibleFigures.tiny;
export const ep02L = bibleFigures.ep02;
export const ep02Years = ep02T.years;
export const ep02Ages = ep02T.ages;
export const ep02Rows = ep02L.transactions;

const ep02MonthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "2022-09-14" → "14 Sep 2022". @param {string} iso @returns {string} */
export function ep02Date(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${ep02MonthNames[m - 1]} ${y}`;
}

/** An amount as text, 2 dp. @param {number} v @returns {string} */
export function ep02M(v) { return resText(v, 2); }

/** A ledger row by id. @param {string} id @returns {Object} */
export function ep02Row(id) { return ep02Rows.find((r) => r.id === id); }

/** A list as words: "a, b and c". @param {Array} items @returns {string} */
export function ep02List(items) {
  return items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}

/** Where the triangle sits on most ep02 pages. */
export const ep02TriAt = { x: 330, y: 190 };

/**
 * Draw a triangle at the standard place (cumulative paid unless told otherwise).
 *
 * @param {Object} ctx Scene context.
 * @param {{values?: Object, tone?: string, title?: string, unit?: string, x?: number, y?: number, cellW?: number, size?: number}} [opts] Options.
 * @returns {Object} The triangle drawing.
 */
export function ep02Triangle(ctx, opts = {}) {
  return triangleDraw(ctx, ctx.root, {
    x: opts.x || ep02TriAt.x, y: opts.y || ep02TriAt.y, years: ep02Years, ages: ep02Ages,
    values: opts.values || ep02T.data.paid, tone: opts.tone || "paid",
    title: opts.title || "Paid claims, cumulative", unit: opts.unit || "AED thousands", cellW: opts.cellW, size: opts.size,
  });
}

const ep02LedgerCols = [
  ["Row", 0], ["Claim", 90], ["Accident", 200], ["Reported", 390], ["Paid on", 580], ["Paid", 820], ["Case change", 960],
];

/**
 * The ledger as a table: a header and one line per row.
 *
 * @param {Object} ctx Scene context.
 * @param {Object[]} rows Ledger rows.
 * @param {{x: number, y: number, step?: number}} at Top-left of the header.
 * @returns {{group: Element, lines: Map<string, Element>, cols: Object, step: number}} The table.
 */
export function ep02Ledger(ctx, rows, at) {
  const step = at.step || 46;
  const group = ctx.el("g", {});
  ep02LedgerCols.forEach(([name, dx]) => {
    const right = { Paid: 900, "Case change": 1120 }[name];
    sceneText(ctx, group, name, at.x + (right || dx), at.y, { size: 22, cls: "scene-note", anchor: right ? "end" : "start" });
  });
  ctx.el("line", { x1: at.x, x2: at.x + 1180, y1: at.y + 14, y2: at.y + 14, style: "stroke:rgba(255,255,255,0.3);stroke-width:2" }, group);
  const lines = new Map();
  rows.forEach((r, i) => {
    const y = at.y + 50 + i * step;
    const g = ctx.el("g", {}, group);
    const cells = [r.id, r.claim, ep02Date(r.accident), ep02Date(r.report), ep02Date(r.paid_on)];
    cells.forEach((text, k) => sceneText(ctx, g, text, at.x + ep02LedgerCols[k][1], y, { size: 26 }));
    sceneText(ctx, g, ep02M(r.paid), at.x + 900, y, { size: 26, tone: "paid", anchor: "end" });
    const caseText = r.case_change === 0 ? "–" : `${r.case_change > 0 ? "+" : ""}${ep02M(r.case_change)}`;
    sceneText(ctx, g, caseText, at.x + 1120, y, { size: 26, tone: "case", anchor: "end" });
    lines.set(r.id, g);
  });
  const cols = Object.fromEntries(ep02LedgerCols.map(([name, dx]) => [name, at.x + dx]));
  return { group, lines, cols, step };
}

/**
 * An index card for one transaction, top-left at (x, y), 380 wide; 150 high, or 178 with the
 * policy date.
 *
 * @param {Object} ctx Scene context.
 * @param {Element} parent Where to draw.
 * @param {Object} r A ledger row.
 * @param {number} x Left.
 * @param {number} y Top.
 * @param {{policy?: boolean, title?: string}} [opts] Add the policy date; a title instead of the row id.
 * @returns {Element} The card's group.
 */
export function ep02Card(ctx, parent, r, x, y, opts = {}) {
  const g = ctx.el("g", {}, parent);
  const lines = [
    ...(opts.policy ? [`Policy written ${ep02Date(r.policy)}`] : []),
    `Accident ${ep02Date(r.accident)}`,
    `Reported ${ep02Date(r.report)}`,
    `Paid ${ep02M(r.paid)} on ${ep02Date(r.paid_on)}`,
  ];
  ctx.el("rect", { x, y, width: 380, height: 66 + lines.length * 28, rx: 14, style: "fill:rgba(4,25,20,0.85);stroke:var(--tone-accent);stroke-width:2" }, g);
  sceneText(ctx, g, opts.title || `${r.id} · claim ${r.claim}`, x + 20, y + 34, { size: 24, tone: "accent" });
  lines.forEach((t, i) => sceneText(ctx, g, t, x + 20, y + 68 + i * 28, { size: 22 }));
  return g;
}

/**
 * A labelled tag: a rounded outline in a tone with centred text.
 *
 * @param {Object} ctx Scene context.
 * @param {Element} parent Where to draw.
 * @param {string} text The words.
 * @param {number} cx Centre x.
 * @param {number} cy Centre y.
 * @param {{tone?: string, size?: number}} [opts] Tone and font size.
 * @returns {Element} Its group.
 */
export function ep02Tag(ctx, parent, text, cx, cy, opts = {}) {
  const size = opts.size || 30;
  const tone = opts.tone || "accent";
  const width = text.length * size * 0.55 + size * 1.4;
  const g = ctx.el("g", {}, parent);
  ctx.el("rect", { x: cx - width / 2, y: cy - size * 0.85, width, height: size * 1.7, rx: size * 0.85, style: `fill:rgba(0,0,0,0.2);stroke:var(--tone-${tone});stroke-width:3` }, g);
  sceneText(ctx, g, text, cx, cy + size * 0.35, { size, anchor: "middle", tone });
  return g;
}

/**
 * A code card: dark panel with monospace lines.
 *
 * @param {Object} ctx Scene context.
 * @param {string[]} lines Code lines.
 * @param {{x: number, y: number, width: number, step?: number, title?: string}} at Where.
 * @returns {Element} Its group (hidden; fade it in).
 */
export function ep02Code(ctx, lines, at) {
  const step = at.step || 42;
  const g = ctx.el("g", { style: "opacity:0" });
  ctx.el("rect", { x: at.x, y: at.y, width: at.width, height: lines.length * step + 50, rx: 18, style: "fill:rgba(0,0,0,0.4);stroke:rgba(255,255,255,0.2)" }, g);
  lines.forEach((line, i) => {
    const node = sceneText(ctx, g, line.replace(/ /g, "\u00a0"), at.x + 36, at.y + 52 + i * step, { size: 25 });
    node.style.fontFamily = "ui-monospace, Menlo, Consolas, monospace";
  });
  return g;
}

/**
 * Draw an equation from pieces and build it term by term.
 * A piece is a string (an operator if it is one of × ÷ = + − → ( ) and) or [text, tone].
 *
 * @param {Object} ctx Scene context.
 * @param {Array<string|Array<string>>} pieces The terms, in order.
 * @param {{x: number, y: number, size?: number, align?: string, instant?: boolean}} at Where.
 * @returns {Promise<Object>} The drawing.
 */
export async function ep02Equation(ctx, pieces, at) {
  const ops = new Set(["×", "÷", "=", "+", "−", "(", ")", "→", "and"]);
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
