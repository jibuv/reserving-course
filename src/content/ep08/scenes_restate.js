/**
 * scenes_restate.js — episode 8, scenes 6 and 7: the Berquist-Sherman adjustment (restate
 * every older case reserve to today's adequacy, worked on the Tiny Triangle), its
 * settlement-rate twin, and the Munich chain ladder as a concept (both ledgers at once).
 */

import {
  ep08T, ep08X, ep08Ledgers, ep08Equation, ep08F, ep08M, ep08List, ep08IncCl, ep08Strong, ep08Bs, ep08LedgerAt, ep08Mult, ep08Pct,
} from "./ep08_world.js";
import { sceneFadeIn, sceneText } from "../shared/scene_draw.js";

const ep08s6State = { led: null, eq: null, after: null, speed: null };
const ep08BsF = ep08Bs.factors.map((f) => ep08F(f.f));

/** Episode 8, scene 6: Berquist-Sherman. */
export const ep08Scene6 = {
  id: "ep08-s6",
  title: "Restating the triangle",
  kind: "film",
  setup(ctx) {
    const s = ep08s6State;
    s.led = ep08Ledgers(ctx, {
      left: { values: ep08Bs.case, tone: "case", places: 2, size: 25, title: `Case reserves × ${ep08Mult}` },
      right: { values: ep08Bs.triangle, places: 2, size: 25, title: "Restated incurred" },
    });
    s.led.paid.group.style.opacity = "0";
    s.led.inc.group.style.opacity = "0";
    const a = ctx.el("g", { style: "opacity:0" });
    sceneText(ctx, a, `factors ${ep08BsF.join(" · ")}`, ep08LedgerAt.right, 540, { size: 26, tone: "factor" });
    sceneText(ctx, a, `${ep08M(ep08Bs.case_total)} case + ${ep08M(ep08Bs.total_reserve)} IBNR = ${ep08M(ep08Bs.total)}`, ep08LedgerAt.right, 590, { size: 28, tone: "incurred" });
    sceneText(ctx, a, `unadjusted ${ep08M(ep08Strong.total)} · original ${ep08M(ep08IncCl.total_with_case)}`, ep08LedgerAt.right, 640, { size: 26 });
    s.after = a;
    const sp = ctx.el("g", { style: "opacity:0" });
    sceneText(ctx, sp, "Case reserve adequacy changed → restate the case reserves", ep08LedgerAt.left - 100, 560, { size: 28, tone: "case" });
    sceneText(ctx, sp, "Settlement rate changed → restate the paid cells", ep08LedgerAt.left - 100, 620, { size: 28, tone: "paid" });
    s.speed = sp;
  },
  beats: [
    {
      caption: "The fix is to put every year on today's footing. A Berquist-Sherman adjustment restates older case reserves as if the new policy had always applied.",
      more: {
        title: "The idea",
        text: [
          "The chain ladder assumes every year developed under the same conditions. After a policy change, the older diagonals were reserved one way and the newest diagonal another, so the factors mix the two.",
          `Berquist and Sherman's answer: do not throw the data away, restate it. If today's case reserves are ${ep08Mult} times what the old policy would have set, multiply every older case reserve by the same amount. The whole triangle then speaks with today's voice.`,
          "In practice the level of adequacy is measured, for example from case reserves per open claim at each age, not taken from a memo. Here the policy is known exactly, which keeps the arithmetic clear.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep08s6State.led.paid.group, 800),
    },
    {
      caption: `Paid is untouched, so restated incurred = paid + ${ep08Mult} × case. AY2021 at 12 months: ${ep08T.data.paid["2021"][0]} + ${ep08M(ep08Bs.case["2021"][0])} = ${ep08M(ep08Bs.triangle["2021"][0])}, not ${ep08T.data.incurred["2021"][0]}.`,
      more: {
        title: "The restated cells",
        text: [
          `Every case reserve is multiplied by ${ep08Mult} and rounded to two decimals, then added back to paid. AY2021 row: ${ep08X.case["2021"].map((c, j) => `${ep08T.data.paid["2021"][j]} + ${ep08M(ep08Bs.case["2021"][j])} = ${ep08M(ep08Bs.triangle["2021"][j])}`).join("; ")}.`,
          `The latest diagonal was already set under the new policy, so it is the same as in the strengthened triangle: ${ep08List(ep08Strong.diagonal.map((d) => ep08M(d.inc_after)))}. Only the older cells move.`,
        ],
      },
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep08s6State.led.inc.group, 800);
        ep08s6State.eq = await ep08Equation(ctx, ["restated incurred", "=", ["paid", "paid"], "+", [ep08Mult, "factor"], "×", ["case", "case"]], { x: 800, y: 600, align: "centre" });
      },
    },
    {
      caption: `Now the factors fall back: ${ep08List(ep08BsF)}. IBNR is ${ep08M(ep08Bs.total_reserve)} on ${ep08M(ep08Bs.case_total)} of case: ${ep08M(ep08Bs.total)}, within ${ep08M(ep08Bs.vs_original)} of the original ${ep08M(ep08IncCl.total_with_case)}.`,
      more: {
        title: "Why the restatement works",
        text: [
          ...ep08Bs.factors.map((f) => `${f.from}→${f.to}: ${ep08M(f.num)} ÷ ${ep08M(f.den)} = ${ep08F(f.f)}.`),
          `This time the denominators rise too, because the older cells were restated. Factors and latest values now share one policy, so the extra ${ep08M(ep08Strong.case_rise)} of case reserves is mostly taken out of IBNR instead of added on top: ${ep08M(ep08Bs.total)} against ${ep08M(ep08Strong.total)} unadjusted.`,
          `It does not land exactly on ${ep08M(ep08IncCl.total_with_case)}: holding ${ep08Pct} more on every claim also changes how much incurred has left to grow. A gap of ${ep08M(ep08Bs.vs_original)} against ${ep08M(ep08Bs.vs_strengthened)} is the point.`,
        ],
      },
      run: async (ctx) => {
        if (ep08s6State.eq) ep08s6State.eq.group.remove();
        await sceneFadeIn(ctx, ep08s6State.after, 800);
      },
    },
    {
      caption: "The same idea works for speed. When the settlement rate changes, restate older paid cells to today's rate before running the paid chain ladder.",
      more: {
        title: "Restating for the settlement rate",
        text: [
          "If claims are now settled faster, the older years' paid cells show slower settlement than today's, and the paid factors carry the old pace into the projection.",
          "The settlement-rate version asks, for each age, what share of claims is settled by that age today. For each older year it then estimates what that year would have paid by that age had it settled at today's share, reading the value off the year's own development between the ages around it.",
          "The restated paid triangle then shares today's pace, and its chain ladder no longer overstates the young years. It needs the numbers of claims settled by each age, so it is shown as an idea here.",
        ],
      },
      run: async (ctx) => {
        ep08s6State.after.style.opacity = "0";
        await sceneFadeIn(ctx, ep08s6State.speed, 800);
      },
    },
  ],
};

const ep08s7State = { link: null };

/** Episode 8, scene 7: both ledgers at once. */
export const ep08Scene7 = {
  id: "ep08-s7",
  title: "Both ledgers at once",
  kind: "film",
  setup(ctx) {
    ep08Ledgers(ctx);
    const g = ctx.el("g", { style: "opacity:0" });
    const y = 560;
    ctx.el("line", { x1: 520, y1: y, x2: 1220, y2: y, style: "stroke:var(--tone-accent);stroke-width:4" }, g);
    ctx.el("polygon", { points: `506,${y} 530,${y - 12} 530,${y + 12}`, style: "fill:var(--tone-accent)" }, g);
    ctx.el("polygon", { points: `1234,${y} 1210,${y - 12} 1210,${y + 12}`, style: "fill:var(--tone-accent)" }, g);
    sceneText(ctx, g, "paid ÷ incurred, year by year", 870, y - 22, { anchor: "middle", size: 28, tone: "accent" });
    sceneText(ctx, g, "each projection corrected by the other ledger", 870, y + 60, { anchor: "middle", size: 26 });
    ep08s7State.link = g;
  },
  beats: [
    {
      caption: "Each ledger projected alone ignores the other. The Munich chain ladder uses both at once, letting each projection lean on the paid-to-incurred ratio.",
      run: (ctx) => sceneFadeIn(ctx, ep08s7State.link, 800),
    },
    {
      caption: "Where a year's ratio is high for its age, paid is expected to grow less and incurred more. The two projections move towards each other.",
      more: {
        title: "The Munich chain ladder, as a concept",
        text: [
          "Quarg and Mack's Munich chain ladder notices that the two ledgers are linked. A year whose paid-to-incurred ratio is below the usual level for its age has a lot of case reserves still to be paid out, so its paid should grow faster than average and its incurred slower. A year whose ratio is above usual should do the opposite.",
          `So instead of one factor per age for everyone, each year's paid and incurred factors are nudged by how far its own ratio sits from the usual one. Here AY2024's ${ep08F(ep08T.paid_to_incurred["2024"])} is high for 12 months, which pulls its paid projection down and its incurred one up.`,
          "In Python, chainladder.MunichAdjustment does this. It does not undo a change of policy: restate first, then use both ledgers.",
        ],
      },
      run: (ctx) => ctx.wait(600),
    },
  ],
};
