/**
 * ep10_quotes.js — the five garage quotes picture for episode 10's variance pages: one row
 * per quote on a number line, the mean as a vertical line, each distance drawn from the mean,
 * a table of distances and their squares, and a band of one standard deviation. Every part
 * starts hidden (unless `shown`), so the beats reveal them in order.
 */

import { ep10X } from "./ep10_world.js";
import { resText } from "../shared/reserving_math.js";
import { sceneText } from "../shared/scene_draw.js";

export const ep10Qa = ep10X.quotes_a;
const ep10qLeft = 330;
const ep10qUnit = 62;
const ep10qX = (v) => ep10qLeft + (v - 4) * ep10qUnit;
const ep10qY = (i) => 200 + i * 62;

/** A whole number with a true minus sign: −2. @param {number} v @returns {string} */
export function ep10Whole(v) { return resText(v, 0); }

/**
 * Draw the five quotes.
 *
 * @param {Object} ctx Scene context.
 * @param {{shown?: boolean, quotes?: Object}} [opts] `shown` draws every part visible; `quotes` another set.
 * @returns {{dots: Element, mean: Element, dist: Element, table: Element, squares: Element,
 *   band: function(number): Element, x: function(number): number, rowY: function(number): number}} The parts.
 */
export function ep10QuotesDraw(ctx, opts = {}) {
  const q = opts.quotes || ep10Qa;
  const hide = opts.shown ? "" : "opacity:0";
  const root = ctx.el("g", {});
  const bandLayer = ctx.el("g", {}, root);
  const axis = ctx.el("g", {}, root);
  ctx.el("line", { x1: ep10qX(4), y1: 500, x2: ep10qX(16), y2: 500, style: "stroke:rgba(255,255,255,0.5);stroke-width:2" }, axis);
  for (let v = 4; v <= 16; v += 2) {
    ctx.el("line", { x1: ep10qX(v), y1: 492, x2: ep10qX(v), y2: 508, style: "stroke:rgba(255,255,255,0.5);stroke-width:2" }, axis);
    sceneText(ctx, axis, `${v}`, ep10qX(v), 536, { anchor: "middle", size: 22 });
  }
  sceneText(ctx, axis, "Quote, AED thousands", ep10qX(4), 140, { size: 26 });
  const mean = ctx.el("g", { style: hide }, root);
  ctx.el("line", { x1: ep10qX(q.mean), y1: 165, x2: ep10qX(q.mean), y2: 500, style: "stroke:var(--tone-ultimate);stroke-width:4" }, mean);
  sceneText(ctx, mean, `mean ${resText(q.mean, 2)}`, ep10qX(q.mean) + 10, 168, { size: 22, tone: "ultimate" });
  const dist = ctx.el("g", { style: hide }, root);
  const dots = ctx.el("g", {}, root);
  const table = ctx.el("g", { style: hide }, root);
  const squares = ctx.el("g", { style: hide }, root);
  sceneText(ctx, table, "distance", 1230, 168, { anchor: "middle", size: 22 });
  sceneText(ctx, squares, "squared", 1410, 168, { anchor: "middle", size: 22 });
  q.values.forEach((v, i) => {
    const y = ep10qY(i);
    sceneText(ctx, dots, `Garage ${i + 1}`, 250, y + 8, { anchor: "end", size: 24 });
    ctx.el("line", { x1: ep10qX(q.mean), y1: y, x2: ep10qX(v), y2: y, style: "stroke:var(--tone-accent);stroke-width:6;stroke-linecap:round" }, dist);
    ctx.el("circle", { cx: ep10qX(v), cy: y, r: 13, style: "fill:var(--tone-paid)" }, dots);
    if (v === q.mean) sceneText(ctx, dots, `${v}`, ep10qX(v) - 24, y + 8, { anchor: "end", size: 22, tone: "paid" });
    else sceneText(ctx, dots, `${v}`, ep10qX(v), y - 20, { anchor: "middle", size: 22, tone: "paid" });
    sceneText(ctx, table, ep10Whole(q.dist[i]), 1230, y + 9, { anchor: "middle", size: 28, tone: "accent" });
    sceneText(ctx, squares, ep10Whole(q.squares[i]), 1410, y + 9, { anchor: "middle", size: 28 });
  });
  sceneText(ctx, table, `sum ${ep10Whole(q.dist_sum)}`, 1230, ep10qY(5) + 9, { anchor: "middle", size: 24 });
  sceneText(ctx, squares, `sum ${ep10Whole(q.square_sum)}`, 1410, ep10qY(5) + 9, { anchor: "middle", size: 24 });
  return {
    dots, mean, dist, table, squares, x: ep10qX, rowY: ep10qY,
    /** A band of ± sd around the mean, behind the dots (starts hidden). */
    band(sd) {
      const g = ctx.el("g", { style: "opacity:0" }, bandLayer);
      ctx.el("rect", { x: ep10qX(q.mean - sd), y: 170, width: 2 * sd * ep10qUnit, height: 318, rx: 10, style: "fill:var(--tone-accent);fill-opacity:0.2" }, g);
      sceneText(ctx, g, `± ${resText(sd, 2)}`, ep10qX(q.mean + sd) + 8, 480, { size: 22, tone: "accent" });
      return g;
    },
  };
}
