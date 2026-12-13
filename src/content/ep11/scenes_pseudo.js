/**
 * scenes_pseudo.js — episode 11, scene 4: one other possible past, built by hand on the Tiny
 * Triangle (mechanics only): resample the stretched residuals, rebuild a pseudo-triangle, refit
 * the chain ladder, add process variance. The steps of one simulation.
 */

import { ep11T, ep11Odp, ep11Pseudo, ep11Years, ep11Ages, ep11Equation, ep11F, ep11M, ep11Card } from "./ep11_world.js";
import { triangleDraw } from "../shared/triangle_draw.js";
import { sceneFadeIn, sceneFadeOut, sceneText, scenePill } from "../shared/scene_draw.js";

const ep11s4Tri = { x: 360, y: 280, years: ep11Years, ages: ep11Ages, cellW: 160, cellH: 64, size: 28 };
const ep11s4Cell = { e: ep11Odp.fitted["2021"][0], s: ep11Odp.sqrt_expected["2021"][0], r: ep11Pseudo.draws["2021"][0], v: ep11Pseudo.incremental["2021"][0] };
const ep11s4M = ep11Odp.future["2024"][0];
const ep11s4Var = ep11Odp.phi * ep11s4M;
const ep11s4State = { hat: null, draws: null, pseudo: null, refit: null, card: null, tri: null, eq: null };

/** Clear the equation area and draw a new equation in it. */
function ep11s4Eq(ctx, pieces, y = 610) {
  ep11s4State.eq.replaceChildren();
  return ep11Equation(ctx, pieces, { x: 160, y, parent: ep11s4State.eq });
}

/** Episode 11, scene 4: one pseudo-triangle. */
export const ep11Scene4 = {
  id: "ep11-s4",
  title: "One other possible past",
  kind: "film",
  setup(ctx) {
    const hat = ctx.el("g", { style: "opacity:0" });
    sceneText(ctx, hat, "The hat: eight residuals, each × the stretch", 250, 66, { size: 26 });
    ep11Pseudo.pool.forEach((p, i) => scenePill(ctx, hat, ep11F(p.stretched), 310 + i * 160, 118, { size: 26, tone: "factor" }));
    ep11s4State.hat = hat;
    const draws = ctx.el("g", { style: "opacity:0" });
    ep11s4State.tri = triangleDraw(ctx, draws, { ...ep11s4Tri, values: ep11Pseudo.draws, tone: "factor", places: 4, title: "Residuals drawn", unit: "one for every cell" });
    ep11s4State.draws = draws;
    const pseudo = ctx.el("g", { style: "opacity:0" });
    triangleDraw(ctx, pseudo, { ...ep11s4Tri, values: ep11Pseudo.incremental, tone: "ultimate", places: 2, title: "Pseudo-triangle, incremental", unit: "AED thousands" });
    ep11s4State.pseudo = pseudo;
    const refit = ctx.el("g", { style: "opacity:0" });
    sceneText(ctx, refit, "Refit factors", 1180, 300, { size: 26 });
    ep11Pseudo.factors.forEach((f, i) => sceneText(ctx, refit, ep11F(f), 1180, 350 + i * 50, { size: 30, tone: "factor" }));
    sceneText(ctx, refit, `reserve ${ep11M(ep11Pseudo.reserve)}`, 1180, 540, { size: 30, tone: "reserve" });
    sceneText(ctx, refit, `was ${ep11M(ep11T.paid_cl.total_reserve)}`, 1180, 580, { size: 24 });
    ep11s4State.refit = refit;
    ep11s4State.card = ep11Card(ctx, { x: 330, y: 150, width: 940, title: "One simulation", tone: "accent", lines: ["1  resample the residuals", "2  rebuild a pseudo-triangle", "3  refit the chain ladder", "4  add process variance", "5  total the future cells: one reserve"] });
    ep11s4State.eq = ctx.el("g", {});
  },
  beats: [
    {
      caption: `Now resample. The eight residuals go in a hat, the two zero corners left out, each stretched by √(${ep11Odp.cells} ÷ ${ep11Odp.dof}) = ${ep11F(ep11Odp.stretch)} so their spread is not too small.`,
      more: {
        title: "The hat, and why the stretch",
        text: [
          `The eight usable residuals are ${ep11Pseudo.pool.map((p) => ep11F(p.r)).join(", ")}.`,
          `The fit used up ${ep11Odp.parameters} of the ${ep11Odp.cells} cells' worth of freedom, so the residuals are a little smaller than the true errors. Squared residuals added and divided by ${ep11Odp.cells} would understate the spread; dividing by the ${ep11Odp.dof} degrees of freedom is the dispersion rule. To match it, each residual is multiplied by √(${ep11Odp.cells} ÷ ${ep11Odp.dof}) = √${ep11F(ep11Odp.stretch_ratio)} = ${ep11F(ep11Odp.stretch)}.`,
          `For example ${ep11F(ep11Pseudo.pool[0].r)} × ${ep11F(ep11Odp.stretch)} = ${ep11F(ep11Pseudo.pool[0].stretched)}.`,
        ],
      },
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep11s4State.hat, 700);
        await ep11s4Eq(ctx, ["stretch", "=", "√", "(", [`${ep11Odp.cells}`, "paid"], "÷", [`${ep11Odp.dof}`, "paid"], ")", "=", [ep11F(ep11Odp.stretch), "factor"]]);
      },
    },
    {
      caption: `Draw one residual for every cell, with replacement: the same one can come up twice. AY2021's 12-month and 36-month cells both drew ${ep11F(ep11Pseudo.draws["2021"][0])}.`,
      more: {
        title: "Resampling with replacement",
        text: [
          "With replacement means a residual goes back in the hat after each draw, so every draw is from the same eight. That is why the same number can appear twice, and why some residuals may never be drawn at all.",
          "The idea: if the model is right, the residuals are a sample of how far real cells wander from their expected values. Drawing from them again, in a new order, shows other pasts that could just as well have happened.",
          "Each cell takes its own draw, whatever its position: the residual drawn for the 12-month cell may come from any other cell of the hat.",
        ],
      },
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep11s4State.draws, 700);
        await Promise.all(ep11s4State.tri.light("cells", [[2021, 0], [2021, 2]], "accent", 0.3).map((s) => sceneFadeIn(ctx, s, 500)));
        ep11s4State.eq.replaceChildren();
      },
    },
    {
      caption: `Rebuild each cell: expected + drawn residual × √expected. AY2021 at 12 months: ${ep11M(ep11s4Cell.e)} + ${ep11F(ep11s4Cell.r)} × ${ep11F(ep11s4Cell.s)} = ${ep11M(ep11s4Cell.v)}.`,
      more: {
        title: "Turning a residual back into a cell",
        text: [
          "A residual was (actual − expected) ÷ √expected. Run it backwards: actual = expected + residual × √expected. With a different residual, the cell comes out different.",
          `AY2021 at 12 months: ${ep11F(ep11s4Cell.r)} × ${ep11F(ep11s4Cell.s)} = ${ep11M(ep11s4Cell.r * ep11s4Cell.s)}, and ${ep11M(ep11s4Cell.e)} + ${ep11M(ep11s4Cell.r * ep11s4Cell.s)} = ${ep11M(ep11s4Cell.v)}, against ${ep11Odp.incremental["2021"][0]} really observed.`,
          `Every cell is rebuilt the same way: AY2021 ${ep11Pseudo.incremental["2021"].map(ep11M).join(", ")}; AY2022 ${ep11Pseudo.incremental["2022"].map(ep11M).join(", ")}; AY2023 ${ep11Pseudo.incremental["2023"].map(ep11M).join(", ")}; AY2024 ${ep11M(ep11Pseudo.incremental["2024"][0])}.`,
        ],
      },
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep11s4State.draws, 400);
        await sceneFadeIn(ctx, ep11s4State.pseudo, 700);
        await ep11s4Eq(ctx, [[ep11M(ep11s4Cell.e), "ultimate"], "+", [ep11F(ep11s4Cell.r), "factor"], "×", [ep11F(ep11s4Cell.s), "factor"], "=", [ep11M(ep11s4Cell.v), "accent"]]);
      },
    },
    {
      caption: `That pseudo-triangle is one other possible past. Refit the chain ladder to it: factors ${ep11Pseudo.factors.map(ep11F).join(", ")}, and a reserve of ${ep11M(ep11Pseudo.reserve)}, not ${ep11M(ep11T.paid_cl.total_reserve)}.`,
      more: {
        title: "Refitting",
        text: [
          `Add each row up to a running total: AY2021 ${ep11Pseudo.cumulative["2021"].map(ep11M).join(", ")}; AY2022 ${ep11Pseudo.cumulative["2022"].map(ep11M).join(", ")}; AY2023 ${ep11Pseudo.cumulative["2023"].map(ep11M).join(", ")}; AY2024 ${ep11M(ep11Pseudo.cumulative["2024"][0])}.`,
          `The chain-ladder steps of The Ladder on those running totals give factors ${ep11Pseudo.factors.map(ep11F).join(", ")}, and reserves by year ${ep11Pseudo.reserves.map(ep11M).join(", ")}. Their total is ${ep11M(ep11Pseudo.reserve)}.`,
          `The pseudo-past happened to pay more early on, so the refit expects more still to come. That one reserve is one point of the distribution.`,
        ],
      },
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep11s4State.refit, 700);
        await ep11s4Eq(ctx, ["pseudo-reserve", "=", [ep11M(ep11Pseudo.reserve), "reserve"]]);
      },
    },
    {
      caption: `The future is also random. Each future cell gets process variance: variance = φ × its mean. A cell with mean ${ep11M(ep11s4M)} has variance ${ep11F(ep11Odp.phi)} × ${ep11M(ep11s4M)} = ${ep11M(ep11s4Var)}.`,
      more: {
        title: "Process variance in each simulation",
        text: [
          `The refit gives each future cell a mean, such as ${ep11M(ep11s4M)} for AY2024's next period (in the original fit). Even if the mean were exactly right, the cell would not land on it.`,
          `So the cell is drawn at random, with that mean and variance φ × mean = ${ep11F(ep11Odp.phi)} × ${ep11M(ep11s4M)} = ${ep11M(ep11s4Var)}, a standard deviation of √${ep11M(ep11s4Var)} = ${ep11M(Math.sqrt(ep11s4Var))}. A gamma distribution is the usual choice because it cannot go below zero and its variance can be matched to any mean.`,
          "Resampling residuals captures the uncertainty in the model's fit (parameter error); this extra draw captures the randomness of the payments themselves (process error), as in The Fog.",
        ],
      },
      run: async (ctx) => {
        await ep11s4Eq(ctx, ["variance", "=", ["φ", "accent"], "×", "mean", "=", [ep11F(ep11Odp.phi), "accent"], "×", [ep11M(ep11s4M), "factor"], "=", [ep11M(ep11s4Var), "reserve"]]);
      },
    },
    {
      caption: "Total the random future cells: one simulated reserve. That is one simulation. The bootstrap repeats it thousands of times, and the pile of reserves is the distribution of reserves.",
      more: {
        title: "The five steps",
        text: [
          "Resample the residuals; rebuild the pseudo-triangle; refit the chain ladder; add process variance to each future cell; total the future cells. Back to the first step with fresh draws.",
          `The Tiny Triangle cannot take this further: ${ep11Odp.dof} degrees of freedom, two zero corners and ${ep11Odp.cells - 2} residuals would make any histogram a few spikes. A real motor triangle has dozens of cells, so the next pages use one.`,
        ],
      },
      run: async (ctx) => {
        ep11s4State.eq.replaceChildren();
        await Promise.all([ep11s4State.pseudo, ep11s4State.refit, ep11s4State.hat].map((n) => sceneFadeOut(ctx, n, 400)));
        await sceneFadeIn(ctx, ep11s4State.card, 800);
      },
    },
  ],
};
