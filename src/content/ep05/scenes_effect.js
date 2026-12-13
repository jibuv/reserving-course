/**
 * scenes_effect.js — episode 5, scenes 8 and 9: the tail multiplies every CDF, AY2021's
 * "closed" year gets its ultimate (the puzzle from The Ladder answered), and every reserve
 * rises.
 */

import { ep05T, ep05Tail, ep05Effect, ep05Equation, ep05F, ep05M } from "./ep05_world.js";
import { sceneFadeIn, sceneText } from "../shared/scene_draw.js";

const ep05Rows = ep05Effect.rows;
const ep05Ay21 = ep05Rows[0];
const ep05Plant = ep05T.plants;
const ep05s8State = { cols: null, ult: null, eq: null };
const ep05Cols = { year: 160, latest: 400, cdf: 600, times: 800, withTail: 1050, ult: 1300 };

/** The table of CDFs, with the tail columns hidden. */
function ep05s8Table(ctx) {
  const g = ctx.el("g", {});
  const cols = ctx.el("g", { style: "opacity:0" });
  const ult = ctx.el("g", { style: "opacity:0" });
  sceneText(ctx, g, "The Tiny Triangle's CDFs with the tail (AED thousands)", 160, 120, { size: 30 });
  const head = [["AY", ep05Cols.year, g, "start"], ["Latest paid", ep05Cols.latest, g], ["CDF", ep05Cols.cdf, g], ["× tail", ep05Cols.times, cols], ["CDF with tail", ep05Cols.withTail, cols], ["Ultimate", ep05Cols.ult, ult]];
  head.forEach(([t, x, parent, anchor]) => sceneText(ctx, parent, t, x, 180, { size: 22, anchor: anchor || "end", cls: "scene-note" }));
  ep05Rows.forEach((r, i) => {
    const y = 244 + i * 78;
    sceneText(ctx, g, `${r.year}`, ep05Cols.year, y, { size: 28 });
    sceneText(ctx, g, ep05M(r.latest), ep05Cols.latest, y, { size: 28, anchor: "end", tone: "paid" });
    sceneText(ctx, g, ep05F(r.cdf), ep05Cols.cdf, y, { size: 28, anchor: "end", tone: "factor" });
    sceneText(ctx, cols, `× ${ep05F(ep05Tail.tail)}`, ep05Cols.times, y, { size: 28, anchor: "end", tone: "accent" });
    sceneText(ctx, cols, ep05F(r.cdf_tail), ep05Cols.withTail, y, { size: 30, anchor: "end", tone: "factor" });
    if (i === 0) sceneText(ctx, ult, ep05M(r.ultimate), ep05Cols.ult, y, { size: 30, anchor: "end", tone: "ultimate" });
  });
  return { cols, ult };
}

/** Episode 5, scene 8: the tail on every CDF, and AY2021. */
export const ep05Scene8 = {
  id: "ep05-s8",
  title: "What the tail changes",
  kind: "film",
  setup(ctx) {
    const t = ep05s8Table(ctx);
    ep05s8State.cols = t.cols;
    ep05s8State.ult = t.ult;
    ep05s8State.eq = ctx.el("g", {});
  },
  beats: [
    {
      caption: `The tail sits after every age, so every CDF is multiplied by it: ${ep05F(ep05Rows[3].cdf)} × ${ep05F(ep05Tail.tail)} = ${ep05F(ep05Rows[3].cdf_tail)} at 12 months, and so on down to ${ep05F(ep05Ay21.cdf_tail)} at 48.`,
      run: (ctx) => sceneFadeIn(ctx, ep05s8State.cols, 900),
    },
    {
      caption: `AY2021 now reaches ${ep05Ay21.latest} × ${ep05F(ep05Ay21.cdf_tail)} = ${ep05M(ep05Plant.ay2021_tail_ultimate)}, close to its incurred ${ep05Plant.ay2021_incurred}. The open case reserves were the tail showing through.`,
      more: {
        title: "The puzzle from The Ladder, answered",
        text: [
          `In The Ladder, the paid chain ladder gave AY2021 a reserve of 0, yet incurred was ${ep05Plant.ay2021_incurred} against ${ep05Ay21.latest} paid: ${ep05M(ep05Plant.ay2021_incurred - ep05Ay21.latest)} of case reserves still open.`,
          `With the tail, AY2021's ultimate is ${ep05Ay21.latest} × ${ep05F(ep05Ay21.cdf_tail)} = ${ep05M(ep05Ay21.ultimate)}, a reserve of ${ep05M(ep05Ay21.reserve)}. The claims handlers' estimate, ${ep05M(ep05Plant.ay2021_incurred - ep05Ay21.latest)}, and the fitted curve, fitted only to paid factors, now nearly agree.`,
          "Two independent pieces of evidence pointing the same way is the best check a tail can get. The remaining gap is small; The Two Ledgers looks at paid and incurred together.",
        ],
      },
      run: async (ctx) => {
        ep05s8State.eq.replaceChildren();
        await sceneFadeIn(ctx, ep05s8State.ult, 600);
        sceneText(ctx, ep05s8State.eq, "AY2021", 160, 618, { size: 32 });
        const eq = await ep05Equation(ctx, [[`${ep05Ay21.latest}`, "paid"], "×", [ep05F(ep05Ay21.cdf_tail), "factor"], "=", [ep05M(ep05Ay21.ultimate), "ultimate"], "≈", [`${ep05Plant.ay2021_incurred}`, "incurred"]], { x: 300, y: 620, size: 38, parent: ep05s8State.eq });
        sceneText(ctx, ep05s8State.eq, "incurred", 320 + eq.box.w, 618, { size: 32, tone: "incurred" });
      },
    },
  ],
};

const ep05s9State = { bars: null, total: null };
const ep05Scale = 620 / Math.max(...ep05Rows.map((r) => r.reserve));

/** Reserve bars: without the tail (faint) and with it. */
function ep05s9Bars(ctx) {
  const g = ctx.el("g", {});
  const grow = ctx.el("g", { style: "opacity:0" });
  sceneText(ctx, g, "Reserve by accident year, AED thousands: without the tail, then with it", 160, 130, { size: 28 });
  ep05Rows.forEach((r, i) => {
    const y = 180 + i * 104;
    sceneText(ctx, g, `${r.year}`, 260, y + 44, { anchor: "end", size: 28 });
    ctx.el("rect", { x: 290, y, width: Math.max(3, r.reserve_no_tail * ep05Scale), height: 34, rx: 6, style: "fill:var(--tone-reserve);fill-opacity:0.35" }, g);
    sceneText(ctx, g, ep05M(r.reserve_no_tail), 300 + r.reserve_no_tail * ep05Scale + 10, y + 26, { size: 24 });
    ctx.el("rect", { x: 290, y: y + 42, width: r.reserve * ep05Scale, height: 34, rx: 6, style: "fill:var(--tone-reserve)" }, grow);
    sceneText(ctx, grow, ep05M(r.reserve), 300 + r.reserve * ep05Scale + 10, y + 68, { size: 24, tone: "reserve" });
  });
  sceneText(ctx, grow, `Total: ${ep05M(ep05Effect.total_no_tail)} → ${ep05M(ep05Effect.total_reserve)}, ${ep05M(ep05Effect.increase)} more`, 160, 640, { size: 32, tone: "reserve" });
  return { g, grow };
}

/** Episode 5, scene 9: every reserve rises. */
export const ep05Scene9 = {
  id: "ep05-s9",
  title: "Every reserve rises",
  kind: "film",
  setup(ctx) { ep05s9State.bars = ep05s9Bars(ctx); },
  beats: [
    {
      caption: `Every reserve rises: ${ep05Rows.map((r) => ep05M(r.reserve)).join(", ").replace(/, ([^,]+)$/, " and $1")}. The total is ${ep05M(ep05Effect.total_reserve)} against ${ep05M(ep05Effect.total_no_tail)} without a tail: ${ep05M(ep05Effect.increase)} more.`,
      more: {
        title: "The reserves with the tail",
        text: [
          ...ep05Rows.map((r) => `AY${r.year}: ${ep05M(r.latest)} × ${ep05F(r.cdf_tail)} = ${ep05M(r.ultimate)}; reserve ${ep05M(r.ultimate)} − ${ep05M(r.latest)} = ${ep05M(r.reserve)} (was ${ep05M(r.reserve_no_tail)}).`),
          `Total: ${ep05Rows.map((r) => ep05M(r.reserve)).join(" + ")} = ${ep05M(ep05Effect.total_reserve)}. Python at full precision gives a reserve a few hundredths different, because the CDFs here are rounded to four decimals.`,
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep05s9State.bars.grow, 1000),
    },
    {
      caption: "Forgetting the tail on a long-tail line understates every year at once. Here the tail is small; on a book full of injury claims it can be far larger.",
      run: (ctx) => ctx.wait(600),
    },
  ],
};
