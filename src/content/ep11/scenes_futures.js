/**
 * scenes_futures.js — episode 11, scene 5, the showpiece: The Thousand Futures. The real
 * triangle (CAS company 620), pseudo-triangles flickering past and stacking into a histogram,
 * the histogram settling as the simulations grow, and a slider that reads off percentiles.
 */

import { ep11Real, ep11Sum, ep11Grid, ep11K, ep11M, ep11Source, ep11Pct, ep11Th } from "./ep11_world.js";
import { ep11Chart } from "./ep11_hist.js";
import { sceneFadeIn, sceneFadeOut, sceneText } from "../shared/scene_draw.js";

const ep11s5Years = ep11Real.years;
const ep11s5Hist = ep11Real.stages[3].histogram;
const ep11s5Perc = ep11Sum.percentiles;
const ep11s5State = { table: null, chart: null, grid: null, read: null, head: null, label: null, side: null, slider: null };

/** The real triangle as a compact table of running totals. */
function ep11s5Table(ctx) {
  const g = ctx.el("g", { style: "opacity:0" });
  sceneText(ctx, g, ep11Source, 190, 56, { size: 24 });
  sceneText(ctx, g, "age in months", 190, 100, { size: 22 });
  ep11Real.lags.forEach((lag, j) => sceneText(ctx, g, `${lag * 12}`, 250 + j * 122 + 61, 134, { anchor: "middle", size: 22 }));
  ep11s5Years.forEach((y, i) => {
    sceneText(ctx, g, `${y}`, 190, 182 + i * 44, { size: 24 });
    ep11Real.triangle[y].forEach((v, j) => sceneText(ctx, g, ep11K(v), 250 + j * 122 + 61, 182 + i * 44, { anchor: "middle", size: 22, tone: "paid" }));
  });
  return g;
}

/** The histogram, the residual grid and their labels. */
function ep11s5Frame(ctx) {
  const g = ctx.el("g", { style: "opacity:0" });
  ep11s5State.chart = ep11Chart(ctx, g);
  sceneText(ctx, g, "One pseudo-triangle: residuals drawn", 100, 170, { size: 24 });
  ep11s5State.grid = ep11Grid(ctx, g, { x: 120, y: 195, rows: 10, size: 32 });
  sceneText(ctx, g, "pink: above the fitted value · blue: below", 120, 545, { size: 20 });
  ep11s5State.read = sceneText(ctx, g, "", 120, 590, { size: 28, tone: "reserve" });
  ep11s5State.head = sceneText(ctx, g, "", 560, 135, { size: 28 });
  return g;
}

/** Add one reserve to a running count of bins and redraw. */
function ep11s5Add(counts, v) {
  const k = Math.min(counts.length - 1, Math.max(0, Math.floor((v - ep11s5Hist.lo) / ep11s5Hist.width)));
  counts[k] += 1;
  ep11s5State.chart.hist.set(counts, 5);
}

const ep11s5Stops = ep11s5Perc.filter((p) => [25, 50, 75, 90, 95, 99, 99.5].includes(p.p));

/** Ask for a percentile on the slider; the shaded share follows it. */
function ep11s5Ask(ctx) {
  const root = ep11s5State.slider;
  root.replaceChildren();
  const draw = (i) => {
    const p = ep11s5Stops[i];
    ep11s5State.chart.clear();
    ep11s5State.chart.shade(p.value);
    ep11s5State.chart.mark(p.value, `${ep11Th(p.p)}:`);
    ep11s5State.head.textContent = `${p.p}% of the ${ep11K(ep11Sum.n)} simulations fall below ${ep11K(p.value)}`;
  };
  draw(1);
  return ctx.ask({
    type: "slider", root, prompt: "Move the percentile", x1: 600, x2: 1450, y: 640, min: 0, max: ep11s5Stops.length - 1, step: 1, value: 1,
    stops: ep11s5Stops.map((p, i) => ({ value: i, label: `${p.p}` })), format: (i) => `${ep11Th(ep11s5Stops[i].p)} percentile`,
    answer: ep11s5Stops.length - 1, onChange: draw, until: (v, visited) => visited.size >= 4,
  });
}

/** Episode 11, scene 5: the showpiece. */
export const ep11Scene5 = {
  id: "ep11-s5",
  title: "The thousand futures",
  kind: "film",
  setup(ctx) {
    ep11s5State.table = ep11s5Table(ctx);
    ep11s5State.label = ep11s5Frame(ctx);
    ep11s5State.slider = ctx.el("g", {});
  },
  beats: [
    {
      caption: `A real motor triangle: ${ep11Source}. Its chain-ladder reserve is ${ep11K(ep11Real.cl_reserve)}.`,
      more: {
        title: "Where the data comes from",
        text: [
          `The Casualty Actuarial Society publishes a database of real insurers' triangles. This is private passenger auto, company ${ep11Real.grcode}, paid claims to the end of ${ep11Real.as_at}, accident years ${ep11Real.years[0]} to ${ep11Real.years.at(-1)}, in US$ thousands. Every number is a running total.`,
          `The volume-weighted factors, as in The Ladder, are ${ep11Real.factors.map((f) => f.toFixed(4)).join(", ")}. Latest paid values total ${ep11K(ep11Real.latest_total)}, and the chain ladder projects ${ep11K(ep11Real.cl_reserve)} still to pay.`,
          `A real triangle has ${ep11Real.cells} cells and ${ep11Real.parameters} parameters (${ep11Real.years.length} row effects and ${ep11Real.years.length} column effects, less one), leaving ${ep11Real.dof} degrees of freedom: enough to resample.`,
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep11s5State.table, 800),
    },
    {
      caption: `Fit the ODP, take its ${ep11Real.pool_size} usable residuals (stretched by ${ep11Real.stretch}) and dispersion φ = ${ep11Real.phi}. Now play out futures: each pseudo-triangle ends in one simulated reserve.`,
      more: {
        title: "The same steps at full scale",
        text: [
          `Fitted values come from dividing back with the factors, as in the Tiny Triangle. The residuals r = (actual − expected) ÷ √expected number ${ep11Real.cells}; the two corners are zero and are left out, leaving ${ep11Real.pool_size}. They range from ${ep11Real.residual_range[0]} to ${ep11Real.residual_range[1]}.`,
          `Dispersion φ = Σ r² ÷ (${ep11Real.cells} − ${ep11Real.parameters}) = Σ r² ÷ ${ep11Real.dof} = ${ep11Real.phi}. It is large because the cells are in US$ thousands: variance = φ × expected, so AY${ep11Real.years.at(-1)}'s first cell, ${ep11K(ep11Real.triangle[ep11Real.years.at(-1)][0])}, has a standard deviation near ${ep11K(Math.sqrt(ep11Real.phi * ep11Real.triangle[ep11Real.years.at(-1)][0]))}.`,
          `The stretch is √(${ep11Real.cells} ÷ ${ep11Real.dof}) = ${ep11Real.stretch}. Each simulation then runs the five steps: resample, rebuild, refit, add process variance, total.`,
        ],
      },
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep11s5State.table, 400);
        ep11s5State.chart.hist.set(new Array(ep11s5Hist.counts.length).fill(0), 5);
        await sceneFadeIn(ctx, ep11s5State.label, 700);
      },
    },
    {
      caption: "Watch twelve of them. Each pseudo-triangle has its own residuals, a different reserve, and drops one block into the histogram. The futures pile up.",
      more: {
        title: "What each flicker is",
        text: [
          "Each grid is the draw of residuals for one simulation: warm squares positive, cool squares negative, darker for bigger. No two are alike.",
          `The number under the grid is that simulation's total reserve after process variance, such as ${ep11K(ep11Real.flicker[0].reserve)} for the first. Its blocks fall in bins ${ep11K(ep11s5Hist.width)} wide.`,
          "Any single simulation is not a forecast. It is one of many possible reserves; only the pile of them means something.",
        ],
      },
      run: async (ctx) => {
        const counts = new Array(ep11s5Hist.counts.length).fill(0);
        ep11s5State.head.textContent = "Each simulation adds one block";
        for (const g of ep11Real.flicker) {
          ep11s5State.grid.paint(g.residuals, ep11s5Years);
          ep11s5State.read.textContent = `reserve ${ep11K(g.reserve)}`;
          ep11s5Add(counts, g.reserve);
          await ctx.wait(450);
        }
      },
    },
    {
      caption: `Now ${ep11Real.stages.map((s) => ep11K(s.sims)).join(", ").replace(/, ([^,]+)$/, " and $1")} simulations. The ragged blocks settle into a smooth hill centred near ${ep11K(ep11Sum.mean)}: the distribution of reserves.`,
      more: {
        title: "Why more simulations smooth the picture",
        text: [
          `With ${ep11Real.stages[0].sims} simulations the mean is ${ep11K(ep11Real.stages[0].summary.mean)}; with ${ep11K(ep11Real.stages[1].sims)}, ${ep11K(ep11Real.stages[1].summary.mean)}; with ${ep11K(ep11Real.stages[2].sims)}, ${ep11K(ep11Real.stages[2].summary.mean)}; with ${ep11K(ep11Real.stages[3].sims)}, ${ep11K(ep11Sum.mean)}.`,
          `Standard deviations: ${ep11Real.stages.map((s) => ep11K(s.summary.sd)).join(", ")}. The middle settles first; the tails take longer, because only a few simulations land far out.`,
          "The seed fixes the run: the same seed gives the same ten thousand reserves every time.",
        ],
      },
      run: async (ctx) => {
        ep11s5State.read.textContent = "";
        for (let i = 0; i < ep11Real.stages.length; i += 1) {
          ep11s5State.chart.set(i);
          ep11s5State.head.textContent = `${ep11K(ep11Real.stages[i].sims)} simulations`;
          await ctx.wait(1100);
        }
      },
    },
    {
      caption: `Read the middle: the mean is ${ep11K(ep11Sum.mean)} and the standard deviation ${ep11K(ep11Sum.sd)}, so a typical simulated reserve is about ${ep11K(ep11Sum.sd)} either side of the mean.`,
      more: {
        title: "Mean and standard deviation of the simulations",
        text: [
          `Add up all ${ep11K(ep11Sum.n)} simulated reserves and divide by ${ep11K(ep11Sum.n)}: the mean is ${ep11K(ep11Sum.mean)}. The chain-ladder reserve was ${ep11K(ep11Real.cl_reserve)}; the two agree closely because the model is built on the chain ladder.`,
          `The standard deviation measures typical distance from the mean: ${ep11K(ep11Sum.sd)}, ${ep11Sum.cv}% of the mean. The smallest simulated reserve is ${ep11K(ep11Sum.min)} and the largest ${ep11K(ep11Sum.max)}.`,
        ],
      },
      run: async (ctx) => {
        ep11s5State.chart.clear();
        ep11s5State.chart.mark(ep11Sum.mean, "mean");
        ep11s5State.head.textContent = `standard deviation ${ep11K(ep11Sum.sd)} (${ep11Sum.cv}% of the mean)`;
        await ctx.wait(400);
      },
    },
    {
      caption: `Your turn: move along the percentiles. The 50th is ${ep11K(ep11Pct(50))}, the 75th ${ep11K(ep11Pct(75))}, the 99.5th ${ep11K(ep11Pct(99.5))}. A percentile is the value that share of simulations fall below.`,
      more: {
        title: "How a percentile is read",
        text: [
          `Sort the ${ep11K(ep11Sum.n)} simulated reserves from smallest to largest. The 75th percentile is the value in position 75% × ${ep11K(ep11Sum.n)} = ${ep11K(0.75 * ep11Sum.n)}: ${ep11K(ep11Pct(75))}. Three quarters of the futures cost no more than that.`,
          `The 99.5th percentile is the value in position 99.5% × ${ep11K(ep11Sum.n)} = ${ep11K(0.995 * ep11Sum.n)}: ${ep11K(ep11Pct(99.5))}. Only 50 futures in ${ep11K(ep11Sum.n)} cost more.`,
          `Compare the 50th, ${ep11K(ep11Pct(50))}, with the mean, ${ep11K(ep11Sum.mean)}: nearly the same here, because the hill is close to symmetric. The 99.5th is ${ep11K(ep11Pct(99.5) - ep11Sum.mean)} above the mean.`,
        ],
      },
      run: async (ctx) => {
        await ep11s5Ask(ctx);
      },
    },
  ],
};
