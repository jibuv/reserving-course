/**
 * decisions.js — episode 11's first two decision points: which divisor turns the squared
 * residuals into the dispersion parameter, and which number is the board's 75% figure.
 */

import { ep11Odp, ep11Sum, ep11Pct, ep11F, ep11K, ep11Equation } from "./ep11_world.js";
import { ep11Chart } from "./ep11_hist.js";
import { decisionChoice } from "../shared/decision_choice.js";
import { sceneFadeIn, sceneText } from "../shared/scene_draw.js";

const ep11d1State = { widget: null, eq: null };
const ep11d1Sum = ep11Odp.sum_squares;
const ep11d1Div = (n) => ep11F(ep11d1Sum / n);

/** Decision 1: the divisor for the dispersion parameter. */
export const ep11Decision1 = {
  id: "ep11-d1",
  title: "Your turn: the dispersion parameter",
  kind: "decision",
  setup(ctx) {
    sceneText(ctx, ctx.root, `Sum of squared residuals: ${ep11F(ep11d1Sum)}`, 380, 190, { size: 36, tone: "factor" });
    sceneText(ctx, ctx.root, `${ep11Odp.cells} cells · ${ep11Odp.parameters} parameters`, 380, 270, { size: 36, tone: "paid" });
    ep11d1State.widget = ctx.el("g", {});
    ep11d1State.eq = ctx.el("g", {});
  },
  beats: [
    {
      caption: "The dispersion parameter φ is the sum of squared residuals divided by something. The fit used up some of the cells' freedom to estimate its parameters.",
      run: (ctx) => ctx.wait(400),
    },
    {
      caption: "What do you divide the sum by to get φ?",
      run: (ctx) => decisionChoice(ctx, ep11d1State.widget, {
        prompt: "What do you divide the sum by to get φ?", answer: "dof",
        options: [
          { id: "cells", label: `÷ ${ep11Odp.cells} cells = ${ep11d1Div(ep11Odp.cells)}`, hint: `That divides by every cell, as if no parameter had been fitted. ${ep11Odp.parameters} parameters were estimated from these cells, so the residuals understate the spread. Divide by cells − parameters.` },
          { id: "nm1", label: `÷ ${ep11Odp.cells - 1} = ${ep11d1Div(ep11Odp.cells - 1)}`, hint: `Cells − 1 is the rule for an average, where one number is estimated. Here ${ep11Odp.parameters} parameters were estimated.` },
          { id: "params", label: `÷ ${ep11Odp.parameters} parameters = ${ep11d1Div(ep11Odp.parameters)}`, hint: "That divides by the parameters. What matters is how much freedom is left after fitting them: cells − parameters." },
          { id: "dof", label: `÷ ${ep11Odp.dof} degrees of freedom = ${ep11d1Div(ep11Odp.dof)}` },
        ],
        y: 420, perRow: 2, width: 560, height: 90,
      }),
    },
    {
      caption: `${ep11Odp.cells} cells − ${ep11Odp.parameters} parameters = ${ep11Odp.dof} degrees of freedom. φ = ${ep11F(ep11d1Sum)} ÷ ${ep11Odp.dof} = ${ep11F(ep11Odp.phi)}: a little above 1, so slightly more spread than a pure Poisson.`,
      more: {
        title: "Why cells − parameters",
        text: [
          `The ${ep11Odp.parameters} parameters were chosen to make the fit as close as possible, so the residuals come out smaller than the true errors would. Each parameter removes one piece of freedom from the cells.`,
          `What is left is the degrees of freedom: ${ep11Odp.cells} − ${ep11Odp.parameters} = ${ep11Odp.dof}. Dividing by it, φ = ${ep11F(ep11d1Sum)} ÷ ${ep11Odp.dof} = ${ep11F(ep11Odp.phi)}, corrects for the shrinking.`,
          `The other answers: ÷ ${ep11Odp.cells} gives ${ep11d1Div(ep11Odp.cells)}, ÷ ${ep11Odp.cells - 1} gives ${ep11d1Div(ep11Odp.cells - 1)} and ÷ ${ep11Odp.parameters} gives ${ep11d1Div(ep11Odp.parameters)}; all would understate the spread of future cells.`,
        ],
      },
      run: async (ctx) => {
        ep11d1State.widget.replaceChildren();
        await ep11Equation(ctx, ["φ", "=", [ep11F(ep11d1Sum), "factor"], "÷", [`${ep11Odp.dof}`, "paid"], "=", [ep11F(ep11Odp.phi), "accent"]], { x: 330, y: 600, parent: ep11d1State.eq });
      },
    },
  ],
};

const ep11d2State = { chart: null, widget: null, eq: null };
const ep11d2Plus = ep11Sum.mean + ep11Sum.sd;

/** Decision 2: the board's 75% figure. */
export const ep11Decision2 = {
  id: "ep11-d2",
  title: "The board asks for a 75% figure",
  kind: "decision",
  setup(ctx) {
    ep11d2State.chart = ep11Chart(ctx, ctx.root);
    ep11d2State.chart.set(3);
    ep11d2State.widget = ctx.el("g", {});
    ep11d2State.eq = ctx.el("g", {});
  },
  beats: [
    {
      caption: `The board asks for a reserve figure that is enough in 75% of the futures. Here are the ${ep11K(ep11Sum.n)} simulated reserves, in US$ thousands.`,
      run: async (ctx) => {
        ep11d2State.chart.mark(ep11Sum.mean, "mean");
        await ctx.wait(400);
      },
    },
    {
      caption: "The board asks for a 75% figure: which number?",
      run: (ctx) => decisionChoice(ctx, ep11d2State.widget, {
        prompt: "The board asks for a 75% figure: which number?", answer: "p75",
        options: [
          { id: "mean", label: ep11K(ep11Sum.mean), hint: `That is the mean. About half the simulations fall below it, so it is enough in roughly 50% of the futures, not 75%.` },
          { id: "p75", label: ep11K(ep11Pct(75)) },
          { id: "p995", label: ep11K(ep11Pct(99.5)), hint: "That is the 99.5th percentile, the solvency level. It is enough in 99.5% of the futures: far more than the 75% asked for." },
          { id: "plus", label: ep11K(ep11d2Plus), hint: `That is the mean plus one standard deviation, ${ep11K(ep11Sum.mean)} + ${ep11K(ep11Sum.sd)}. A standard deviation is a distance, not a level of confidence: read the percentile off the simulations instead.` },
        ],
        y: 590, width: 330, height: 76, gap: 20,
      }),
    },
    {
      caption: `${ep11K(ep11Pct(75))}: the 75th percentile. ${ep11K(0.75 * ep11Sum.n)} of the ${ep11K(ep11Sum.n)} simulations fall at or below it. It sits ${ep11K(ep11Pct(75) - ep11Sum.mean)} above the mean.`,
      more: {
        title: "Which number answers which question",
        text: [
          `A confidence level of 75% asks for the value that 75% of the simulated futures do not exceed: the 75th percentile, ${ep11K(ep11Pct(75))}.`,
          `${ep11K(ep11Sum.mean)} is the mean: with about half the futures above it, it is not a 75% figure. ${ep11K(ep11Pct(99.5))} is the 99.5th percentile, for a 1-in-200 standard. ${ep11K(ep11d2Plus)} is the mean plus a standard deviation: it is a distance from the mean, not a level of confidence, and the percentile is read straight off the simulations without any assumption about shape.`,
          `${ep11K(ep11Pct(75))} − ${ep11K(ep11Sum.mean)} = ${ep11K(ep11Pct(75) - ep11Sum.mean)}: that is the extra reserve the board is asking to hold for 75% confidence.`,
        ],
      },
      run: async (ctx) => {
        ep11d2State.widget.replaceChildren();
        ep11d2State.chart.clear();
        ep11d2State.chart.shade(ep11Pct(75));
        ep11d2State.chart.mark(ep11Pct(75), "75th");
        await ctx.wait(300);
      },
    },
  ],
};
