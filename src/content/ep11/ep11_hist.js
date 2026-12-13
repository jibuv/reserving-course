/**
 * ep11_hist.js — the histogram of simulated reserves, drawn the same way on every page that
 * shows it: bins from the real run (bibleFigures.ep11.real), an axis in US$ thousands, a shaded
 * share to the left of a chosen value and a marker line with a label.
 */

import { ep11Histogram, ep11Real, ep11K } from "./ep11_world.js";
import { sceneText } from "../shared/scene_draw.js";

const ep11hStages = ep11Real.stages;
const ep11hFull = ep11hStages[ep11hStages.length - 1].histogram;
const ep11hGeom = { x: 560, y: 470, width: 930, height: 260 };

/**
 * Draw the histogram frame and return it with helpers.
 *
 * @param {Object} ctx Scene context.
 * @param {Element} parent Where to draw.
 * @returns {{hist: Object, set: function(number, boolean=): void, shade: function(number): void, mark: function(number, string, string=): void, clear: function(): void}} The chart.
 */
export function ep11Chart(ctx, parent) {
  const group = ctx.el("g", {}, parent);
  const hist = ep11Histogram(ctx, group, {
    ...ep11hGeom, lo: ep11hFull.lo, binWidth: ep11hFull.width, bins: ep11hFull.counts.length,
    ticks: [60000, 65000, 70000, 75000, 80000, 85000],
  });
  sceneText(ctx, group, "simulated reserve, US$ thousands", ep11hGeom.x + ep11hGeom.width / 2, ep11hGeom.y + 76, { anchor: "middle", size: 24 });
  const layer = ctx.el("g", {}, group);
  const x = (v) => hist.xOf(v);
  return {
    hist,
    /** Show stage i (0 to 3: 10, 100, 1,000, 10,000 simulations), scaled to its own tallest bar. */
    set(i) { hist.set(ep11hStages[i].histogram.counts); },
    /** Shade everything to the left of `value`. */
    shade(value) {
      ctx.el("rect", { x: ep11hGeom.x, y: ep11hGeom.y - ep11hGeom.height - 20, width: x(value) - ep11hGeom.x, height: ep11hGeom.height + 20, style: "fill:var(--tone-accent);fill-opacity:0.14" }, layer);
    },
    /** A vertical marker with a label above the chart. */
    mark(value, label, tone = "accent", level = 0) {
      ctx.el("line", { x1: x(value), y1: ep11hGeom.y - ep11hGeom.height - 20, x2: x(value), y2: ep11hGeom.y, style: `stroke:var(--tone-${tone});stroke-width:4` }, layer);
      sceneText(ctx, layer, `${label} ${ep11K(value)}`, x(value), ep11hGeom.y - ep11hGeom.height - 34 - level * 36, { anchor: "middle", size: 26, tone });
    },
    clear() { layer.replaceChildren(); },
  };
}
