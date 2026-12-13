/**
 * scenes_read.js — episode 11, scene 6: reading the distribution of reserves. The mean is not
 * "safe", the 99.5th percentile is the solvency figure, and the bootstrap agrees with Mack's
 * standard error while giving the whole shape.
 */

import { ep11T, ep11Real, ep11Sum, ep11K, ep11Pct, ep11M, ep11Th } from "./ep11_world.js";
import { ep11Chart } from "./ep11_hist.js";
import { sceneFadeIn, sceneText } from "../shared/scene_draw.js";
import { resText } from "../shared/reserving_math.js";

const ep11s6Mean = ep11Sum.mean;
const ep11s6Gap = ep11Pct(99.5) - ep11s6Mean;
const ep11s6Mack = ep11T.mack;
const ep11s6State = { chart: null, notes: null, head: null };

/** Replace the lines of text under the chart. */
function ep11s6Notes(ctx, lines) {
  ep11s6State.notes.replaceChildren();
  lines.forEach(([text, tone], i) => sceneText(ctx, ep11s6State.notes, text, 560, 620 + i * 44, { size: 28, tone }));
}

/** Episode 11, scene 6: reading the distribution. */
export const ep11Scene6 = {
  id: "ep11-s6",
  title: "Reading the distribution",
  kind: "film",
  setup(ctx) {
    ep11s6State.head = sceneText(ctx, ctx.root, ep11Real.units === "US$ thousands" ? "Distribution of reserves · company 620 · US$ thousands" : "", 560, 88, { size: 28 });
    ep11s6State.chart = ep11Chart(ctx, ctx.root);
    ep11s6State.chart.set(3);
    ep11s6State.notes = ctx.el("g", {});
  },
  beats: [
    {
      caption: `Holding the mean is not "safe". About half the simulated futures cost more than ${ep11K(ep11s6Mean)}; the 50th percentile, ${ep11K(ep11Pct(50))}, sits almost on it.`,
      more: {
        title: "Why the mean is not a safe figure",
        text: [
          `The mean, ${ep11K(ep11s6Mean)}, is the average over all ${ep11K(ep11Sum.n)} futures. An average has about as much probability above as below, so a reserve set at the mean falls short in roughly half the futures.`,
          `The 50th percentile is ${ep11K(ep11Pct(50))}, just ${ep11K(ep11s6Mean - ep11Pct(50))} below the mean: the hill is close to symmetric. If it leaned hard to the right, the mean would sit well above the median and the gap would say how much.`,
          "A best guess answers 'what do we expect?'. It does not answer 'how much is enough?'. That second question needs a percentile.",
        ],
      },
      run: async (ctx) => {
        ep11s6State.chart.shade(ep11Pct(50));
        ep11s6State.chart.mark(ep11s6Mean, "mean");
        ep11s6Notes(ctx, [[`mean ${ep11K(ep11s6Mean)} · 50th percentile ${ep11K(ep11Pct(50))}`, "accent"], ["Set the reserve at the mean and you fall short about half the time.", null]]);
      },
    },
    {
      caption: `Solvency asks for more. At 99.5% the reserve is ${ep11K(ep11Pct(99.5))}: ${ep11K(ep11s6Gap)} above the mean, ${resText(ep11s6Gap / ep11s6Mean * 100, 1)}% more. Only 1 future in 200 costs more.`,
      more: {
        title: "Why 99.5% matters for solvency",
        text: [
          `An insurer is solvent while its assets cover its liabilities. If the reserve proves too small, the shortfall has to come from the insurer's capital. A regulator therefore asks whether the insurer could survive a bad future, not just an average one.`,
          `A common standard is to survive 199 futures in 200: the 99.5th percentile, 99.5% ÷ 100 × ${ep11K(ep11Sum.n)} = ${ep11K(0.995 * ep11Sum.n)} simulations at or below it. Here that is ${ep11K(ep11Pct(99.5))}.`,
          `${ep11K(ep11Pct(99.5))} − ${ep11K(ep11s6Mean)} = ${ep11K(ep11s6Gap)}: the cushion above the mean needed to meet that standard. A single-number reserve cannot show this; the distribution can.`,
          `On the other side, only ${ep11K(ep11Sum.n - 0.995 * ep11Sum.n)} of the simulations lie above, which is why this figure needs many simulations to be steady.`,
        ],
      },
      run: async (ctx) => {
        ep11s6State.chart.clear();
        ep11s6State.chart.shade(ep11Pct(99.5));
        ep11s6State.chart.mark(ep11s6Mean, "mean", "paid", 1);
        ep11s6State.chart.mark(ep11Pct(99.5), ep11Th(99.5));
        ep11s6Notes(ctx, [[`${ep11Th(99.5)} percentile ${ep11K(ep11Pct(99.5))}: ${ep11K(ep11s6Gap)} above the mean`, "accent"]]);
      },
    },
    {
      caption: `Compare Mack. Its standard error for this triangle is ${ep11K(ep11Real.mack_se)}; the bootstrap's standard deviation is ${ep11K(ep11Sum.sd)}. Two methods, one story: a spread near ${ep11Real.mack_cv}% of the reserve.`,
      more: {
        title: "Mack against the bootstrap",
        text: [
          `Mack's formula, applied to this triangle, gives a standard error of ${ep11K(ep11Real.mack_se)}, ${ep11Real.mack_cv}% of the chain-ladder reserve ${ep11K(ep11Real.cl_reserve)}. The bootstrap gives ${ep11K(ep11Sum.sd)}, ${ep11Sum.cv}% of its mean ${ep11K(ep11s6Mean)}. They differ by ${ep11K(ep11Sum.sd - ep11Real.mack_se)}: a few per cent, less than the noise in a simulation of this size.`,
          `Recall the Tiny Triangle: Mack gave a standard error of ${ep11M(ep11s6Mack.total_se)} on a reserve of ${ep11M(ep11s6Mack.total_reserve)}, a coefficient of variation of ${resText(ep11s6Mack.total_cv, 1)}%. A four-year triangle with 3 degrees of freedom is far less certain than ten years of real data.`,
          "What the bootstrap adds is the whole shape. Mack gives a mean and a standard error; to get a percentile from them you must assume a shape. The bootstrap reads the percentile straight off its simulations.",
        ],
      },
      run: async (ctx) => {
        ep11s6State.chart.clear();
        ep11s6State.chart.mark(ep11s6Mean, "mean");
        ep11s6Notes(ctx, [[`Mack standard error  ${ep11K(ep11Real.mack_se)}  (${ep11Real.mack_cv}%)`, "ultimate"], [`Bootstrap standard deviation  ${ep11K(ep11Sum.sd)}  (${ep11Sum.cv}%)`, "accent"]]);
      },
    },
  ],
};
