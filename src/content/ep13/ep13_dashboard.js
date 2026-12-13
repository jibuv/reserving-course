/**
 * ep13_dashboard.js — the quarterly check-up dashboard of episode 13: dashed expected bars by
 * quarter that fill with actual payments, and a running-total panel.
 */

import { ep13Q, ep13M, ep13S, ep13P, ep13Sh } from "./ep13_world.js";
import { sceneText } from "../shared/scene_draw.js";

/** Dashboard geometry: four quarter columns over a common baseline. */
export const ep13Dash = { x: 170, base: 540, colW: 150, gap: 60, scale: 9.5, panelX: 1080 };

/**
 * The quarterly dashboard: for each quarter an outlined expected bar and an actual bar that
 * fills; a running-total panel on the right. `fill(i, ms)` fills quarter i (0–3); `show(n)`
 * puts the first n quarters in place at once (for pages that start part-way through the year).
 *
 * @param {Object} ctx Scene context.
 * @returns {{fill: function(number, number=): Promise<void>, show: function(number): void}} The dashboard.
 */
export function ep13Dashboard(ctx) {
  const d = ep13Dash;
  const g = ctx.el("g", {});
  sceneText(ctx, g, "2025 paid claims by quarter, AED thousands", d.x - 40, 120, { size: 28 });
  ctx.el("line", { x1: d.x - 30, y1: d.base, x2: d.x + 4 * d.colW + 3 * d.gap + 30, y2: d.base, style: "stroke:rgba(255,255,255,0.45);stroke-width:2" }, g);
  const cols = ep13Q.map((q, i) => {
    const x = d.x + i * (d.colW + d.gap);
    const hE = q.expected * d.scale;
    ctx.el("rect", { x, y: d.base - hE, width: d.colW, height: hE, rx: 8, style: "fill:var(--tone-accent);fill-opacity:0.08;stroke:var(--tone-accent);stroke-width:3;stroke-dasharray:10 7" }, g);
    const bar = ctx.el("rect", { x: x + 18, y: d.base, width: d.colW - 36, height: 0, rx: 6, style: "fill:var(--tone-paid);fill-opacity:0.85" }, g);
    sceneText(ctx, g, `Q${q.q} · ${ep13Sh(q.share)}`, x + d.colW / 2, d.base + 36, { anchor: "middle", size: 24 });
    sceneText(ctx, g, `E ${ep13M(q.expected)}`, x + d.colW / 2, d.base + 74, { anchor: "middle", size: 26, tone: "accent" });
    const aText = sceneText(ctx, g, "", x + d.colW / 2, d.base + 110, { anchor: "middle", size: 26, tone: "paid" });
    return { bar, aText, q };
  });
  const p = d.panelX;
  sceneText(ctx, g, "So far this year", p, 210, { size: 28 });
  const pE = sceneText(ctx, g, "expected 0.00", p, 262, { size: 28, tone: "accent" });
  const pA = sceneText(ctx, g, "actual 0.00", p, 308, { size: 28, tone: "paid" });
  const pD = sceneText(ctx, g, "", p, 362, { size: 32, tone: "factor" });
  const pP = sceneText(ctx, g, "", p, 404, { size: 24 });
  const pK = sceneText(ctx, g, "outline: expected · solid: actual", p, 470, { size: 20, cls: "scene-note" });
  pK.setAttribute("class", "scene-note");
  const panel = (i) => {
    const q = ep13Q[i];
    pE.textContent = `expected ${ep13M(q.cum_expected)}`;
    pA.textContent = `actual ${ep13M(q.cum_actual)}`;
    pD.textContent = `A − E ${ep13S(q.cum_diff)}`;
    pP.textContent = `${ep13P(q.cum_pct)} of expected so far`;
  };
  const place = (i) => {
    const c = cols[i];
    const h = c.q.actual * d.scale;
    c.bar.setAttribute("y", String(d.base - h));
    c.bar.setAttribute("height", String(h));
    c.aText.textContent = `A ${ep13M(c.q.actual)}`;
  };
  return {
    show(n) {
      for (let i = 0; i < n; i += 1) place(i);
      if (n > 0) panel(n - 1);
    },
    async fill(i, ms = 1200) {
      const c = cols[i];
      const h = c.q.actual * d.scale;
      await ctx.animate(c.bar, [{ y: `${d.base}px`, height: "0px" }, { y: `${d.base - h}px`, height: `${h}px` }], { duration: ms, easing: "ease-out" });
      place(i);
      panel(i);
    },
  };
}
