/**
 * scenes_plan.js — episode 14, scene 3: Ticket 7, the young years and the plan. Loss ratios
 * against a plan of 70%, Bornhuetter-Ferguson with the plan against the Tiny Triangle's ELR,
 * and the chain ladder on AY2024 moved by ten units of noise.
 */

import { ep14T, ep14X, ep14M, ep14F, ep14Pct, ep14Bars, ep14Equation } from "./ep14_world.js";
import { sceneFadeIn, sceneFadeOut, sceneText } from "../shared/scene_draw.js";
import { resMoney } from "../shared/reserving_math.js";

const ep14s3P = ep14X.plan;
const ep14s3Row = ep14T.paid_cl.rows[3];
const ep14s3State = { ratios: null, bf: null, eq: null };

/** Episode 14, scene 3: Ticket 7. */
export const ep14Scene3 = {
  id: "ep14-s3",
  title: "Ticket 7: the plan as ELR",
  kind: "film",
  setup(ctx) {
    const a = ctx.el("g", { style: "opacity:0" });
    sceneText(ctx, a, "Loss ratio = chain-ladder ultimate ÷ premium", 160, 110, { size: 28 });
    const pct = (r) => r.ratio * 100;
    ep14Bars(ctx, a, {
      x0: 500, y: 150, scale: 8, step: 70,
      rows: ep14s3P.loss_ratios.map((r) => ({ label: `AY${r.year}`, value: pct(r), tone: "ultimate", text: " " })),
    }).forEach((b) => { b.style.opacity = "1"; });
    ep14s3P.loss_ratios.forEach((r, i) => sceneText(ctx, a, ep14Pct(r.ratio), 1340, 185 + i * 70, { size: 26, tone: "ultimate" }));
    const planX = 500 + ep14s3P.plan_elr * 100 * 8;
    ctx.el("line", { x1: planX, y1: 140, x2: planX, y2: 440, style: "stroke:var(--tone-accent);stroke-width:3;stroke-dasharray:10 8" }, a);
    sceneText(ctx, a, `plan ${ep14Pct(ep14s3P.plan_elr, 0)}`, planX, 468, { anchor: "middle", size: 26, tone: "accent" });
    ep14s3State.ratios = a;
    const b = ctx.el("g", { style: "opacity:0" });
    sceneText(ctx, b, "Bornhuetter-Ferguson reserve, AED thousands", 160, 110, { size: 28 });
    ep14Bars(ctx, b, {
      x0: 600, y: 160, scale: 5, step: 80,
      rows: [
        { label: `ELR ${ep14Pct(ep14s3P.plan_elr, 0)}, the plan`, value: ep14s3P.bf_plan, tone: "accent" },
        { label: `ELR ${ep14Pct(ep14T.data.elr, 0)}, Tiny Triangle`, value: ep14s3P.bf, tone: "premium" },
      ],
    }).forEach((x) => { x.style.opacity = "1"; });
    ep14s3State.bf = b;
  },
  beats: [
    {
      caption: `Ticket 7. The plan says ${ep14Pct(ep14s3P.plan_elr, 0)}. The chain ladder's loss ratios are ${ep14s3P.loss_ratios.map((r) => ep14Pct(r.ratio)).join(", ")}: above the plan in three years out of four.`,
      more: {
        title: "Where an ELR comes from",
        text: [
          `A loss ratio is ultimate ÷ premium. AY2021: ${ep14M(ep14T.paid_cl.rows[0].ultimate)} ÷ ${ep14T.data.premium["2021"]} = ${ep14Pct(ep14s3P.loss_ratios[0].ratio)}. AY2024: ${ep14M(ep14s3Row.ultimate)} ÷ ${ep14T.data.premium["2024"]} = ${ep14Pct(ep14s3P.loss_ratios[3].ratio)}.`,
          "A business plan sets its loss ratio before the year starts, to price and budget. It is an a priori ELR, but it is the plan's hope, and no payment has tested it. When the plan is the only evidence behind the ELR, the reserve repeats the plan.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep14s3State.ratios, 900),
    },
    {
      caption: `Bornhuetter-Ferguson with the plan's ${ep14Pct(ep14s3P.plan_elr, 0)} reserves ${ep14M(ep14s3P.bf_plan)}; with ${ep14Pct(ep14T.data.elr, 0)}, ${ep14M(ep14s3P.bf)}. An ELR that is just the plan hands its optimism to the reserve: ${ep14M(ep14s3P.fall)} lower.`,
      more: {
        title: "An ELR that drives the answer",
        text: [
          `BF reserves the unpaid share of ELR × premium. AY2024: ${ep14F(ep14s3Row.developed)} developed, so ${ep14F(1 - ep14s3Row.developed)} unpaid; the ELR times ${ep14T.data.premium["2024"]} is the prior it multiplies. Changing the ELR from ${ep14Pct(ep14T.data.elr, 0)} to ${ep14Pct(ep14s3P.plan_elr, 0)} lowers the total from ${ep14M(ep14s3P.bf)} to ${ep14M(ep14s3P.bf_plan)}.`,
          `Ask where the ELR comes from, and what the data says. Cape Cod estimates one from the data itself: ${ep14Pct(ep14s3P.cape_cod_elr, 2)}. It is no more right than the plan, but it has seen the claims.`,
        ],
      },
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep14s3State.ratios, 400);
        await sceneFadeIn(ctx, ep14s3State.bf, 900);
      },
    },
    {
      caption: `The opposite trap: the chain ladder on one young cell. AY2024's ${ep14s3P.noise.latest} × ${ep14F(ep14s3P.noise.cdf)}; ten more paid by chance moves the ultimate ${ep14M(ep14s3P.noise.change)}. Test it, and give a range.`,
      more: {
        title: "A small cell times a big factor",
        text: [
          `AY2024's paid claims at 12 months are ${ep14s3P.noise.latest}; the CDF is ${ep14F(ep14s3P.noise.cdf)}. Ultimate ${ep14M(ep14s3Row.ultimate)}. Had ${ep14s3P.noise.noisy} been paid instead, the ultimate would be ${ep14s3P.noise.noisy} × ${ep14F(ep14s3P.noise.cdf)} = ${ep14M(resMoney(ep14s3P.noise.noisy * ep14s3P.noise.cdf))}, up ${ep14M(ep14s3P.noise.change)}.`,
          "Both failures are the same failure: a young year has little data, so a method that trusts the data magnifies noise, and a method that trusts the prior magnifies the prior. Test each against the other, and show the spread.",
        ],
      },
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep14s3State.bf, 400);
        sceneText(ctx, ctx.root, "AY2024 as paid", 260, 160, { size: 26 });
        await ep14Equation(ctx, [[`${ep14s3P.noise.latest}`, "paid"], "×", [ep14F(ep14s3P.noise.cdf), "factor"], "=", [ep14M(ep14s3Row.ultimate), "ultimate"]], { x: 260, y: 240 });
        sceneText(ctx, ctx.root, "AY2024 if ten more had been paid by chance", 260, 330, { size: 26 });
        await ep14Equation(ctx, [[`${ep14s3P.noise.noisy}`, "paid"], "×", [ep14F(ep14s3P.noise.cdf), "factor"], "=", [ep14M(resMoney(ep14s3P.noise.noisy * ep14s3P.noise.cdf)), "ultimate"]], { x: 260, y: 410 });
        sceneText(ctx, ctx.root, `The ultimate moves ${ep14M(ep14s3P.noise.change)} for ten units of noise.`, 260, 530, { size: 28, tone: "accent" });
      },
    },
  ],
};
