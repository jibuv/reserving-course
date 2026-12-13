/**
 * timeline.js — episode 1's timeline drawing for the crash: dates to x, the two lanes (own
 * damage and third-party injury), event marks, life bars, a junction picture and the event
 * card, plus the crash's running paid and case reserve at any date.
 */

import { ep01Crash } from "./ep01_world.js";
import { sceneText } from "../shared/scene_draw.js";

const ep01TlStart = Date.UTC(2023, 2, 1);
const ep01TlDays = 1096;
/** x on the timeline for an ISO date. @param {string} iso @returns {number} */
export function ep01TlX(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  return 150 + ((Date.UTC(y, m - 1, d) - ep01TlStart) / 86400000 / ep01TlDays) * 1300;
}
export const ep01LaneOd = 250;
export const ep01LaneInj = 400;

/** Paid so far and case reserve open for the whole crash at a date. @returns {{paid: number, case: number}} */
export function ep01Running(iso) {
  const out = { paid: 0, case: 0 };
  for (const part of ["own_damage", "injury"]) {
    const seen = ep01Crash.events.filter((e) => e.part === part && e.date <= iso);
    out.paid += seen.reduce((s, e) => s + e.paid, 0);
    out.case += seen.length ? seen[seen.length - 1].case : 0;
  }
  return out;
}


/** Axis, year ticks and the two lanes. */
export function ep01s2Axis(ctx) {
  const g = ctx.el("g", {});
  ctx.el("line", { x1: 150, y1: 160, x2: 1450, y2: 160, style: "stroke:var(--colour-paper);stroke-opacity:0.5;stroke-width:2" }, g);
  ["2023-03-01", "2024-01-01", "2025-01-01", "2026-01-01"].forEach((iso, i) => {
    const x = ep01TlX(iso);
    ctx.el("line", { x1: x, y1: 150, x2: x, y2: 470, style: "stroke:var(--colour-paper);stroke-opacity:0.15;stroke-width:2" }, g);
    sceneText(ctx, g, i === 0 ? "March 2023" : iso.slice(0, 4), x + 8, 140, { size: 22, cls: "scene-note" });
  });
  sceneText(ctx, g, "Own damage", 150, ep01LaneOd - 60, { size: 26, tone: "accent" });
  sceneText(ctx, g, "Third-party injury", 150, ep01LaneInj - 64, { size: 26, tone: "accent" });
  return g;
}

/** A small junction with two cars, drawn beside the event card. */
export function ep01s2Junction(ctx) {
  const g = ctx.el("g", { style: "opacity:0" });
  ctx.el("rect", { x: 1190, y: 530, width: 270, height: 60, style: "fill:#3A4256" }, g);
  ctx.el("rect", { x: 1295, y: 480, width: 60, height: 180, style: "fill:#3A4256" }, g);
  ctx.el("rect", { x: 1225, y: 542, width: 66, height: 36, rx: 8, style: "fill:var(--colour-paper)" }, g);
  ctx.el("rect", { x: 1307, y: 584, width: 36, height: 66, rx: 8, style: "fill:var(--tone-accent)" }, g);
  ctx.el("path", { d: "M1300 568 L1310 584 L1328 578 L1318 594 L1332 608 L1312 604 L1304 622 L1298 602 L1280 598 L1296 588 Z", style: "fill:var(--tone-wrong, #FF4F6D)" }, g);
  return g;
}

/** A dot on a lane with a label above or below. @returns {Element} */
export function ep01s2Mark(ctx, iso, lane, label, where, tone = "paper", anchorAs = null) {
  const g = ctx.el("g", { style: "opacity:0" });
  const x = ep01TlX(iso);
  const fill = tone === "paper" ? "var(--colour-paper)" : `var(--tone-${tone})`;
  ctx.el("circle", { cx: x, cy: lane, r: 11, style: `fill:${fill}` }, g);
  const y = where === "above" ? lane - 24 : lane + 44;
  const anchor = anchorAs || (x > 1300 ? "end" : x < 300 ? "start" : "middle");
  const tx = { end: x + 10, start: x - 12, middle: x }[anchor];
  sceneText(ctx, g, label, tx, y, { anchor, size: 22, tone: tone === "paper" ? undefined : tone });
  return g;
}

/** A lane's coloured life bar from the crash to a date. @returns {Element} */
export function ep01s2Life(ctx, lane, iso, tone) {
  const x1 = ep01TlX(ep01Crash.date);
  return ctx.el("rect", { x: x1, y: lane - 6, width: ep01TlX(iso) - x1, height: 12, rx: 6, style: `opacity:0;fill:var(--tone-${tone});fill-opacity:0.4` });
}

/** The event card below the timeline. */
export function ep01s2Panel(ctx) {
  const g = ctx.el("g", {});
  ctx.el("rect", { x: 130, y: 480, width: 1020, height: 180, rx: 16, style: "fill:rgba(0,0,0,0.25);stroke:rgba(255,255,255,0.15)" }, g);
  const date = sceneText(ctx, g, "", 160, 528, { size: 32, tone: "accent" });
  const what = sceneText(ctx, g, "", 160, 574, { size: 26 });
  const paid = sceneText(ctx, g, "", 160, 630, { size: 28, tone: "paid" });
  const open = sceneText(ctx, g, "", 600, 630, { size: 28, tone: "case" });
  return { g, date, what, paid, open };
}
