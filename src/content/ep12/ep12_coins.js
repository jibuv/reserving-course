/**
 * ep12_coins.js — episode 12's showpiece picture: a timeline from today (31 December 2024) to
 * the end of 2027, a brass coin above each year-end sized by the payment expected then, and a
 * "worth today" column where each coin lands, smaller, after travelling back in time. Coin area
 * is proportional to the amount (radius ∝ √amount), so a coin that shrinks has lost value.
 */

import { ep12Cf, ep12Pv, ep12M } from "./ep12_world.js";
import { sceneText } from "../shared/scene_draw.js";

/** Coin radius for an amount (area proportional to the amount). @param {number} v @returns {number} */
export function ep12CoinR(v) { return 7 * Math.sqrt(v); }

const ep12CoinX0 = 330;
const ep12CoinStep = 350;
const ep12CoinLineY = 510;
const ep12CoinFutureY = 330;

/** Stage x of a time t (years from today). @param {number} t @returns {number} */
export function ep12CoinX(t) { return ep12CoinX0 + t * ep12CoinStep; }

/**
 * One coin body centred on the origin, placed with a transform.
 *
 * @param {Object} ctx Scene context.
 * @param {Element} parent Where to draw.
 * @param {number} r Radius.
 * @param {{x: number, y: number, dim?: boolean, hidden?: boolean}} at Position and look.
 * @returns {Element} The coin's group.
 */
export function ep12CoinBody(ctx, parent, r, at) {
  const op = at.hidden ? 0 : at.dim ? 0.3 : 1;
  const g = ctx.el("g", { transform: `translate(${at.x} ${at.y})`, style: `opacity:${op}` }, parent);
  ctx.el("circle", { cx: 0, cy: 0, r, style: "fill:var(--tone-accent);stroke:#8A6420;stroke-width:4" }, g);
  ctx.el("circle", { cx: 0, cy: 0, r: r * 0.74, style: "fill:none;stroke:#8A6420;stroke-width:2;stroke-opacity:0.6" }, g);
  return g;
}

/**
 * The timeline with its year-ends, the future coins and the "worth today" column.
 *
 * @param {Object} ctx Scene context.
 * @param {{home?: number[], flows?: number[], pvs?: number[]}} [opts] Which coins start at home (indexes).
 * @returns {Object} Handles: `futures`, `todays`, `send(i, ms)`, `home(i)`, `setToday(i, v)`, `moveFuture(i, t, ms)`.
 */
export function ep12Coins(ctx, opts = {}) {
  const flows = opts.flows || ep12Cf.years.map((y) => ep12Cf.flows[`${y}`]);
  const pvs = opts.pvs || ep12Pv.terms.map((t) => t.pv);
  const g = ctx.el("g", {});
  sceneText(ctx, g, "Expected payments, AED thousands (end of each year)", 560, 110, { size: 28 });
  sceneText(ctx, g, "Worth today", ep12CoinX0, 110, { anchor: "middle", size: 26, tone: "accent" });
  ctx.el("line", { x1: ep12CoinX0 - 60, y1: ep12CoinLineY, x2: ep12CoinX(3) + 120, y2: ep12CoinLineY, style: "stroke:rgba(255,255,255,0.55);stroke-width:3" }, g);
  ["today, 31 Dec 2024", "end 2025", "end 2026", "end 2027"].forEach((label, t) => {
    const x = ep12CoinX(t);
    ctx.el("line", { x1: x, y1: ep12CoinLineY - 14, x2: x, y2: ep12CoinLineY + 14, style: "stroke:rgba(255,255,255,0.7);stroke-width:3" }, g);
    sceneText(ctx, g, label, x, ep12CoinLineY + 46, { anchor: "middle", size: 24, tone: t === 0 ? "accent" : undefined });
    sceneText(ctx, g, `t = ${t}`, x, ep12CoinLineY + 78, { anchor: "middle", size: 21, cls: "scene-note" });
  });
  const futures = flows.map((v, i) => {
    const r = ep12CoinR(v);
    const x = ep12CoinX(i + 1);
    const body = ep12CoinBody(ctx, g, r, { x, y: ep12CoinFutureY });
    const label = sceneText(ctx, g, ep12M(v), x, ep12CoinFutureY - r - 16, { anchor: "middle", size: 26 });
    return { body, label, x, r, v };
  });
  let top = 150;
  const todays = pvs.map((v) => {
    const r = ep12CoinR(v);
    const y = top + r;
    top = y + r + 14;
    const body = ep12CoinBody(ctx, g, r, { x: ep12CoinX0, y, hidden: true });
    const label = sceneText(ctx, g, ep12M(v), ep12CoinX0 - r - 14, y + 9, { anchor: "end", size: 26, tone: "accent" });
    label.style.opacity = "0";
    return { body, label, y, r, v };
  });
  const travellers = ctx.el("g", {}, g);

  const api = {
    group: g, futures, todays,
    /** Show coin i at home at once (the future coin dims). */
    home(i) {
      futures[i].body.style.opacity = "0.3";
      todays[i].body.style.opacity = "1";
      todays[i].label.style.opacity = "1";
    },
    /** Slide coin i back to today, shrinking it to its present value. @returns {Promise<void>} */
    async send(i, ms = 1400) {
      const f = futures[i];
      const h = todays[i];
      const traveller = ep12CoinBody(ctx, travellers, f.r, { x: f.x, y: ep12CoinFutureY });
      f.body.style.opacity = "0.3";
      const k = h.r / f.r;
      await ctx.animate(traveller, [
        { transform: `translate(${f.x}px, ${ep12CoinFutureY}px) scale(1)` },
        { transform: `translate(${ep12CoinX0}px, ${h.y}px) scale(${k})` },
      ], { duration: ms, easing: "ease-in-out" });
      traveller.remove();
      api.home(i);
    },
    /** Resize the today coin i to a new value (the rate slider). */
    setToday(i, v) {
      const h = todays[i];
      h.body.setAttribute("transform", `translate(${ep12CoinX0} ${h.y}) scale(${ep12CoinR(v) / h.r})`);
      h.label.textContent = ep12M(v);
    },
    /** Move future coin i (and its label) to time t. @returns {Promise<void>} */
    async moveFuture(i, t, ms = 700) {
      const f = futures[i];
      const x = ep12CoinX(t);
      await ctx.animate(f.body, [
        { transform: `translate(${f.x}px, ${ep12CoinFutureY}px)` },
        { transform: `translate(${x}px, ${ep12CoinFutureY}px)` },
      ], { duration: ms, easing: "ease-in-out" });
      f.body.setAttribute("transform", `translate(${x} ${ep12CoinFutureY})`);
      f.label.setAttribute("x", String(x));
      f.x = x;
    },
  };
  (opts.home || []).forEach((i) => api.home(i));
  return api;
}
