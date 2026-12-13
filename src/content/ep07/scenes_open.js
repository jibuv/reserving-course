/**
 * scenes_open.js — episode 7, scenes 1 and 2: why estimate the loss ratio from the data (the
 * a priori 80% and the first, too-low try), and used-up premium: the bars shrink (showpiece).
 */

import {
  ep07T, ep07Years, ep07Premium, ep07Cc, ep07X, ep07F, ep07M, ep07Pct, ep07List, ep07Paid, ep07ClRow,
  ep07BarChart, ep07Row, ep07Equation,
} from "./ep07_world.js";
import { sceneFadeIn, sceneText } from "../shared/scene_draw.js";

const ep07Prior = ep07T.data.elr;
const ep07PriorPct = `${Math.round(ep07Prior * 100)}%`;
const ep07ElrM = ep07T.elr_method.rows[0];
const ep07Naive = ep07X.naive;
const ep07LatestPaid = Object.fromEntries(ep07Years.map((y) => [y, ep07Paid(y)]));
const ep07s1State = { chart: null, rows: [], panel: null, eqs: [] };

/** Episode 7, scene 1: a loss ratio from the data. */
export const ep07Scene1 = {
  id: "ep07-s1",
  title: "A loss ratio from the data",
  kind: "film",
  setup(ctx) {
    const chart = ep07BarChart(ctx, { paid: Object.fromEntries(ep07Years.map((y) => [y, 0])) });
    chart.group.style.opacity = "0";
    ep07s1State.chart = chart;
    ep07s1State.rows = [
      ep07Row(ctx, ctx.root, 0, "Premium", ep07Years.map((y) => `${ep07Premium[y]}`), "premium"),
      ep07Row(ctx, ctx.root, 1, "Paid to date", ep07Years.map((y) => `${ep07Paid(y)}`), "paid"),
    ];
    ep07s1State.panel = ctx.el("g", {});
    ep07s1State.eqs = [];
  },
  beats: [
    {
      caption: `The Tiny Triangle's premium: ${ep07List(ep07Years.map((y) => `${ep07Premium[y]}`))}, in AED thousands. In The Compass you assumed ${ep07PriorPct} of it would become claims.`,
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep07s1State.chart.group, 800);
        await sceneFadeIn(ctx, ep07s1State.rows[0].group, 500);
      },
    },
    {
      caption: `That ${ep07PriorPct} was a priori, chosen before looking. The ELR method then gave finished AY2021 a reserve of ${ep07M(ep07ElrM.reserve)}, although its paid, ${ep07Paid(2021)}, is final.`,
      more: {
        title: "What the a priori ignored",
        text: [
          `The ELR method says ultimate = ELR × premium. For AY2021: ${ep07F(ep07Prior)} × ${ep07Premium[2021]} = ${ep07M(ep07ElrM.ultimate)}, so a reserve of ${ep07M(ep07ElrM.ultimate)} − ${ep07Paid(2021)} = ${ep07M(ep07ElrM.reserve)}, for a year whose CDF is ${ep07F(ep07ClRow(2021).cdf)}: nothing is left to develop.`,
          `Bornhuetter-Ferguson fixed the reserve for AY2021 (its percentage unpaid is 0), but it still uses the same ${ep07PriorPct} for the young years. Yet the triangle itself has evidence about the loss ratio: AY2021 cost ${ep07Paid(2021)} on ${ep07Premium[2021]} of premium, ${ep07Pct(ep07Paid(2021) / ep07Premium[2021])}. This episode uses that evidence.`,
        ],
      },
      run: async (ctx) => {
        const s = ep07s1State;
        await Promise.all([s.chart.pour(ep07LatestPaid, 1000), sceneFadeIn(ctx, s.rows[1].group, 600)]);
        sceneText(ctx, s.panel, "ELR method, AY2021", 1080, 230, { size: 26 });
        s.eqs.push(await ep07Equation(ctx, [[ep07F(ep07Prior), "premium"], "×", [`${ep07Premium[2021]}`, "premium"], "=", [ep07M(ep07ElrM.ultimate), "ultimate"]], { x: 1080, y: 290, size: 34 }));
        s.eqs.push(await ep07Equation(ctx, ["reserve", "=", [ep07M(ep07ElrM.reserve), "reserve"]], { x: 1080, y: 350, size: 34 }));
      },
    },
    {
      caption: "Cape Cod, also called Stanard-Bühlmann, keeps one ELR for every year, as BF does, but estimates it from the triangle instead of assuming it.",
      more: {
        title: "The method and its names",
        text: [
          "Cape Cod is a nickname; the method is also called Stanard-Bühlmann, after the actuaries who described it, James Stanard and Hans Bühlmann.",
          "It keeps everything you know from Bornhuetter-Ferguson: what has been paid stays, and the percentage unpaid of each year is filled with ELR × premium. Only one thing changes. The ELR is not an a priori from pricing or a plan; it is measured from the paid claims and premium of all the years together, and the same ELR is used for every year.",
          "So the method needs three inputs you already have: the latest paid of each year, its premium and its CDF.",
        ],
      },
      run: async (ctx) => {
        const g = ctx.el("g", { style: "opacity:0" }, ep07s1State.panel);
        sceneText(ctx, g, "Cape Cod: one ELR,", 1080, 450, { size: 28, tone: "accent" });
        sceneText(ctx, g, "measured from the data", 1080, 488, { size: 28, tone: "accent" });
        await sceneFadeIn(ctx, g, 700);
      },
    },
    {
      caption: `A first try: total paid over total premium, ${ep07Naive.total_paid} ÷ ${ep07Naive.total_premium} = ${ep07F(ep07Naive.ratio)}. Far too low: most of AY2024's claims have not been paid yet.`,
      more: {
        title: "Why the first try is biased low",
        text: [
          `Total paid to date: ${ep07Years.map(ep07Paid).join(" + ")} = ${ep07Naive.total_paid}. Total premium: ${ep07Years.map((y) => ep07Premium[y]).join(" + ")} = ${ep07Naive.total_premium}. Ratio ${ep07F(ep07Naive.ratio)}.`,
          `The top and the bottom do not match. The premium is for every claim the years will ever have; the paid is only what has been paid by 31 December 2024. AY2024 is only ${ep07Pct(ep07X.developed["2024"])} developed, so its paid of ${ep07Paid(2024)} is set against all ${ep07Premium[2024]} of its premium. Any ratio built this way falls as the book grows younger. The fix is to shrink the bottom to match the top.`,
        ],
      },
      run: async (ctx) => {
        ep07s1State.panel.replaceChildren();
        ep07s1State.eqs.forEach((e) => e.group.remove());
        sceneText(ctx, ep07s1State.panel, "First try, all years", 1080, 230, { size: 26 });
        await ep07Equation(ctx, [[`${ep07Naive.total_paid}`, "paid"], "÷", [`${ep07Naive.total_premium}`, "premium"], "=", [ep07F(ep07Naive.ratio), "premium"]], { x: 1080, y: 290, size: 36 });
      },
    },
  ],
};

const ep07s2State = { chart: null, rows: [], total: null };
const ep07Used = ep07Cc.used_premium;

/** Episode 7, scene 2: used-up premium. */
export const ep07Scene2 = {
  id: "ep07-s2",
  title: "Used-up premium",
  kind: "film",
  setup(ctx) {
    ep07s2State.chart = ep07BarChart(ctx, { title: "Premium and used-up premium" });
    const rows = [
      ep07Row(ctx, ctx.root, 0, "Premium", ep07Years.map((y) => `${ep07Premium[y]}`), "premium"),
      ep07Row(ctx, ctx.root, 1, "CDF", ep07Years.map((y) => ep07F(ep07ClRow(y).cdf)), "factor"),
      ep07Row(ctx, ctx.root, 2, "% developed", ep07Years.map((y) => ep07Pct(ep07X.developed[y])), "factor"),
      ep07Row(ctx, ctx.root, 3, "Used-up", ep07Years.map((y) => ep07M(ep07Used[y])), "premium"),
    ];
    rows[0].group.style.opacity = "1";
    ep07s2State.rows = rows;
    const total = ctx.el("g", { style: "opacity:0" });
    sceneText(ctx, total, "All years", 1080, 230, { size: 26 });
    sceneText(ctx, total, `Premium: ${ep07X.naive.total_premium}`, 1080, 290, { size: 32, tone: "premium" });
    sceneText(ctx, total, `Used-up: ${ep07M(ep07Cc.total_used)}`, 1080, 340, { size: 32, tone: "premium" });
    ep07s2State.total = total;
  },
  beats: [
    {
      caption: `Match the premium to the claims seen so far. AY2024 is only ${ep07Pct(ep07X.developed["2024"])} developed, so only that share of its premium belongs to claims already paid.`,
      more: {
        title: "Percentage developed, again",
        text: [
          `In The Ladder you met percentage developed = 1 ÷ CDF: the share of a year's ultimate already in its paid. AY2024 sits at 12 months with a CDF of ${ep07F(ep07ClRow(2024).cdf)}: 1 ÷ ${ep07F(ep07ClRow(2024).cdf)} = ${ep07F(ep07X.developed["2024"])}, or ${ep07Pct(ep07X.developed["2024"])}.`,
          `If AY2024's claims will in the end cost some share of its ${ep07Premium[2024]} of premium, then by now only ${ep07Pct(ep07X.developed["2024"])} of those claims have been paid. The rest of its premium has, so far, nothing to show for it in the paid triangle. AY2021, at 48 months, is ${ep07Pct(ep07X.developed["2021"])} developed: all its premium is matched.`,
        ],
      },
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep07s2State.rows[1].group, 500);
        await sceneFadeIn(ctx, ep07s2State.rows[2].group, 500);
      },
    },
    {
      caption: "Used-up premium = premium ÷ CDF, the same as premium × percentage developed. Each bar shrinks to the part whose claims are already in the triangle.",
      more: {
        title: "Used-up premium, year by year",
        text: [
          `AY2021: ${ep07Premium[2021]} ÷ ${ep07F(ep07ClRow(2021).cdf)} = ${ep07M(ep07Used[2021])}. AY2022: ${ep07Premium[2022]} ÷ ${ep07F(ep07ClRow(2022).cdf)} = ${ep07M(ep07Used[2022])}. AY2023: ${ep07Premium[2023]} ÷ ${ep07F(ep07ClRow(2023).cdf)} = ${ep07M(ep07Used[2023])}. AY2024: ${ep07Premium[2024]} ÷ ${ep07F(ep07ClRow(2024).cdf)} = ${ep07M(ep07Used[2024])}.`,
          `Dividing by the CDF is the same as multiplying by 1 ÷ CDF, the percentage developed: ${ep07Premium[2024]} × ${ep07F(ep07X.developed["2024"])} = ${ep07M(ep07Premium[2024] * ep07X.developed["2024"])}. The figures here divide by the CDF, as the method is usually written; both routes agree to the cent on the Tiny Triangle.`,
          "Think of the premium as paying for a year's claims as they emerge. The used-up part is the part already spent on claims you can see.",
        ],
      },
      run: async (ctx) => {
        await ep07s2State.chart.shrink(ep07Used, 1400);
        await sceneFadeIn(ctx, ep07s2State.rows[3].group, 500);
      },
    },
    {
      caption: `Used-up premium is ${ep07M(ep07Cc.total_used)} in all, against ${ep07X.naive.total_premium} of premium. AY2024, the youngest year, gave up the most: ${ep07M(ep07Premium[2024] - ep07Used[2024])}.`,
      run: (ctx) => sceneFadeIn(ctx, ep07s2State.total, 700),
    },
  ],
};
