/**
 * scenes_traps.js — episode 11, scene 7: three traps. Too few simulations (five short runs of
 * 100 against 10,000), a cell below zero (the model cannot fit it), and a recap card.
 */

import { ep11Real, ep11Sum, ep11K, ep11Pct, ep11Neg, ep11Card } from "./ep11_world.js";
import { ep11RunsPicture } from "./ep11_runs.js";
import { sceneFadeIn, sceneFadeOut, sceneText, scenePill } from "../shared/scene_draw.js";

const ep11s7Runs = ep11Real.small_runs;
const ep11s7Lo = Math.min(...ep11s7Runs.map((r) => r.p995));
const ep11s7Hi = Math.max(...ep11s7Runs.map((r) => r.p995));
const ep11s7State = { runs: null, neg: null, card: null };

/** The negative-cell picture: running totals and the incrementals they give. */
function ep11s7NegPicture(ctx) {
  const g = ctx.el("g", { style: "opacity:0" });
  const ages = [12, 24, 36, 48];
  sceneText(ctx, g, "One accident year", 250, 120, { size: 28 });
  ages.forEach((a, j) => sceneText(ctx, g, `${a}`, 600 + j * 190, 190, { anchor: "middle", size: 26 }));
  sceneText(ctx, g, "age in months", 1400, 190, { size: 22 });
  sceneText(ctx, g, "running total", 250, 270, { size: 28, tone: "paid" });
  sceneText(ctx, g, "paid in the period", 250, 380, { size: 28, tone: "factor" });
  ep11Neg.cumulative.forEach((v, j) => scenePill(ctx, g, `${v}`, 600 + j * 190, 262, { size: 30, tone: "paid" }));
  ep11Neg.incremental.forEach((v, j) => scenePill(ctx, g, v < 0 ? `−${-v}` : `${v}`, 600 + j * 190, 372, { size: 30, tone: v < 0 ? "case" : "factor" }));
  return g;
}

/** Episode 11, scene 7: three traps. */
export const ep11Scene7 = {
  id: "ep11-s7",
  title: "Three traps",
  kind: "film",
  setup(ctx) {
    ep11s7State.runs = ep11RunsPicture(ctx, ctx.root, 170);
    ep11s7State.neg = ep11s7NegPicture(ctx);
    ep11s7State.card = ep11Card(ctx, {
      x: 330, y: 130, width: 940, title: "Before you trust a bootstrap", tone: "accent",
      lines: ["Simulate enough: the tail wobbles with few runs", "The mean is a middle, not a safe figure", "Check for cells below zero before fitting"],
    });
  },
  beats: [
    {
      caption: `Trap one: too few simulations. Five runs of 100, with different seeds, put the 99.5th percentile anywhere from ${ep11K(ep11s7Lo)} to ${ep11K(ep11s7Hi)}. With ${ep11K(ep11Sum.n)} it is ${ep11K(ep11Pct(99.5))}.`,
      more: {
        title: "Why 100 simulations is not enough",
        text: [
          `The 99.5th percentile of 100 simulations is the 100th of 100: simply the largest. One lucky draw decides it, and a new seed gives a new largest: ${ep11s7Runs.map((r) => ep11K(r.p995)).join(", ")}.`,
          `The range ${ep11K(ep11s7Hi)} − ${ep11K(ep11s7Lo)} = ${ep11K(ep11s7Hi - ep11s7Lo)} is large compared with the mean's own spread: the means of those runs are ${ep11s7Runs.map((r) => ep11K(r.mean)).join(", ")}, much steadier.`,
          `A tail percentile rests on the few simulations beyond it: with ${ep11K(ep11Sum.n)} simulations only ${ep11K(ep11Sum.n - 0.995 * ep11Sum.n)} lie above the 99.5th. A good habit is to rerun with another seed and check that the figure hardly moves.`,
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep11s7State.runs, 800),
    },
    {
      caption: "Trap two: a cell below zero. A refund can make a running total fall. The log link only makes positive values, so the model cannot match that cell.",
      more: {
        title: "Negative cells and the ODP model",
        text: [
          `Take a row of running totals ${ep11Neg.cumulative.join(", ")}. The paid in each period is ${ep11Neg.incremental.map((v) => (v < 0 ? `−${-v}` : v)).join(", ")}: the third is below zero.`,
          "The model says expected = exp(row effect + column effect). exp of any number is positive, so no choice of effects can reach a negative cell, and the Poisson idea of a count of events cannot produce one either. Software may refuse to fit, or fit badly.",
          `Real triangles do contain such cells (refunds, corrections, recoveries). The triangle used here has ${ep11Real.negative_cells} of them. When yours has some, find out why, then decide with care how to treat them (for instance a small adjustment to the column), and say what you did.`,
        ],
      },
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep11s7State.runs, 400);
        await sceneFadeIn(ctx, ep11s7State.neg, 800);
      },
    },
    {
      caption: "Three traps, then: too few simulations, the mean read as safe, and cells below zero. The bootstrap answers only as well as its simulations, its question and its data.",
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep11s7State.neg, 400);
        await sceneFadeIn(ctx, ep11s7State.card, 800);
      },
    },
  ],
};
