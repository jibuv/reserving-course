/**
 * capstone_scenes.js — the capstone film: brief, data checks, reading the triangle, the
 * methods, the uncertainty, the money, the memo, and the outcome.
 */

import { capE, capK, capF, capPct, capTriangle, capDerived } from "./capstone_world.js";
import { sceneFadeIn, sceneText } from "../shared/scene_draw.js";

/** Bars for reserves on a common scale from 60,000; `mark` draws a dashed line at a value. */
function capBars(ctx, rows, mark) {
  const g = ctx.el("g", { style: "opacity:0" });
  const x0 = 1080, w = 440, lo = 60000, hi = 76000;
  const xs = (v) => x0 + ((v - lo) / (hi - lo)) * w;
  rows.forEach(([label, v, tone], i) => {
    const y = 236 + i * 48;
    ctx.el("rect", { x: x0, y: y - 22, width: Math.max(4, xs(v) - x0), height: 28, rx: 5, style: `fill:var(--tone-${tone})` }, g);
    sceneText(ctx, g, label, x0 - 12, y - 1, { size: 20, anchor: "end" });
  });
  sceneText(ctx, g, "60,000", x0, 236 + rows.length * 48, { size: 18, anchor: "middle" });
  sceneText(ctx, g, "76,000", x0 + w, 236 + rows.length * 48, { size: 18, anchor: "middle" });
  if (mark) {
    ctx.el("line", { x1: xs(mark[1]), x2: xs(mark[1]), y1: 196, y2: 220 + rows.length * 48, style: "stroke:var(--tone-right);stroke-width:3;stroke-dasharray:8 6" }, g);
    sceneText(ctx, g, mark[0], xs(mark[1]), 186, { size: 20, anchor: "middle", tone: "right" });
  }
  return g;
}

/** A panel of text lines on the right; returns its (hidden) group. */
function capLines(ctx, lines, x = 1060, y = 200, size = 26) {
  const g = ctx.el("g", { style: "opacity:0" });
  lines.forEach((line, i) => sceneText(ctx, g, line, x, y + i * (size + 18), { size, tone: i === 0 ? "factor" : undefined }));
  return g;
}

const capS1 = { list: null };
export const capScene1 = {
  id: "capstone-s1", title: "The brief", kind: "film",
  setup(ctx) {
    capS1.list = capLines(ctx, ["Your review, eight steps", "1. Build and check the data", "2. Read the triangles", "3. Select factors", "4. Run the methods, choose per year", "5. Measure the uncertainty", "6. Cash flows and a discounted figure", "7. Write the memo", "8. Compare with what happened"], 200, 170, 28);
  },
  beats: [
    { caption: `A real motor book: ${capE.company}, US private passenger auto liability, from the CAS database. You value it at 31 December ${capE.valuation}.`, run: (ctx) => ctx.wait(500) },
    {
      caption: "Everything you have learned, in order, on real data. At the end you see what the claims actually cost, held back until now.",
      more: { title: "About the data", text: ["The CAS Loss Reserving Database holds real Schedule P triangles of US insurers for accident years 1988 to 1997, with ten years of development each. Amounts are US dollars, thousands.", "You see only what was known at the end of 1997, the upper triangle. The later diagonals were filled in by the insurer's later statements; the course keeps them hidden until the last scene, so your review is a genuine test."] },
      run: (ctx) => sceneFadeIn(ctx, capS1.list, 800),
    },
  ],
};

const capS2 = { tri: null, checks: null };
export const capScene2 = {
  id: "capstone-s2", title: "Data and checks", kind: "film",
  setup(ctx) {
    capS2.tri = capTriangle(ctx, capE.paid, "Paid claims, cumulative, at 31 Dec 1997");
    const yes = (ok) => (ok ? "pass ✓" : "FAIL");
    capS2.checks = capLines(ctx, [`Checks · positive values: ${yes(capE.checks.positive)} · paid never falls: ${yes(capE.checks.paid_never_falls)} · paid ≤ incurred: ${yes(capE.checks.paid_below_incurred)}`], 300, 620, 24);
  },
  beats: [
    { caption: "Ten accident years, ten ages. Before any method, check the data: no negative values, no falling cumulative paid, paid below incurred.", run: (ctx) => ctx.wait(500) },
    { caption: "All three checks pass. A failed check is fixed or explained first: a method run on broken data gives a confident wrong answer.", run: (ctx) => sceneFadeIn(ctx, capS2.checks, 700) },
  ],
};

const capS3 = { bars: null };
export const capScene3 = {
  id: "capstone-s3", title: "Reading the triangles", kind: "film",
  setup(ctx) {
    const g = ctx.el("g", {});
    sceneText(ctx, g, "Paid ÷ incurred at the latest diagonal", 300, 150, { size: 28 });
    capE.years.forEach((y, i) => {
      const r = capE.paid_to_incurred[`${y}`];
      sceneText(ctx, g, `${y}`, 380, 200 + i * 44, { anchor: "end", size: 22 });
      ctx.el("rect", { x: 400, y: 182 + i * 44, width: r * 700, height: 26, rx: 5, style: "fill:var(--tone-paid);fill-opacity:0.8" }, g);
      sceneText(ctx, g, capF(r), 412 + r * 700, 202 + i * 44, { size: 20 });
    });
    capS3.bars = g;
  },
  beats: [
    { caption: `The paid-to-incurred ratio shows settlement: the 1997 accident year is ${capF(capE.paid_to_incurred["1997"])} paid against incurred, the old years almost 1.`, run: (ctx) => ctx.wait(500) },
    { caption: `Case reserves on the latest diagonal total ${capK(capE.case_total)}. Hold that number: it matters when the methods disagree.`, run: (ctx) => ctx.wait(400) },
  ],
};

const capS4 = { list: null, bars: null };
export const capScene4 = {
  id: "capstone-s4", title: "Factors and methods", kind: "film",
  setup(ctx) {
    capS4.list = capLines(ctx, ["Total reserve, US$ thousands", `Chain ladder, paid: ${capK(capE.paid_cl.total)}`, `Bornhuetter-Ferguson, ELR ${capPct(capE.prior_elr)}: ${capK(capE.bf.total)}`, `Cape Cod, ELR ${capPct(capE.cape_cod.elr)}: ${capK(capE.cape_cod.total)}`, `Incurred-based: ${capK(capE.case_total)} case − ${capK(-capE.incurred_cl.total)} IBNR = ${capK(capE.incurred_based_total)}`], 120, 220, 28);
    capS4.bars = capBars(ctx, [["chain ladder", capE.paid_cl.total, "reserve"], ["BF", capE.bf.total, "premium"], ["Cape Cod", capE.cape_cod.total, "ultimate"], ["incurred", capE.incurred_based_total, "incurred"]]);
  },
  beats: [
    {
      caption: `Volume-weighted paid factors fall from ${capF(capE.paid_cl.factors[0])} to ${capF(capE.paid_cl.factors[8])}: by ten years this book is almost fully paid, so no tail is needed.`,
      more: { title: "The factors", text: [`Paid age-to-age factors, 12→24 to 108→120 months: ${capE.paid_cl.factors.map(capF).join(", ")}.`, "The last factors are within a tenth of a percent of 1, so a tail fitted to them adds almost nothing (the package's exponential tail gives about 1.0005). For a long-tail line you would not stop here."] },
      run: (ctx) => ctx.wait(500),
    },
    {
      caption: "Four answers within about 2,600 of each other, from different evidence. The incurred chain ladder alone gives a negative IBNR.",
      more: { title: "Where the methods' inputs come from", text: [`The BF prior, ${capPct(capE.prior_elr)}, is the chain-ladder loss ratio of the mature years 1988–1992: their ultimates over their premium. Cape Cod estimates one loss ratio from all years: paid ${capK(Object.values(capE.paid).reduce((s, r) => s + r[r.length - 1], 0))} over used-up premium, ${capPct(capE.cape_cod.elr)}.`, "Each figure on screen rounds factors to four decimals and amounts to whole thousands at each step; the package at full precision gives a chain-ladder reserve of 70,571."] },
      run: async (ctx) => { await sceneFadeIn(ctx, capS4.list, 700); await sceneFadeIn(ctx, capS4.bars, 600); },
    },
  ],
};

const capS6 = { list: null };
export const capScene6 = {
  id: "capstone-s6", title: "Uncertainty and money", kind: "film",
  setup(ctx) {
    const flows = Object.entries(capE.cash_flows).slice(0, 5).map(([y, v]) => `${y}: ${capK(v)}`);
    capS6.list = capLines(ctx, ["Expected payments by calendar year", ...flows, "… to 2006", `Present value at 3%: ${capK(capE.pv_3pct)}`], 200, 200, 28);
  },
  beats: [
    {
      caption: `Mack's standard error on the paid chain ladder is ${capK(capE.mack_total_se)}. One standard error either side of your chosen ${capK(capE.chosen.total)} is ${capK(capDerived.low)} to ${capK(capDerived.high)}.`,
      more: { title: "Which Mack figure", text: [`${capK(capE.mack_total_se)} uses Mack's own rule for the last step's variance. The chainladder package's default extrapolates that variance along a log-linear trend and gives 4,155: two accepted conventions, a few thousand dollars apart.`, "A range of one standard error is not a maximum: outcomes outside it happen about a third of the time."] },
      run: (ctx) => ctx.wait(500),
    },
    {
      caption: `Climbing the ladder gives payments by calendar year: ${capK(capE.cash_flows["1998"])} in 1998, falling fast. Discounted at 3%, they are worth ${capK(capE.pv_3pct)} today.`,
      more: { title: "Two routes, two roundings", text: [`The cash flows come from the ladder, rounding each projected cell; they add up to ${capK(capE.cash_flow_total)}, a few thousand dollars away from latest × CDF (${capK(capE.paid_cl.total)}). Each scene shows one route and says which.`, "Discounting each year's payments at 3% from the valuation date and adding gives the present value: the figure an IFRS 17 liability for incurred claims starts from, before the risk adjustment."] },
      run: (ctx) => sceneFadeIn(ctx, capS6.list, 800),
    },
  ],
};

const capS8 = { memo: null };
export const capScene8 = {
  id: "capstone-s8", title: "The memo", kind: "film",
  setup(ctx) {
    capS8.memo = capLines(ctx, ["Reserve memo, 31 December 1997", `Recommended reserve: ${capK(capE.chosen.total)} (${capE.chosen.rule})`, `Range: ${capK(capDerived.low)} to ${capK(capDerived.high)} (± one Mack standard error)`, `Key judgement: BF prior ${capPct(capE.prior_elr)} from 1988–1992`, `Key judgement: case reserves look more than adequate`, `Discounted at 3%: ${capK(capE.pv_3pct)} (ladder cash flows)`], 160, 200, 28);
  },
  beats: [
    { caption: "One page: the recommendation, the range, the key judgements and what moves the answer. Never one number on its own.", run: (ctx) => sceneFadeIn(ctx, capS8.memo, 900) },
  ],
};

const capS9 = { list: null, bars: null };
export const capScene9 = {
  id: "capstone-s9", title: "What actually happened", kind: "film",
  setup(ctx) {
    capS9.list = capLines(ctx, ["The held-back outcome", `Actually paid after 1997: ${capK(capE.actual.future_paid)}`, `Paid chain ladder: ${capK(capE.paid_cl.total)} (off by ${capK(capE.actual.error_cl)}, ${capDerived.pctCl}%)`, `Your chosen reserve: ${capK(capE.chosen.total)} (off by ${capK(capE.actual.error_chosen)})`, `Outcome is ${capDerived.zCl} standard errors from the chain ladder`], 100, 220, 26);
    capS9.bars = capBars(ctx, [["chain ladder", capE.paid_cl.total, "reserve"], ["BF", capE.bf.total, "premium"], ["Cape Cod", capE.cape_cod.total, "ultimate"], ["incurred", capE.incurred_based_total, "incurred"]], ["actual", capE.actual.future_paid]);
  },
  beats: [
    { caption: "Now the later diagonals: what the company actually paid on these claims over the following years, up to ten years of development.", run: (ctx) => ctx.wait(500) },
    {
      caption: `${capK(capE.actual.future_paid)} was paid: below every method, well inside the range. The cautious case reserves were the clue: claims settled cheaper than estimated.`,
      more: { title: "What to take from it", text: [`Every method overstated a little: the chain ladder by ${capK(-capE.actual.error_cl)} (${capDerived.pctCl}%), the chosen mix by ${capK(-capE.actual.error_chosen)}. The outcome sits ${capDerived.zCl} standard errors from the chain ladder: ordinary noise, not a broken model.`, "The incurred chain ladder's negative IBNR pointed the right way: the case reserves were more than enough. One back-test cannot prove a method right; many, across companies, are how the profession learns which methods to trust."] },
      run: async (ctx) => { await sceneFadeIn(ctx, capS9.list, 700); await sceneFadeIn(ctx, capS9.bars, 700); },
    },
  ],
};
