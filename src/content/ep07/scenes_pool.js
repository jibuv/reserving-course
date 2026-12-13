/**
 * scenes_pool.js — episode 7, scenes 3 and 4: the claims pour in beside the used-up premium
 * (showpiece, part 2), and why mature years weigh more: the Cape Cod ELR as a weighted
 * average of the years' own ratios.
 */

import {
  ep07Years, ep07Premium, ep07Cc, ep07Cl, ep07X, ep07F, ep07M, ep07List, ep07Paid, ep07ClRow,
  ep07BarChart, ep07Row,
} from "./ep07_world.js";
import { sceneFadeIn, sceneText } from "../shared/scene_draw.js";
import { resFactor } from "../shared/reserving_math.js";

const ep07PoolUsed = ep07Cc.used_premium;
const ep07PoolLatest = Object.fromEntries(ep07Years.map((y) => [y, ep07Paid(y)]));
const ep07Zero = Object.fromEntries(ep07Years.map((y) => [y, 0]));
const ep07W = ep07X.weights.rows;
const ep07s3State = { chart: null, rows: [], total: null };

/** Episode 7, scene 3: the claims pour in. */
export const ep07Scene3 = {
  id: "ep07-s3",
  title: "The claims pour in",
  kind: "film",
  setup(ctx) {
    ep07s3State.chart = ep07BarChart(ctx, { used: ep07PoolUsed, paid: ep07Zero, title: "Used-up premium and paid" });
    ep07s3State.rows = [
      ep07Row(ctx, ctx.root, 0, "Used-up", ep07Years.map((y) => ep07M(ep07PoolUsed[y])), "premium"),
      ep07Row(ctx, ctx.root, 1, "Paid to date", ep07Years.map((y) => `${ep07Paid(y)}`), "paid"),
    ];
    ep07s3State.rows[0].group.style.opacity = "1";
    const total = ctx.el("g", { style: "opacity:0" });
    sceneText(ctx, total, "All years", 1080, 230, { size: 26 });
    sceneText(ctx, total, `Used-up: ${ep07M(ep07Cc.total_used)}`, 1080, 290, { size: 32, tone: "premium" });
    sceneText(ctx, total, `Paid: ${ep07Cc.total_paid}`, 1080, 340, { size: 32, tone: "paid" });
    ep07s3State.total = total;
  },
  beats: [
    {
      caption: `Now the claims pour in beside each year's used-up premium: ${ep07List(ep07Years.map((y) => `${ep07Paid(y)}`))}. That is ${ep07Cc.total_paid} paid on ${ep07M(ep07Cc.total_used)} used up.`,
      more: {
        title: "Two totals that match",
        text: [
          `Total paid to date: ${ep07Years.map((y) => ep07Paid(y)).join(" + ")} = ${ep07Cc.total_paid}. Total used-up premium: ${ep07Years.map((y) => ep07M(ep07PoolUsed[y])).join(" + ")} = ${ep07M(ep07Cc.total_used)}.`,
          "This time the two totals describe the same claims. The paid covers the claims that have emerged so far; the used-up premium is the part of each year's premium that belongs to those same claims. Dividing one by the other compares like with like.",
        ],
      },
      run: async (ctx) => {
        await Promise.all([ep07s3State.chart.pour(ep07PoolLatest, 1400), sceneFadeIn(ctx, ep07s3State.rows[1].group, 800)]);
        await sceneFadeIn(ctx, ep07s3State.total, 600);
      },
    },
  ],
};

const ep07s4State = { chart: null, rows: [], weights: null };
const ep07PremTotal = ep07X.naive.total_premium;
const ep07Share = (y) => resFactor(ep07Premium[y] / ep07PremTotal);
const ep07Avg = ep07X.averages;

/** The weight bars on the right: weight (solid) against share of premium (dashed). */
function ep07s4Weights(ctx) {
  const g = ctx.el("g", { style: "opacity:0" });
  sceneText(ctx, g, "Weight in the ELR", 1060, 210, { size: 26 });
  ep07W.forEach((row, i) => {
    const y = 250 + i * 56;
    sceneText(ctx, g, `${row.year}`, 1060, y + 9, { size: 24 });
    ctx.el("rect", { x: 1140, y: y - 16, width: ep07Share(row.year) * 1000, height: 32, rx: 6, style: "fill:none;stroke:var(--tone-premium);stroke-width:2;stroke-dasharray:7 6" }, g);
    ctx.el("rect", { x: 1140, y: y - 16, width: row.weight * 1000, height: 32, rx: 6, style: "fill:var(--tone-accent);fill-opacity:0.85" }, g);
    sceneText(ctx, g, ep07F(row.weight), 1150 + Math.max(row.weight, ep07Share(row.year)) * 1000, y + 9, { size: 22, tone: "accent" });
  });
  sceneText(ctx, g, "solid: weight; dashed: share of premium", 1060, 490, { cls: "scene-note" });
  return g;
}

/** Episode 7, scene 4: why mature years weigh more. */
export const ep07Scene4 = {
  id: "ep07-s4",
  title: "Why mature years weigh more",
  kind: "film",
  setup(ctx) {
    ep07s4State.chart = ep07BarChart(ctx, { used: ep07PoolUsed, paid: ep07PoolLatest, title: "Used-up premium and paid" });
    ep07s4State.rows = [
      ep07Row(ctx, ctx.root, 0, "Used-up", ep07Years.map((y) => ep07M(ep07PoolUsed[y])), "premium"),
      ep07Row(ctx, ctx.root, 1, "Paid to date", ep07Years.map((y) => `${ep07Paid(y)}`), "paid"),
      ep07Row(ctx, ctx.root, 2, "Ratio", ep07W.map((r) => ep07F(r.ratio))),
      ep07Row(ctx, ctx.root, 3, "Weight", ep07W.map((r) => ep07F(r.weight)), "accent"),
    ];
    ep07s4State.rows[0].group.style.opacity = "1";
    ep07s4State.rows[1].group.style.opacity = "1";
    ep07s4State.weights = ep07s4Weights(ctx);
  },
  beats: [
    {
      caption: `Each year's own ratio, paid ÷ used-up: ${ep07List(ep07W.map((r) => ep07F(r.ratio)))}. It is that year's chain-ladder ultimate ÷ premium.`,
      more: {
        title: "Why the ratio is the chain-ladder loss ratio",
        text: [
          "Paid ÷ used-up premium = paid ÷ (premium ÷ CDF) = (paid × CDF) ÷ premium. And paid × CDF is the year's chain-ladder ultimate.",
          `AY2024: ${ep07Paid(2024)} ÷ ${ep07M(ep07PoolUsed[2024])} = ${ep07F(ep07W[3].ratio)}, and its chain-ladder ultimate ÷ premium is ${ep07M(ep07ClRow(2024).ultimate)} ÷ ${ep07Premium[2024]} = ${ep07F(resFactor(ep07ClRow(2024).ultimate / ep07Premium[2024]))}. The two routes can differ in the fourth decimal, because each rounds at a different step.`,
          "So each year carries its own loss ratio estimate, the one the chain ladder would give it. The young years' ratios are the highest here, and the least reliable: AY2024's rests on one cell times a big CDF.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep07s4State.rows[2].group, 700),
    },
    {
      caption: `The Cape Cod ELR is a weighted average of those ratios. Each year's weight is its share of used-up premium: ${ep07List(ep07W.map((r) => ep07F(r.weight)))}.`,
      more: {
        title: "The weighted average, worked",
        text: [
          `Weight = used-up premium ÷ total used-up premium. AY2021: ${ep07M(ep07PoolUsed[2021])} ÷ ${ep07M(ep07Cc.total_used)} = ${ep07F(ep07W[0].weight)}; AY2024: ${ep07M(ep07PoolUsed[2024])} ÷ ${ep07M(ep07Cc.total_used)} = ${ep07F(ep07W[3].weight)}. The four weights add to ${ep07F(ep07X.weights.weight_total)}, one in the last place from rounding.`,
          `Weighted average: ${ep07W.map((r) => `${ep07F(r.ratio)} × ${ep07F(r.weight)}`).join(" + ")} = ${ep07W.map((r) => ep07F(r.product)).join(" + ")} = ${ep07F(ep07X.weights.weighted_sum)}.`,
          `That is exactly the pooled ratio ${ep07Cc.total_paid} ÷ ${ep07M(ep07Cc.total_used)}. In symbols, with Σ meaning "the sum of": Σ paid ÷ Σ used-up = Σ (used-up ÷ Σ used-up) × (paid ÷ used-up). Each term on the right cancels back to paid ÷ Σ used-up.`,
        ],
      },
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep07s4State.rows[3].group, 600);
        await sceneFadeIn(ctx, ep07s4State.weights, 800);
      },
    },
    {
      caption: `AY2024 has the most premium but the least weight: its ratio rests on one young cell. So the ELR, ${ep07F(ep07Cc.elr)}, sits below the simple average, ${ep07F(ep07Avg.simple)}.`,
      more: {
        title: "Mature years weigh more, automatically",
        text: [
          `AY2024 holds ${ep07F(ep07Share(2024))} of the premium but only ${ep07F(ep07W[3].weight)} of the weight. AY2021 holds ${ep07F(ep07Share(2021))} of the premium and ${ep07F(ep07W[0].weight)} of the weight. Nobody chose these weights: shrinking each premium by its CDF does it.`,
          `Three averages of the same ratios: the simple average counts each year the same, ${ep07F(ep07Avg.simple)}. Weighting by full premium, total chain-ladder ultimate ÷ total premium = ${ep07M(ep07Cl.total_ultimate)} ÷ ${ep07PremTotal} = ${ep07F(ep07Avg.premium_weighted)}. Weighting by used-up premium, the Cape Cod: ${ep07F(ep07Cc.elr)}.`,
          "The young years have the highest ratios and the least reliable ones, so the Cape Cod gives them the least say. That is the same idea as credibility in BF: trust a year's own data in proportion to how developed it is.",
        ],
      },
      run: (ctx) => Promise.all([
        ctx.animate(ep07s4State.chart.bars[2024].solid, [{ opacity: 1 }, { opacity: 0.35 }, { opacity: 1 }], { duration: 1200 }),
        ctx.animate(ep07s4State.chart.bars[2021].solid, [{ opacity: 1 }, { opacity: 0.35 }, { opacity: 1 }], { duration: 1200 }),
      ]),
    },
  ],
};
