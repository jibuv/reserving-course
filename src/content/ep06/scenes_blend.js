/**
 * scenes_blend.js — episode 6, scene 4: the proof, step by step with AY2024's numbers, that
 * Bornhuetter-Ferguson is a credibility blend Z × chain-ladder ultimate + (1 − Z) × ELR
 * ultimate with Z = 1 ÷ CDF, and the credibility of every year.
 */

import { ep06X, ep06Equation, ep06F, ep06M, ep06Pct, ep06E, ep06ClRow, ep06Prem, ep06List } from "./ep06_world.js";
import { sceneFadeIn, sceneText } from "../shared/scene_draw.js";

const ep06s4P = ep06X.proof.find((p) => p.year === 2024);
const ep06s4State = { eqs: [], bars: null };

/** Credibility bars: Z (own data) and 1 − Z (the ELR) per year. */
function ep06s4Bars(ctx) {
  const g = ctx.el("g", { style: "opacity:0" });
  sceneText(ctx, g, "Weight on the year's own data (Z) and on the ELR (1 − Z)", 160, 130, { size: 28 });
  ep06X.proof.forEach((p, i) => {
    const y = 170 + i * 100;
    sceneText(ctx, g, `${p.year}`, 260, y + 42, { anchor: "end", size: 28 });
    ctx.el("rect", { x: 280, y, width: p.z * 900, height: 60, rx: 8, style: "fill:var(--tone-paid)" }, g);
    if (p.unpaid > 0) ctx.el("rect", { x: 280 + p.z * 900, y, width: p.unpaid * 900, height: 60, rx: 8, style: "fill:var(--tone-premium)" }, g);
    sceneText(ctx, g, `Z = ${ep06F(p.z)}`, 1210, y + 28, { size: 24, tone: "paid" });
    sceneText(ctx, g, `1 − Z = ${ep06F(p.unpaid)}`, 1210, y + 56, { size: 24, tone: "premium" });
  });
  return g;
}

/** Episode 6, scene 4: BF is a credibility blend. */
export const ep06Scene4 = {
  id: "ep06-s4",
  title: "Why BF is a blend",
  kind: "film",
  setup(ctx) {
    ep06s4State.eqs = [];
    ep06s4State.bars = ep06s4Bars(ctx);
  },
  beats: [
    {
      caption: "A second reading of BF: a weighted average of the chain-ladder (CL) and ELR ultimates. The weight on the year's own data is its credibility, Z = 1 ÷ CDF.",
      more: {
        title: "Credibility",
        text: [
          "Credibility is how much weight you give a body of evidence against a prior view. It is a number Z between 0 and 1: Z = 1 means trust the data completely, Z = 0 means ignore it and keep the prior.",
          `BF quietly uses Z = 1 ÷ CDF, the percentage developed: the more of a year is already in the data, the more its own data counts. For AY2024, Z = 1 ÷ ${ep06F(ep06ClRow(2024).cdf)} = ${ep06F(ep06s4P.z)}. The claim on screen is proved over the next three pages.`,
        ],
      },
      run: async (ctx) => {
        ep06s4State.eqs.push(await ep06Equation(ctx, [["BF ultimate", "accent"], "=", ["Z", "paid"], "×", ["CL ultimate", "factor"], "+", "(", "1", "−", ["Z", "paid"], ")", "×", ["ELR ultimate", "premium"]], { x: 160, y: 170, size: 38 }));
      },
    },
    {
      caption: `Prove it with AY2024. First part: Z × CL ultimate = (1 ÷ CDF) × (paid × CDF). The CDFs cancel, leaving paid: ${ep06F(ep06s4P.z)} × ${ep06M(ep06s4P.cl_ultimate)} = ${ep06M(ep06s4P.z_cl)}.`,
      more: {
        title: "Step 1: the chain-ladder part is just paid",
        text: [
          "The chain-ladder ultimate is paid × CDF, and Z is 1 ÷ CDF. Multiply them: (1 ÷ CDF) × paid × CDF. Dividing by the CDF and multiplying by it again cancel out, leaving paid.",
          `With AY2024's numbers: ${ep06F(ep06s4P.z)} × ${ep06M(ep06s4P.cl_ultimate)} = ${ep06M(ep06s4P.z_cl)}, which is the ${ep06s4P.paid} paid. The same works for every year: ${ep06X.proof.map((p) => `${ep06F(p.z)} × ${ep06M(p.cl_ultimate)} = ${ep06M(p.z_cl)}`).join("; ")}.`,
        ],
      },
      run: async (ctx) => {
        ep06s4State.eqs.push(await ep06Equation(ctx, [["Z", "paid"], "×", ["CL ultimate", "factor"], "=", "(", "1", "÷", "CDF", ")", "×", "(", ["paid", "paid"], "×", "CDF", ")", "=", ["paid", "paid"]], { x: 160, y: 260, size: 34 }));
        ep06s4State.eqs.push(await ep06Equation(ctx, [[ep06F(ep06s4P.z), "paid"], "×", [ep06M(ep06s4P.cl_ultimate), "factor"], "=", [ep06M(ep06s4P.z_cl), "paid"]], { x: 220, y: 320, size: 34 }));
      },
    },
    {
      caption: `Second part: 1 − Z is the percentage unpaid and the ELR ultimate is ELR × premium. Their product is the BF reserve: ${ep06F(ep06s4P.unpaid)} × ${ep06M(ep06s4P.expected)} = ${ep06M(ep06s4P.bf_reserve)}.`,
      more: {
        title: "Step 2: the ELR part is the BF reserve",
        text: [
          `1 − Z = 1 − 1 ÷ CDF, which is exactly the percentage unpaid from the BF formula: 1 − ${ep06F(ep06s4P.z)} = ${ep06F(ep06s4P.unpaid)}.`,
          `The ELR ultimate is ELR × premium = ${ep06E} × ${ep06Prem["2024"]} = ${ep06M(ep06s4P.expected)}. So (1 − Z) × ELR ultimate = percentage unpaid × ELR × premium, the BF reserve: ${ep06F(ep06s4P.unpaid)} × ${ep06M(ep06s4P.expected)} = ${ep06M(ep06s4P.bf_reserve)}.`,
        ],
      },
      run: async (ctx) => {
        ep06s4State.eqs.push(await ep06Equation(ctx, ["(", "1", "−", ["Z", "paid"], ")", "×", ["ELR ultimate", "premium"], "=", ["% unpaid", "reserve"], "×", ["ELR", "premium"], "×", ["premium", "premium"], "=", ["BF reserve", "reserve"]], { x: 160, y: 410, size: 34 }));
        ep06s4State.eqs.push(await ep06Equation(ctx, [[ep06F(ep06s4P.unpaid), "reserve"], "×", [ep06M(ep06s4P.expected), "premium"], "=", [ep06M(ep06s4P.bf_reserve), "reserve"]], { x: 220, y: 470, size: 34 }));
      },
    },
    {
      caption: `Add the parts: paid + BF reserve = ${ep06M(ep06s4P.z_cl)} + ${ep06M(ep06s4P.bf_reserve)} = ${ep06M(ep06s4P.bf_ultimate)}, the BF ultimate. So BF is exactly the blend, with weight Z on the chain ladder.`,
      more: {
        title: "Step 3: the two parts add up to BF",
        text: [
          `Z × CL ultimate + (1 − Z) × ELR ultimate = paid + BF reserve, from steps 1 and 2. And paid + BF reserve is the BF ultimate by definition: ${ep06M(ep06s4P.z_cl)} + ${ep06M(ep06s4P.bf_reserve)} = ${ep06M(ep06s4P.bf_ultimate)}.`,
          `So BF is a credibility blend: ${ep06F(ep06s4P.z)} of the way from the ELR ultimate, ${ep06M(ep06s4P.expected)}, to the chain-ladder ultimate, ${ep06M(ep06s4P.cl_ultimate)}. Nobody chose the weight ${ep06F(ep06s4P.z)} by hand: it comes from the development pattern.`,
        ],
      },
      run: async (ctx) => {
        ep06s4State.eqs.push(await ep06Equation(ctx, [["paid", "paid"], "+", ["BF reserve", "reserve"], "=", [ep06M(ep06s4P.z_cl), "paid"], "+", [ep06M(ep06s4P.bf_reserve), "reserve"], "=", [ep06M(ep06s4P.bf_ultimate), "accent"], "=", ["BF ultimate", "accent"]], { x: 160, y: 570, size: 34 }));
      },
    },
    {
      caption: `Credibility by year: ${ep06List(ep06X.proof.map((p) => ep06F(p.z)))}. Old years trust their own data; AY2024 gives ${ep06Pct(ep06s4P.unpaid, 1)} of its weight to the ELR.`,
      run: async (ctx) => {
        ep06s4State.eqs.forEach((e) => e.group.remove());
        await sceneFadeIn(ctx, ep06s4State.bars, 800);
      },
    },
  ],
};
