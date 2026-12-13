/**
 * scenes_sens.js — episode 14, scene 4: sensitivity tests on the Tiny Triangle, one change at a
 * time (12→24 factor, ELR for BF, tail), then the trap of changing two assumptions together.
 */

import { ep14Sens, ep14M, ep14F, ep14Pct, ep14Bars, ep14Signed } from "./ep14_world.js";
import { sceneFadeIn, sceneFadeOut, sceneText } from "../shared/scene_draw.js";

const ep14s4State = { a: null, b: null, c: null };

/** A page of signed bars under a title. */
function ep14s4Page(ctx, title, rows) {
  const g = ctx.el("g", { style: "opacity:0" });
  sceneText(ctx, g, title, 160, 110, { size: 28 });
  ctx.el("line", { x1: 800, y1: 150, x2: 800, y2: 150 + rows.length * 90, style: "stroke:rgba(255,255,255,0.4);stroke-width:2" }, g);
  ep14Bars(ctx, g, { x0: 800, y: 170, scale: 20, step: 90, rows }).forEach((b) => { b.style.opacity = "1"; });
  return g;
}

/** Episode 14, scene 4: sensitivity tests. */
export const ep14Scene4 = {
  id: "ep14-s4",
  title: "Sensitivity tests",
  kind: "film",
  setup(ctx) {
    const f = ep14Sens.factor;
    const e = ep14Sens.elr;
    ep14s4State.a = ep14s4Page(ctx, `Change in the paid chain-ladder reserve (${ep14M(ep14Sens.base)}), one input changed`, [
      { label: `12→24 factor ${ep14F(f[0].f)}`, value: f[0].change, tone: "paid", text: ep14Signed(f[0].change) },
      { label: `12→24 factor ${ep14F(f[1].f)}`, value: f[1].change, tone: "paid", text: ep14Signed(f[1].change) },
    ]);
    ep14s4State.b = ep14s4Page(ctx, "One change at a time, each from its own base", [
      { label: `BF, ELR ${ep14Pct(e[0].elr, 0)}`, value: e[0].change, tone: "accent", text: ep14Signed(e[0].change) },
      { label: `BF, ELR ${ep14Pct(e[1].elr, 0)}`, value: e[1].change, tone: "accent", text: ep14Signed(e[1].change) },
      { label: `Tail ${ep14F(ep14Sens.tail)}`, value: ep14Sens.tail_change, tone: "factor", text: ep14Signed(ep14Sens.tail_change) },
    ]);
    ep14s4State.c = ep14s4Page(ctx, "Two changes at once: the trap", [
      { label: `Factor ${ep14F(f[1].f)} alone`, value: f[1].change, tone: "paid", text: ep14Signed(f[1].change) },
      { label: `Tail ${ep14F(ep14Sens.tail)} alone`, value: ep14Sens.tail_change, tone: "factor", text: ep14Signed(ep14Sens.tail_change) },
      { label: "Both together", value: ep14Sens.both.change, tone: "reserve", text: ep14Signed(ep14Sens.both.change) },
    ]);
  },
  beats: [
    {
      caption: `A sensitivity test changes one input by a stated amount. The 12→24 factor ${ep14F(ep14Sens.base_factor)} becomes ${ep14F(ep14Sens.factor[0].f)}: reserve ${ep14M(ep14Sens.factor[0].reserve)}. At ${ep14F(ep14Sens.factor[1].f)}: ${ep14M(ep14Sens.factor[1].reserve)}.`,
      more: {
        title: "Running one test",
        text: [
          `Base: paid chain ladder, 12→24 factor ${ep14F(ep14Sens.base_factor)}, reserve ${ep14M(ep14Sens.base)}. Change only that factor to ${ep14F(ep14Sens.factor[0].f)}; every CDF at 12 months falls to ${ep14F(ep14Sens.factor[0].cdf_12)}, and the reserve to ${ep14M(ep14Sens.factor[0].reserve)}: ${ep14Signed(ep14Sens.factor[0].change)}.`,
          `At ${ep14F(ep14Sens.factor[1].f)} the 12-month CDF is ${ep14F(ep14Sens.factor[1].cdf_12)} and the reserve ${ep14M(ep14Sens.factor[1].reserve)}: ${ep14Signed(ep14Sens.factor[1].change)}. A move of 0.05 in one factor moves the reserve by about ${ep14M(Math.abs(ep14Sens.factor[1].change))}, almost all of it in AY2024, whose reserve is ${ep14M(ep14Sens.factor[1].ay2024)} at the higher factor.`,
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep14s4State.a, 900),
    },
    {
      caption: `Same test on BF (${ep14M(ep14Sens.bf_base)}): ELR ${ep14Pct(ep14Sens.elr[0].elr, 0)} gives ${ep14M(ep14Sens.elr[0].reserve)}, ${ep14Pct(ep14Sens.elr[1].elr, 0)} gives ${ep14M(ep14Sens.elr[1].reserve)}. Adding the tail ${ep14F(ep14Sens.tail)} to the paid ladder gives ${ep14M(ep14Sens.tail_reserve)}.`,
      more: {
        title: "Each test from its own base",
        text: [
          `BF: ELR 0.75 and 0.85 each sit 0.05 from 0.80, and the reserve moves ${ep14M(Math.abs(ep14Sens.elr[0].change))} each way, because BF applies the unpaid share to ELR × premium. Rows: ${ep14Sens.elr[0].rows.map((r) => ep14M(r)).join(", ")} at 75%.`,
          `The tail test uses the paid ladder: ${ep14M(ep14Sens.base)} becomes ${ep14M(ep14Sens.tail_reserve)}, ${ep14Signed(ep14Sens.tail_change)}, since every CDF is multiplied by ${ep14F(ep14Sens.tail)}.`,
          "Notice which input matters most. A tail of 1.0199 moves the reserve more than either 0.05 factor change: the quiet assumption was the loud one.",
        ],
      },
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep14s4State.a, 400);
        await sceneFadeIn(ctx, ep14s4State.b, 900);
      },
    },
    {
      caption: `The trap: factor ${ep14F(ep14Sens.factor[1].f)} and the tail together give ${ep14M(ep14Sens.both.reserve)}, up ${ep14M(ep14Sens.both.change)}. Alone they add to ${ep14M(ep14Sens.both.sum_alone)}. Change one input at a time.`,
      more: {
        title: "Why one at a time",
        text: [
          `Alone: ${ep14Signed(ep14Sens.factor[1].change)} and ${ep14Signed(ep14Sens.tail_change)}, a sum of ${ep14M(ep14Sens.both.sum_alone)}. Together: ${ep14M(ep14Sens.both.reserve)} − ${ep14M(ep14Sens.base)} = ${ep14M(ep14Sens.both.change)}. The ${ep14M(ep14Sens.both.interaction)} left over is the two inputs compounding.`,
          "The small gap is a bonus here. The real harm is the story: if three assumptions change at once and the reserve moves, nobody can say which did it. Change one, record the move, reset, then change the next.",
        ],
      },
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep14s4State.b, 400);
        await sceneFadeIn(ctx, ep14s4State.c, 900);
      },
    },
  ],
};
