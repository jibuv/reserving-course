/**
 * scenes_open.js — episode 6, scenes 1 and 2: why the chain ladder is shaky for a young year
 * (a small, noisy amount times a big CDF), and the expected loss ratio (ELR) method.
 */

import {
  ep06T, ep06X, ep06Triangle, ep06Equation, ep06F, ep06M, ep06Pct, ep06ClRow, ep06Prem, ep06Elr, ep06E,
  ep06Em, ep06Cl, ep06Years, ep06List,
} from "./ep06_world.js";
import { sceneFadeIn, sceneText } from "../shared/scene_draw.js";

const ep06s1Ay24 = ep06ClRow(2024);
const ep06s1Noise = ep06X.noise;
const ep06s1State = { tri: null, prem: null };

/** Episode 6, scene 1: the trouble with young years. */
export const ep06Scene1 = {
  id: "ep06-s1",
  title: "The trouble with young years",
  kind: "film",
  setup(ctx) {
    const drawn = ep06Triangle(ctx);
    ep06s1State.tri = drawn.tri;
    ep06s1State.prem = drawn.prem;
  },
  beats: [
    {
      caption: `At The Ladder, AY2024's ultimate came out at ${ep06M(ep06s1Ay24.ultimate)}: one cell, ${ep06s1Ay24.latest}, times the biggest CDF, ${ep06F(ep06s1Ay24.cdf)}. Everything rests on that cell.`,
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep06s1State.tri.light("cell", [2024, 0], "factor", 0.35)[0], 600);
        await ep06Equation(ctx, ["AY2024:", [`${ep06s1Ay24.latest}`, "paid"], "×", [ep06F(ep06s1Ay24.cdf), "factor"], "=", [ep06M(ep06s1Ay24.ultimate), "ultimate"]], { x: 300, y: 580 });
      },
    },
    {
      caption: `Suppose that cell had been ${ep06s1Noise.noisy}, ten more by chance. The ultimate jumps to ${ep06M(ep06s1Noise.noisy_ultimate)}, up ${ep06M(ep06s1Noise.change)}: the noise is multiplied by ${ep06F(ep06s1Noise.cdf)} too.`,
      more: {
        title: "A small, noisy amount times a big factor",
        text: [
          `AY2024 has been watched for 12 months only. Its one paid figure, ${ep06s1Noise.latest}, depends on which claims happened to be settled quickly: a couple of fast payments more or less and it could easily have been ${ep06s1Noise.noisy}.`,
          `The chain ladder multiplies whatever is there by the CDF: ${ep06s1Noise.noisy} × ${ep06F(ep06s1Noise.cdf)} = ${ep06M(ep06s1Noise.noisy_ultimate)} instead of ${ep06M(ep06s1Noise.ultimate)}. Ten more paid becomes ${ep06M(ep06s1Noise.change)} more ultimate, because ${ep06M(ep06s1Noise.noisy_ultimate)} − ${ep06M(ep06s1Noise.ultimate)} = ${ep06M(ep06s1Noise.change)}.`,
          `For AY2021, at 48 months, the CDF is ${ep06F(ep06ClRow(2021).cdf)}: the same chance of ten would move its ultimate by ten and no more. The younger the year, the bigger the CDF, and the more the chain ladder magnifies chance.`,
        ],
      },
      run: (ctx) => ep06Equation(ctx, ["If", [`${ep06s1Noise.noisy}`, "paid"], "×", [ep06F(ep06s1Noise.cdf), "factor"], "=", [ep06M(ep06s1Noise.noisy_ultimate), "ultimate"], "→ up", [ep06M(ep06s1Noise.change), "reserve"]], { x: 300, y: 655 }),
    },
    {
      caption: `You have one more clue: premium. Before any claim, the insurer priced each year's cover. AY2024 earned ${ep06Prem["2024"]} of premium; older years earned ${ep06List(ep06Years.slice(0, 3).map((y) => `${ep06Prem[y]}`))}.`,
      more: {
        title: "Earned premium as a yardstick",
        text: [
          "Earned premium is the part of the premium that pays for cover in that accident year. It is known in full from the start: it does not develop like claims do.",
          `Premium tells you how big the year's business was, and so roughly how big its claims should be. A year with ${ep06Prem["2024"]} of premium should cost more than one with ${ep06Prem["2021"]}, whatever its first 12 months happened to show. The methods in this episode use that yardstick.`,
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep06s1State.prem, 800),
    },
  ],
};

const ep06s2State = { exp: [], paidBars: [], resBars: [], labels: null, resLabels: null };
const ep06s2Scale = 2.0;
const ep06s2X = 300;
const ep06s2Y = (i) => 150 + i * 92;

/** Draw premium bars, an ELR share inside each, and hidden paid/reserve pieces. */
function ep06s2Bars(ctx) {
  sceneText(ctx, ctx.root, "Premium and the ELR ultimate, AED thousands", 120, 110, { size: 28 });
  const labels = ctx.el("g", { style: "opacity:0" });
  const resLabels = ctx.el("g", { style: "opacity:0" });
  ep06Years.forEach((year, i) => {
    const y = ep06s2Y(i);
    const row = ep06Em.rows[i];
    const paid = ep06T.data.paid[year].at(-1);
    sceneText(ctx, ctx.root, `${year}`, ep06s2X - 20, y + 40, { anchor: "end", size: 28 });
    ctx.el("rect", { x: ep06s2X, y, width: ep06Prem[year] * ep06s2Scale, height: 60, rx: 8, style: "fill:var(--tone-premium);fill-opacity:0.18;stroke:var(--tone-premium);stroke-width:2" });
    sceneText(ctx, ctx.root, `premium ${ep06Prem[year]}`, 970, y + 24, { tone: "premium", size: 22 });
    ep06s2State.exp.push(ctx.el("rect", { x: ep06s2X, y: y + 6, width: row.ultimate * ep06s2Scale, height: 48, rx: 6, style: "fill:var(--tone-ultimate);fill-opacity:0.55;opacity:0" }));
    const paidBar = ctx.el("g", { style: "opacity:0" });
    ctx.el("rect", { x: ep06s2X, y: y + 14, width: paid * ep06s2Scale, height: 32, rx: 5, style: "fill:var(--tone-paid)" }, paidBar);
    sceneText(ctx, paidBar, `paid ${paid}`, ep06s2X + 12, y + 37, { size: 20 }).style.fill = "#13294B";
    ep06s2State.paidBars.push(paidBar);
    sceneText(ctx, labels, `ELR ultimate ${ep06M(row.ultimate)}`, 970, y + 52, { tone: "ultimate", size: 22 });
    sceneText(ctx, resLabels, `reserve ${ep06M(row.reserve)}`, 1250, y + 40, { tone: "reserve", size: 26 });
  });
  ep06s2State.labels = labels;
  ep06s2State.resLabels = resLabels;
}

/** Episode 6, scene 2: the ELR method. */
export const ep06Scene2 = {
  id: "ep06-s2",
  title: "The expected loss ratio method",
  kind: "film",
  setup(ctx) {
    ep06s2State.exp = [];
    ep06s2State.paidBars = [];
    ep06s2Bars(ctx);
  },
  beats: [
    {
      caption: `The expected loss ratio, ELR, is the share of premium you expect claims to cost. The Tiny Triangle's ELR is ${ep06Pct(ep06Elr)}: of every 100 of premium, ${ep06Elr * 100} for claims.`,
      run: (ctx) => ep06Equation(ctx, ["ELR", "=", ["expected claims", "ultimate"], "÷", ["premium", "premium"], "=", [ep06E, "premium"]], { x: 300, y: 600 }),
    },
    {
      caption: `The ELR method sets ultimate = ELR × premium. AY2024: ${ep06E} × ${ep06Prem["2024"]} = ${ep06M(ep06Em.rows[3].ultimate)}. The others: ${ep06List(ep06Em.rows.slice(0, 3).map((r) => ep06M(r.ultimate)))}.`,
      run: async (ctx) => {
        await Promise.all([...ep06s2State.exp.map((n) => sceneFadeIn(ctx, n, 900)), sceneFadeIn(ctx, ep06s2State.labels, 900)]);
      },
    },
    {
      caption: "The ELR is chosen a priori: before looking at the year's own claims. It comes from pricing, the business plan, older years' loss ratios or market benchmarks.",
      more: {
        title: "Where an ELR comes from",
        text: [
          "A priori is Latin for 'from what comes before': the ELR is fixed before the year's claims are studied, so it is an independent second opinion.",
          "Pricing: the premium was set to cover expected claims plus expenses and profit; the claims share the pricing team assumed is a natural ELR. Business plan: the plan for the year states a target loss ratio. Older years: the ultimate loss ratios of mature accident years (ultimate ÷ premium), adjusted for price changes since. Benchmarks: published market loss ratios for the same line of business.",
          `Each source has weaknesses: pricing can be optimistic, plans can be targets rather than forecasts, older years may not resemble new ones. Write down which source you used and why: here, ${ep06Pct(ep06Elr)}.`,
        ],
      },
      run: (ctx) => ctx.wait(500),
    },
    {
      caption: `Reserve = ELR ultimate − paid: ${ep06List(ep06Em.rows.map((r) => ep06M(r.reserve)))}, a total of ${ep06M(ep06Em.total_reserve)}, against ${ep06M(ep06Cl.total_reserve)} from the chain ladder.`,
      more: {
        title: "The ELR-method reserve, year by year",
        text: [
          ...ep06Em.rows.map((r) => `AY${r.year}: ${ep06E} × ${ep06Prem[r.year]} = ${ep06M(r.ultimate)}; minus paid ${ep06T.data.paid[r.year].at(-1)} = ${ep06M(r.reserve)}.`),
          `Total: ${ep06Em.rows.map((r) => ep06M(r.reserve)).join(" + ")} = ${ep06M(ep06Em.total_reserve)}. Look at AY2021's line before you go on.`,
        ],
      },
      run: async (ctx) => {
        await Promise.all([...ep06s2State.paidBars.map((n) => sceneFadeIn(ctx, n, 800)), sceneFadeIn(ctx, ep06s2State.resLabels, 800)]);
      },
    },
  ],
};
