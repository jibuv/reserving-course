/**
 * ep11_runs.js — the picture of five short runs: the 99.5th percentile from five runs of 100
 * simulations (five seeds) against the figure from 10,000 simulations. Used by the traps scene
 * and its decision.
 */

import { ep11Real, ep11Sum, ep11K, ep11Pct } from "./ep11_world.js";
import { sceneText } from "../shared/scene_draw.js";

const ep11rLo = 76000;
const ep11rHi = 83000;
const ep11rX = (v) => 760 + ((v - ep11rLo) / (ep11rHi - ep11rLo)) * 640;

/**
 * Draw the five runs as dots on one axis, with the 10,000-simulation figure as a line.
 *
 * @param {Object} ctx Scene context.
 * @param {Element} parent Where to draw.
 * @param {number} top y of the first row.
 * @returns {Element} The group (hidden until faded in).
 */
export function ep11RunsPicture(ctx, parent, top = 150) {
  const g = ctx.el("g", { style: "opacity:0" }, parent);
  sceneText(ctx, g, "99.5th percentile from 100 simulations", 300, top - 50, { size: 28 });
  const full = ep11Pct(99.5);
  ctx.el("line", { x1: ep11rX(full), y1: top - 24, x2: ep11rX(full), y2: top + 5 * 56 - 20, style: "stroke:var(--tone-accent);stroke-width:4;stroke-dasharray:10 8" }, g);
  sceneText(ctx, g, `${ep11K(ep11Sum.n)} simulations: ${ep11K(full)}`, ep11rX(full), top + 5 * 56 + 10, { anchor: "end", size: 26, tone: "accent" });
  ep11Real.small_runs.forEach((run, i) => {
    const y = top + i * 56;
    sceneText(ctx, g, `run ${i + 1} · seed ${run.seed}`, 300, y + 8, { size: 26 });
    ctx.el("line", { x1: 760, y1: y, x2: 1400, y2: y, style: "stroke:rgba(255,255,255,0.18);stroke-width:2" }, g);
    ctx.el("circle", { cx: ep11rX(run.p995), cy: y, r: 13, style: "fill:var(--tone-reserve)" }, g);
    sceneText(ctx, g, ep11K(run.p995), ep11rX(run.p995) - 24, y + 8, { anchor: "end", size: 26, tone: "reserve" });
  });
  return g;
}
