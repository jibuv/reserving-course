/**
 * scenes_error.js — episode 10, scenes 7 and 8: the two sources of error (process and
 * parameter) and the mean squared error, then Mack's formula for one year built term by term
 * and filled in for AY2022.
 */

import { ep10T, ep10Cl, ep10F, ep10A, ep10Equation, ep10Mse, ep10Tones, ep10FogDefs, ep10Fog } from "./ep10_world.js";
import { sceneFadeIn, sceneText } from "../shared/scene_draw.js";
import { formulaDraw } from "../../interfaces/formula/formula_draw.js";
import { formulaSteps } from "../shared/formula_steps.js";
import { fBigOp, fFrac, fNum, fOp, fParen, fRow, fSub, fSup, fText, fVar } from "../../domain/formula/formula_nodes.js";

const ep10s7Ult = ep10Mse(2024).ultimate;
const ep10s7Ratios = ep10T.simple_average["12_24"].ratios;
const ep10s7F = ep10Cl.factors[0].f;
const ep10s7State = { left: null, right: null };
const ep10s7Spots = [-0.8, -0.45, -0.2, 0.05, 0.3, 0.55, 0.9, -0.6, 0.7];

/** Left: AY2024's possible futures around its expected ultimate. Right: the 12→24 link ratios around the factor. */
function ep10s7Panels(ctx) {
  const left = ctx.el("g", { style: "opacity:0" });
  sceneText(ctx, left, "Process error: the future is random", 120, 170, { size: 30, tone: ep10Tones.process });
  sceneText(ctx, left, "AY2024: possible outcomes around its expected ultimate", 120, 214, { size: 22, cls: "scene-note" });
  ep10Fog(ctx, left, { x: 190, y: 300, width: 440, height: 130, opacity: 0.4, tone: ep10Tones.process });
  ctx.el("line", { x1: 150, y1: 440, x2: 690, y2: 440, style: "stroke:rgba(255,255,255,0.5);stroke-width:2" }, left);
  ep10s7Spots.forEach((s, i) => ctx.el("line", { x1: 420 + s * 220, y1: 320 + (i % 3) * 30, x2: 420 + s * 220, y2: 410 + (i % 3) * 10, style: "stroke:var(--tone-ultimate);stroke-width:3;stroke-opacity:0.6" }, left));
  ctx.el("line", { x1: 420, y1: 290, x2: 420, y2: 450, style: "stroke:var(--tone-ultimate);stroke-width:5" }, left);
  sceneText(ctx, left, `expected ${ep10A(ep10s7Ult)}`, 420, 484, { anchor: "middle", size: 26, tone: "ultimate" });
  const right = ctx.el("g", { style: "opacity:0" });
  sceneText(ctx, right, "Parameter error: the factors are estimated", 860, 170, { size: 30, tone: ep10Tones.parameter });
  sceneText(ctx, right, "the 12 → 24 factor rests on three link ratios", 860, 214, { size: 22, cls: "scene-note" });
  const px = (r) => 1150 + (r - ep10s7F) * 4000;
  ep10Fog(ctx, right, { x: 1010, y: 320, width: 280, height: 110, opacity: 0.35, tone: ep10Tones.parameter });
  ctx.el("line", { x1: 880, y1: 440, x2: 1420, y2: 440, style: "stroke:rgba(255,255,255,0.5);stroke-width:2" }, right);
  ep10s7Ratios.forEach((r, i) => {
    ctx.el("circle", { cx: px(r), cy: 380, r: 12, style: "fill:var(--tone-factor);fill-opacity:0.7" }, right);
    sceneText(ctx, right, ep10F(r), px(r), i === 1 ? 350 : 484, { anchor: "middle", size: 22 });
  });
  ctx.el("line", { x1: px(ep10s7F), y1: 290, x2: px(ep10s7F), y2: 450, style: "stroke:var(--tone-factor);stroke-width:5" }, right);
  sceneText(ctx, right, `factor ${ep10F(ep10s7F)}`, px(ep10s7F), 280, { anchor: "middle", size: 26, tone: "factor" });
  return { left, right };
}

/** Episode 10, scene 7: two kinds of error. */
export const ep10Scene7 = {
  id: "ep10-s7",
  title: "Two kinds of error",
  kind: "film",
  setup(ctx) {
    ep10FogDefs(ctx);
    Object.assign(ep10s7State, ep10s7Panels(ctx));
  },
  beats: [
    {
      caption: "Suppose you knew the true factors. AY2024's future payments would still wobble around their expectation, because claims are random. That is process error: the future itself is uncertain.",
      run: (ctx) => sceneFadeIn(ctx, ep10s7State.left, 800),
    },
    {
      caption: `But you do not know them: ${ep10F(ep10s7F)} came from three years and could be a little off. That is parameter error. The mean squared error adds the two parts.`,
      more: {
        title: "Parameter error and the mean squared error",
        text: [
          "Process error is the future's own randomness: even a perfect model cannot say which cars will crash or when a garage will send its bill. Assumption two describes it: variance σ² times the current value at each step, added up over the year's remaining steps.",
          `The factor ${ep10F(ep10s7F)} is an average of three link ratios, ${ep10s7Ratios.map(ep10F).join(", ")}. Three different years would have given a different factor. That uncertainty in the estimate is parameter error, and it shrinks as more years of history are used.`,
          "The mean squared error is the average of (estimate − outcome)²: the variance of the miss between the reserve and what is finally paid. Because the future's randomness and the error in the factors are unrelated, their squared parts simply add: mean squared error = process part + parameter part.",
          "The standard error of the reserve is the square root of the mean squared error. Add the squared parts, then take the root; never add standard errors.",
        ],
      },
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep10s7State.right, 800);
        await ep10Equation(ctx, ["mean squared error", "=", ["process part", ep10Tones.process], "+", ["parameter part", ep10Tones.parameter]], { x: 120, y: 580, size: 40 });
        sceneText(ctx, ctx.root, "standard error = √(mean squared error)", 120, 640, { size: 28 });
      },
    },
  ],
};

/** Mack's formula for one year, with ids for each part. */
function ep10s8Formula() {
  const hatC = (sub) => fSub(fVar("Ĉ"), fText(sub));
  const sq = (base) => fSup(base, fNum("2"));
  const weight = fFrac(sq(fSub(fVar("σ̂"), fVar("k"))), sq(fSub(fVar("f̂"), fVar("k"))), { id: "w" });
  const process = fFrac(fNum("1"), hatC("i,k"), { id: "proc", tone: ep10Tones.process });
  const parameter = fFrac(fNum("1"), fBigOp("Σ", fVar("j"), null, fSub(fVar("C"), fText("j,k"))), { id: "par", tone: ep10Tones.parameter });
  return fRow([
    fText("mse(Rᵢ)", { id: "lhs" }), fOp("=", { id: "eq" }), fSup(hatC("i,n"), fNum("2"), { id: "ult", tone: "ultimate" }),
    fBigOp("Σ", fVar("k"), null, fRow([weight, fParen(fRow([process, fOp("+", { id: "plus" }), parameter]), "(", { id: "br" })]), { id: "sum" }),
  ]);
}

const ep10s8Row = ep10Mse(2022);
const ep10s8Step = ep10s8Row.steps[0];
const ep10s8State = { labels: null };

/** Episode 10, scene 8: the formula, term by term. */
export const ep10Scene8 = {
  id: "ep10-s8",
  title: "Mack's formula, term by term",
  kind: "film",
  setup(ctx) {
    const labels = ctx.el("g", { style: "opacity:0" });
    [["Ĉᵢ,ₙ²: the year's ultimate, squared", "ultimate"], ["σ̂ₖ² ÷ f̂ₖ²: the step's weight", null], ["1 ÷ Ĉᵢ,ₖ: process", ep10Tones.process], ["1 ÷ Σⱼ Cⱼ,ₖ: parameter", ep10Tones.parameter]]
      .forEach(([text, tone], i) => sceneText(ctx, labels, text, 120 + (i % 2) * 700, 400 + Math.floor(i / 2) * 44, { size: 26, tone }));
    ep10s8State.labels = labels;
  },
  beats: [
    {
      caption: "Mack's formula for one accident year, built term by term. Hats mark estimates. The sum Σ runs over the year's own future steps only, from its latest age onwards.",
      more: {
        title: "Every symbol, in words",
        text: [
          "mse(Rᵢ) is the mean squared error of the reserve for accident year i. Ĉᵢ,ₙ is that year's projected ultimate (n is the last age), and it is squared.",
          "Σₖ adds one term for each future step k of the year: from its latest age to the last. A year at 36 months has one future step; a year at 12 months has three. A finished year has none, so its error is 0.",
          "σ̂ₖ² ÷ f̂ₖ² is the step's weight: its σ² divided by its factor squared. Inside the bracket, 1 ÷ Ĉᵢ,ₖ uses the year's own value at age k (actual, or projected if age k is still in the future): that is process error. 1 ÷ Σⱼ Cⱼ,ₖ uses the column of values at age k, summed over the years j that have age k + 1 observed, the same years that estimated the factor: that is parameter error.",
          "Big years and long columns make both fractions small. That is the formula's whole message: more data, less error.",
        ],
      },
      run: async (ctx) => {
        const drawing = formulaDraw(ctx, ep10s8Formula(), { x: 800, y: 270, size: 56, align: "centre" });
        await formulaSteps(ctx, drawing, ["lhs", "eq", "ult", "sum", "w", "br", "proc", "plus", "par"], 150);
        await sceneFadeIn(ctx, ep10s8State.labels, 600);
      },
    },
    {
      caption: `AY2022 sits at ${ep10s8Step.from} months, so its sum has one step, ${ep10s8Step.from} to ${ep10s8Step.to}. Its weight is σ² ÷ f² = ${ep10F(ep10s8Step.sigma2)} ÷ ${ep10F(ep10s8Step.f_sq)} = ${ep10F(ep10s8Step.w)}, rounded.`,
      run: (ctx) => ep10Equation(ctx, ["AY2022 weight", "=", ep10F(ep10s8Step.sigma2), "÷", `${ep10F(ep10s8Step.f)}²`, "=", ep10F(ep10s8Step.sigma2), "÷", ep10F(ep10s8Step.f_sq), "=", [ep10F(ep10s8Step.w), "accent"]], { x: 120, y: 550, size: 36 }),
    },
    {
      caption: `In the bracket: process 1 ÷ ${ep10s8Step.c}, AY2022's own value at ${ep10s8Step.from} months; parameter 1 ÷ ${ep10s8Step.col}, the ${ep10s8Step.from}-month column summed over the years seen at ${ep10s8Step.to}, here only AY2021.`,
      more: {
        title: "Which years go into the column sum",
        text: [
          `The parameter term needs the evidence behind the factor from ${ep10s8Step.from} to ${ep10s8Step.to} months. That factor was ${ep10F(ep10s8Step.f)} = ${ep10T.paid_cl.factors[2].num} ÷ ${ep10T.paid_cl.factors[2].den}: only AY2021 has been seen at ${ep10s8Step.to} months, so the column sum is its ${ep10s8Step.from}-month value, ${ep10s8Step.col}.`,
          `AY2022 itself is not in that sum: it has no ${ep10s8Step.to}-month value yet. Its own ${ep10s8Step.c} goes into the process term instead.`,
          "For the step from 12 to 24 months the column sum would be the three years seen at 24 months; for 24 to 36, the two seen at 36. A column sum never includes the year whose next value is still missing.",
        ],
      },
      run: (ctx) => ep10Equation(ctx, ["bracket", "=", [`1 ÷ ${ep10s8Step.c}`, ep10Tones.process], "+", [`1 ÷ ${ep10s8Step.col}`, ep10Tones.parameter]], { x: 120, y: 630, size: 36 }),
    },
  ],
};
