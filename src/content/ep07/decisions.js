/**
 * decisions.js — episode 7's first two decision points: compute AY2023's used-up premium,
 * and choose the Cape Cod ELR among four ratios built from the same figures.
 */

import {
  ep07T, ep07Years, ep07Premium, ep07Cc, ep07X, ep07F, ep07M, ep07Pct, ep07Paid, ep07ClRow,
  ep07BarChart, ep07Equation,
} from "./ep07_world.js";
import { decisionChoice } from "../shared/decision_choice.js";
import { sceneFadeIn, sceneText } from "../shared/scene_draw.js";
import { resMoney } from "../shared/reserving_math.js";

const ep07DUsed = ep07Cc.used_premium;
const ep07R23 = ep07ClRow(2023);
const ep07Wrong23 = {
  times: resMoney(ep07Premium[2023] * ep07R23.cdf),
  young: resMoney(ep07Premium[2023] / ep07ClRow(2024).cdf),
  rest: resMoney(ep07Premium[2023] - ep07DUsed[2023]),
};
const ep07d1State = { chart: null, widget: null };

/** Decision 1: AY2023's used-up premium. */
export const ep07Decision1 = {
  id: "ep07-d1",
  title: "Your turn: AY2023's used-up premium",
  kind: "decision",
  setup(ctx) {
    const used = { ...ep07DUsed, 2023: ep07Premium[2023] };
    ep07d1State.chart = ep07BarChart(ctx, { used, title: "Premium and used-up premium" });
    const g = ctx.el("g", {});
    sceneText(ctx, g, "AY2023", 1080, 230, { size: 28 });
    sceneText(ctx, g, `Premium: ${ep07Premium[2023]}`, 1080, 284, { size: 30, tone: "premium" });
    sceneText(ctx, g, `Age: ${ep07R23.age} months`, 1080, 334, { size: 30 });
    sceneText(ctx, g, `CDF: ${ep07F(ep07R23.cdf)}`, 1080, 384, { size: 30, tone: "factor" });
    ep07d1State.widget = ctx.el("g", {});
  },
  beats: [
    {
      caption: `Your turn. AY2023 earned ${ep07Premium[2023]} of premium and sits at ${ep07R23.age} months, where the CDF is ${ep07F(ep07R23.cdf)}. Its bar has not shrunk yet.`,
      run: (ctx) => ctx.animate(ep07d1State.chart.bars[2023].solid, [{ opacity: 1 }, { opacity: 0.35 }, { opacity: 1 }], { duration: 1200 }),
    },
    {
      caption: "What is AY2023's used-up premium?",
      run: (ctx) => decisionChoice(ctx, ep07d1State.widget, {
        prompt: "What is AY2023's used-up premium?", answer: "right",
        options: [
          { id: "times", label: ep07M(ep07Wrong23.times), hint: "That multiplies by the CDF, which grows the premium. Used-up premium is the smaller share whose claims have emerged: divide." },
          { id: "right", label: ep07M(ep07DUsed[2023]) },
          { id: "young", label: ep07M(ep07Wrong23.young), hint: `That divides by ${ep07F(ep07ClRow(2024).cdf)}, the CDF at 12 months. AY2023 is at ${ep07R23.age} months.` },
          { id: "rest", label: ep07M(ep07Wrong23.rest), hint: "That is the part not yet used up: premium minus used-up. The question asks for the part already used up." },
        ],
        y: 560,
      }),
    },
    {
      caption: `${ep07Premium[2023]} ÷ ${ep07F(ep07R23.cdf)} = ${ep07M(ep07DUsed[2023])}: the ${ep07Pct(ep07X.developed["2023"])} of AY2023's premium whose claims are already in its paid of ${ep07Paid(2023)}.`,
      more: {
        title: "Why the other answers are wrong",
        text: [
          `${ep07M(ep07Wrong23.times)} is ${ep07Premium[2023]} × ${ep07F(ep07R23.cdf)}. Multiplying by a CDF takes paid to ultimate; premium is already a full-year figure, so it must shrink, not grow.`,
          `${ep07M(ep07Wrong23.young)} uses the CDF at 12 months, the off-by-one slip from The Ladder: AY2023's latest value sits at ${ep07R23.age} months. ${ep07M(ep07Wrong23.rest)} is ${ep07Premium[2023]} − ${ep07M(ep07DUsed[2023])}, the premium whose claims are still to come.`,
          `Right: ${ep07Premium[2023]} ÷ ${ep07F(ep07R23.cdf)} = ${ep07M(ep07DUsed[2023])}, the same as ${ep07Premium[2023]} × ${ep07F(ep07X.developed["2023"])}.`,
        ],
      },
      run: async (ctx) => {
        ep07d1State.widget.replaceChildren();
        await ep07d1State.chart.shrink(ep07DUsed, 1000, [2023]);
        await ep07Equation(ctx, [[`${ep07Premium[2023]}`, "premium"], "÷", [ep07F(ep07R23.cdf), "factor"], "=", [ep07M(ep07DUsed[2023]), "premium"]], { x: 800, y: 630, align: "centre" });
      },
    },
  ],
};

const ep07DLatest = Object.fromEntries(ep07Years.map((y) => [y, ep07Paid(y)]));
const ep07d2State = { widget: null, pooled: null };

/** Decision 2: the Cape Cod ELR. */
export const ep07Decision2 = {
  id: "ep07-d2",
  title: "Your turn: the Cape Cod ELR",
  kind: "decision",
  setup(ctx) {
    ep07BarChart(ctx, { used: ep07DUsed, paid: ep07DLatest, title: "Used-up premium and paid" });
    const g = ctx.el("g", {});
    sceneText(ctx, g, "All years", 1080, 230, { size: 26 });
    sceneText(ctx, g, `Paid: ${ep07Cc.total_paid}`, 1080, 284, { size: 30, tone: "paid" });
    sceneText(ctx, g, `Used-up: ${ep07M(ep07Cc.total_used)}`, 1080, 334, { size: 30, tone: "premium" });
    sceneText(ctx, g, `Premium: ${ep07X.naive.total_premium}`, 1080, 384, { size: 30, tone: "premium" });
    ep07d2State.pooled = sceneText(ctx, ctx.root, "", 1080, 450, { size: 34, tone: "accent" });
    ep07d2State.widget = ctx.el("g", {});
  },
  beats: [
    {
      caption: "One ELR for all four years, measured from these totals. Remember why the first try, total paid over total premium, came out too low.",
      run: (ctx) => ctx.wait(400),
    },
    {
      caption: "Which is the Cape Cod ELR?",
      run: (ctx) => decisionChoice(ctx, ep07d2State.widget, {
        prompt: "Which is the Cape Cod ELR?", answer: "right",
        options: [
          { id: "naive", label: ep07F(ep07X.naive.ratio), hint: "That divides by the full premium. Young years' premium still waits for its claims, so the ratio is too low." },
          { id: "simple", label: ep07F(ep07X.averages.simple), hint: "That is the simple average of the four years' ratios. Pool the totals instead: total paid ÷ total used-up premium." },
          { id: "prior", label: ep07F(ep07T.data.elr), hint: "That is the a priori ELR from The Compass. The Cape Cod measures its ELR from the triangle." },
          { id: "right", label: ep07F(ep07Cc.elr) },
        ],
        y: 560,
      }),
    },
    {
      caption: `${ep07Cc.total_paid} ÷ ${ep07M(ep07Cc.total_used)} = ${ep07F(ep07Cc.elr)}. Paid to date over the premium used up so far: both totals now cover the same claims, and the pooled ratio settles.`,
      more: {
        title: "Why the other answers are wrong",
        text: [
          `${ep07F(ep07X.naive.ratio)} = ${ep07Cc.total_paid} ÷ ${ep07X.naive.total_premium}: paid to date over all the premium, including the ${ep07M(ep07X.naive.total_premium - ep07Cc.total_used)} whose claims have not emerged. Too low.`,
          `${ep07F(ep07X.averages.simple)} is the simple average of the year ratios. It lets AY2024's single young cell count as much as finished AY2021.`,
          `${ep07F(ep07T.data.elr)} is the a priori, the very number the Cape Cod sets out to check. The data say ${ep07Pct(ep07Cc.elr)}.`,
        ],
      },
      run: async (ctx) => {
        ep07d2State.widget.replaceChildren();
        await ctx.countTo(ep07d2State.pooled, ep07X.naive.ratio, ep07Cc.elr, 1400, (v) => `ELR ${ep07F(v)}`);
        ep07d2State.pooled.textContent = `ELR ${ep07F(ep07Cc.elr)}`;
        await ep07Equation(ctx, ["ELR", "=", [`${ep07Cc.total_paid}`, "paid"], "÷", [ep07M(ep07Cc.total_used), "premium"], "=", [ep07F(ep07Cc.elr), "premium"]], { x: 800, y: 630, align: "centre" });
      },
    },
  ],
};
