/**
 * scenes_policy.js — episode 8, scene 5 (the showpiece): a claims manager's new reserving
 * policy raises every open case reserve by 10%; the latest diagonal of incurred moves, every
 * incurred factor inflates through its numerator, and a slider lets the learner ripple the
 * policy from 0% to 20% through factors, IBNR and the total.
 */

import { ep08X, ep08Triangle, ep08F, ep08M, ep08List, ep08Years, ep08Incurred, ep08IncCl, ep08Strong, ep08Mult, ep08Pct } from "./ep08_world.js";
import { sceneFadeIn, sceneText } from "../shared/scene_draw.js";
import { resText } from "../shared/reserving_math.js";

const ep08Ripple = ep08X.ripple;
const ep08At10 = ep08Ripple.find((r) => r.pct === Math.round(ep08Strong.pct * 100));
const ep08s5State = { tri: null, factors: [], was: null, read: null, slider: null };

/** Show one policy level: diagonal cells, factors and the readouts. */
function ep08s5Show(r, pending = false) {
  const s = ep08s5State;
  ep08Years.forEach((y, i) => {
    const c = s.tri.cell(y, 3 - i);
    const v = r.diagonal[`${y}`];
    c.value.textContent = r.pct ? resText(v, 2) : `${v}`;
    c.rect.setAttribute("style", `fill:rgba(255,255,255,0.04);stroke:var(--tone-${r.pct ? "case" : "incurred"});stroke-width:${r.pct ? 4 : 2}`);
  });
  r.factors.forEach((f, j) => { s.factors[j].textContent = `× ${ep08F(f)}`; });
  s.read.pct.textContent = `Policy: +${r.pct}%`;
  s.read.cas.textContent = `Case reserves ${ep08M(r.case_total)}`;
  s.read.ibnr.textContent = pending ? "IBNR: to recompute" : `IBNR ${ep08M(r.ibnr)}`;
  s.read.total.textContent = pending ? "Total: to recompute" : `Total ${ep08M(r.total)}`;
}

/** Episode 8, scene 5: a new reserving policy. */
export const ep08Scene5 = {
  id: "ep08-s5",
  title: "A new reserving policy",
  kind: "film",
  setup(ctx) {
    const s = ep08s5State;
    s.tri = ep08Triangle(ctx, { values: ep08Incurred, tone: "incurred", title: "Incurred claims, cumulative", y: 150 });
    s.factors = ep08IncCl.factors.map((f, j) => sceneText(ctx, ctx.root, `× ${ep08F(f.f)}`, 330 + (j + 1) * 170, 492, { anchor: "middle", tone: "factor", size: 26 }));
    s.was = ctx.el("g", { style: "opacity:0" });
    ep08IncCl.factors.forEach((f, j) => sceneText(ctx, s.was, `was ${ep08F(f.f)}`, 330 + (j + 1) * 170, 526, { anchor: "middle", size: 20 }));
    const read = ctx.el("g", {});
    s.read = {
      pct: sceneText(ctx, read, "", 1160, 190, { size: 30, tone: "accent" }),
      cas: sceneText(ctx, read, "", 1160, 260, { size: 30, tone: "case" }),
      ibnr: sceneText(ctx, read, "", 1160, 320, { size: 30, tone: "ibnr" }),
      total: sceneText(ctx, read, "", 1160, 380, { size: 30, tone: "reserve" }),
    };
    s.slider = ctx.el("g", {});
    ep08s5Show(ep08Ripple[0]);
  },
  beats: [
    {
      caption: `Suppose a new claims manager orders every open case reserve raised by ${ep08Pct} at the end of 2024. The claims themselves are unchanged; only the estimates move.`,
      run: (ctx) => Promise.all(ep08s5State.tri.light("diag", 2024, "case", 0.25).map((n) => sceneFadeIn(ctx, n, 700))),
    },
    {
      caption: `Only the latest diagonal moves: ${ep08List(ep08Strong.diagonal.map((d) => `${ep08M(d.case_before)} becomes ${ep08M(d.case_after)}`))}. Incurred rises by ${ep08M(ep08Strong.case_rise)}.`,
      more: {
        title: "The diagonal, cell by cell",
        text: [
          ...ep08Strong.diagonal.map((d) => `AY${d.year} at ${d.age} months: case ${ep08M(d.case_before)} × ${ep08Mult} = ${ep08M(d.case_after)}, so incurred ${d.inc_before} becomes ${ep08M(d.inc_after)}.`),
          `Case reserves rise from ${ep08M(ep08IncCl.case_total)} to ${ep08M(ep08Strong.case_total)}. Nothing else in the triangle changes: older cells are history and were set under the old policy.`,
        ],
      },
      run: async (ctx) => {
        ep08s5Show({ ...ep08Ripple[0], diagonal: ep08At10.diagonal, case_total: ep08At10.case_total, pct: ep08At10.pct }, true);
        await ctx.wait(600);
      },
    },
    {
      caption: `Every factor's top line uses a cell from that diagonal; no bottom line does. 12→24 becomes ${ep08M(ep08Strong.factors[0].num)} ÷ ${ep08Strong.factors[0].den} = ${ep08F(ep08Strong.factors[0].f)}. All three inflate.`,
      more: {
        title: "Why every factor inflates",
        text: [
          ...ep08Strong.factors.map((f) => `${f.from}→${f.to}: ${ep08M(f.num_before)} becomes ${ep08M(f.num)} on top, ${f.den} below: ${ep08F(f.f_before)} becomes ${ep08F(f.f)}.`),
          "A factor divides a later column by an earlier one. Each cell on the latest diagonal is the newest value of its row, so it is a later value in some factor and never an earlier one. Raise the diagonal and every numerator rises while the denominators stay put.",
        ],
      },
      run: async (ctx) => {
        ep08s5Show(ep08At10);
        await sceneFadeIn(ctx, ep08s5State.was, 700);
      },
    },
    {
      caption: `Now set the policy yourself. Drag it from ${ep08Ripple[0].pct}% to ${ep08Ripple.at(-1).pct}%: case reserves rise, and the factors and the IBNR on top rise with them.`,
      run: (ctx) => ctx.ask({
        type: "slider", root: ep08s5State.slider, x1: 330, x2: 1000, y: 625, min: ep08Ripple[0].pct, max: ep08Ripple.at(-1).pct, step: ep08Ripple[1].pct - ep08Ripple[0].pct, value: ep08At10.pct,
        stops: ep08Ripple.map((r) => ({ value: r.pct, label: `${r.pct}%` })), format: (v) => `+${v}%`,
        prompt: "The case-reserve policy", onChange: (v) => ep08s5Show(ep08Ripple.find((r) => r.pct === v) || ep08At10),
      }),
    },
    {
      caption: `At ${ep08Pct}: case reserves ${ep08M(ep08Strong.case_total)}, IBNR ${ep08M(ep08Strong.total_reserve)}, total ${ep08M(ep08Strong.total)}. That is ${ep08M(ep08Strong.rise)} more for claims that cost no more.`,
      more: {
        title: "A double count",
        text: [
          `The policy moved ${ep08M(ep08Strong.case_rise)} from the unknown into case reserves. If the chain ladder understood that, IBNR would fall by about as much and the total would hardly change.`,
          `Instead IBNR rose from ${ep08M(ep08IncCl.total_reserve)} to ${ep08M(ep08Strong.total_reserve)}. Two things push it: each year's latest value is higher, and it is multiplied by a bigger CDF (AY2024: ${ep08M(ep08Strong.diagonal[3].inc_after)} × ${ep08F(ep08Strong.cdf["12"])} against ${ep08IncCl.rows[3].latest} × ${ep08F(ep08IncCl.cdf["12"])}).`,
          `The incurred ultimate rises from ${ep08M(ep08IncCl.total_ultimate)} to ${ep08M(ep08Strong.total_ultimate)}. Read as a rise in claims, this would add ${ep08M(ep08Strong.rise)} to the reserve because handlers changed their habits.`,
        ],
      },
      run: async (ctx) => {
        ep08s5State.slider.replaceChildren();
        ep08s5Show(ep08At10);
        await ctx.wait(400);
      },
    },
  ],
};
