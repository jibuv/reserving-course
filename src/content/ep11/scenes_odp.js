/**
 * scenes_odp.js — episode 11, scene 2: the over-dispersed Poisson (ODP) model on the Tiny
 * Triangle's incrementals, written as a GLM with a log link; fitted by dividing back from the
 * latest diagonal with the chain-ladder factors; its future cells add up to the chain-ladder
 * reserve exactly.
 */

import { ep11T, ep11Odp, ep11Years, ep11Ages, ep11Equation, ep11F, ep11M } from "./ep11_world.js";
import { triangleDraw } from "../shared/triangle_draw.js";

const ep11s2Glm = ep11Odp.glm;
const ep11s2F = ep11Odp.factors;
const ep11s2Fc = ep11Odp.fitted_cumulative["2021"];
const ep11s2Future = ep11Years.flatMap((y) => ep11Odp.future[y].map((v, k) => ({ year: y, j: ep11Odp.incremental[y].length + k, v })));
const ep11s2State = { tri: null, eq: null };

/** Clear the equation area and draw a new equation in it. */
function ep11s2Eq(ctx, pieces, y = 600) {
  ep11s2State.eq.replaceChildren();
  return ep11Equation(ctx, pieces, { x: 160, y, parent: ep11s2State.eq });
}

/** Episode 11, scene 2: the ODP model as a GLM. */
export const ep11Scene2 = {
  id: "ep11-s2",
  title: "The over-dispersed Poisson model",
  kind: "film",
  setup(ctx) {
    ep11s2State.tri = triangleDraw(ctx, ctx.root, {
      x: 360, y: 180, years: ep11Years, ages: ep11Ages, values: ep11Odp.incremental, tone: "paid",
      title: "Paid claims, incremental", unit: "AED thousands", cellW: 160, cellH: 70,
    });
    ep11s2State.eq = ctx.el("g", {});
  },
  beats: [
    {
      caption: "Back to the Tiny Triangle, incremental: what was paid in each period. The over-dispersed Poisson model, ODP, treats each cell as random around an expected value.",
      more: {
        title: "Poisson, and over-dispersed Poisson",
        text: [
          "A Poisson distribution describes counts of random events, such as the number of claims in a month. Its variance equals its mean: a cell expected to hold 100 varies with variance 100, a standard deviation of 10.",
          "Claim amounts vary more than counts, because each claim has its own size. The over-dispersed Poisson (ODP) model keeps the Poisson's shape of thinking but lets the variance be φ times the mean: variance = φ × expected value. φ (the Greek letter phi) is the dispersion parameter. φ above 1 means more spread than a Poisson.",
          "The model only needs each incremental cell's expected value and φ. Both are estimated from the triangle itself.",
        ],
      },
      run: (ctx) => ep11s2Eq(ctx, ["variance of a cell", "=", ["φ", "accent"], "×", ["expected value", "ultimate"]]),
    },
    {
      caption: "The expected values follow a generalised linear model, GLM: expected incremental = exp(row effect + column effect). The row is the accident year; the column, the development period.",
      more: {
        title: "A GLM in words",
        text: [
          "A linear model adds up effects: here one effect for the row (how big the accident year is) and one for the column (how much of a year's claims is paid in that development period).",
          "A generalised linear model, GLM, passes that sum through a link before it becomes the expected value. The ODP model uses exp: expected incremental = exp(row effect + column effect). Because exp of anything is positive, the expected value can never come out negative.",
          "Four rows and four columns give eight effects, but one of them is spare: making every row effect bigger by some amount and every column effect smaller by the same amount changes nothing. So the model has 4 + 4 − 1 = 7 parameters.",
        ],
      },
      run: (ctx) => ep11s2Eq(ctx, ["expected incremental", "=", "exp", "(", ["row effect", "ultimate"], "+", ["column effect", "factor"], ")"]),
    },
    {
      caption: `Log link: effects add inside exp, so they multiply outside. AY2021 at 12 months: exp(${ep11F(ep11s2Glm.ln_row)} − ${ep11F(-ep11s2Glm.ln_col)}) = ${ep11M(ep11s2Glm.exp_log_sum)} = ${ep11s2Glm.row_effect} × ${ep11F(ep11s2Glm.shares[0])}.`,
      more: {
        title: "Why a log link means effects multiply",
        text: [
          `exp and the natural logarithm undo each other, and exp(a + b) = exp(a) × exp(b). So exp(row effect + column effect) = exp(row effect) × exp(column effect): a size for the year times a share for the period.`,
          `For AY2021 the size is its chain-ladder ultimate, ${ep11M(ep11s2Glm.row_effect)}, whose logarithm is ${ep11F(ep11s2Glm.ln_row)}. The share paid in the first 12 months is 1 ÷ CDF = 1 ÷ ${ep11F(ep11T.paid_cl.cdf["12"])} = ${ep11F(ep11s2Glm.shares[0])}, whose logarithm is ${ep11F(ep11s2Glm.ln_col)}.`,
          `Sum: ${ep11F(ep11s2Glm.ln_row)} + (${ep11F(ep11s2Glm.ln_col)}) = ${ep11F(ep11s2Glm.log_sum)}, and exp(${ep11F(ep11s2Glm.log_sum)}) = ${ep11M(ep11s2Glm.exp_log_sum)}. Directly: ${ep11s2Glm.row_effect} × ${ep11F(ep11s2Glm.shares[0])} = ${ep11M(ep11s2Glm.fitted[0])}.`,
          `The period shares are ${ep11s2Glm.shares.map(ep11F).join(", ")} (differences of 1 ÷ CDF), so AY2021's expected cells are ${ep11s2Glm.fitted.map(ep11M).join(", ")}.`,
        ],
      },
      run: (ctx) => ep11s2Eq(ctx, ["exp", "(", [ep11F(ep11s2Glm.ln_row), "ultimate"], "−", [ep11F(-ep11s2Glm.ln_col), "factor"], ")", "=", [ep11M(ep11s2Glm.exp_log_sum), "accent"], "=", [`${ep11s2Glm.row_effect}`, "ultimate"], "×", [ep11F(ep11s2Glm.shares[0]), "factor"]]),
    },
    {
      caption: `To fit it, divide each year's latest cell back by the chain-ladder factors: 168 ÷ ${ep11F(ep11s2F[2])} = ${ep11M(ep11s2Fc[2])}, ÷ ${ep11F(ep11s2F[1])} = ${ep11M(ep11s2Fc[1])}, ÷ ${ep11F(ep11s2F[0])} = ${ep11M(ep11s2Fc[0])}. The differences are the fitted cells.`,
      more: {
        title: "Fitted values by dividing back",
        text: [
          `AY2021 cumulative, fitted: ${ep11T.data.paid["2021"][3]} at 48 months; ${ep11T.data.paid["2021"][3]} ÷ ${ep11F(ep11s2F[2])} = ${ep11M(ep11s2Fc[2])} at 36; ${ep11M(ep11s2Fc[2])} ÷ ${ep11F(ep11s2F[1])} = ${ep11M(ep11s2Fc[1])} at 24; ${ep11M(ep11s2Fc[1])} ÷ ${ep11F(ep11s2F[0])} = ${ep11M(ep11s2Fc[0])} at 12. Differences: ${ep11Odp.fitted["2021"].map(ep11M).join(", ")}.`,
          `AY2022: ${ep11T.data.paid["2022"][2]} ÷ ${ep11F(ep11s2F[1])} = ${ep11M(ep11Odp.fitted_cumulative["2022"][1])}, ÷ ${ep11F(ep11s2F[0])} = ${ep11M(ep11Odp.fitted_cumulative["2022"][0])}; fitted cells ${ep11Odp.fitted["2022"].map(ep11M).join(", ")}. AY2023: ${ep11Odp.fitted["2023"].map(ep11M).join(", ")}. AY2024: ${ep11M(ep11Odp.fitted["2024"][0])}.`,
          "Why is this the fit? The best ODP fit makes every row of fitted cells add up to the row's actual total, and every column likewise. Dividing back keeps each year's latest value, so rows match, and the volume-weighted factors make the columns match too.",
        ],
      },
      run: async (ctx) => {
        ep11s2State.eq.replaceChildren();
        for (const y of ep11Years) {
          for (let j = 0; j < ep11Odp.fitted[y].length; j += 1) await ep11s2State.tri.fill(Number(y), j, ep11Odp.fitted[y][j], { tone: "ultimate", ms: 250 });
        }
      },
    },
    {
      caption: `The remarkable fact: the model's future cells are exactly the chain ladder's. They add up to ${ep11s2Future.map((c) => ep11M(c.v)).join(" + ")} = ${ep11M(ep11Odp.future_total)}, the chain-ladder reserve.`,
      more: {
        title: "Why the ODP reproduces the chain ladder",
        text: [
          `The future cells are the row size times the period share, which is exactly what the chain ladder's ladder produces. AY2024: ${ep11T.data.paid["2024"][0]} × ${ep11F(ep11s2F[0])} = ${ep11M(ep11T.projected_paid["2024"][1])}, so ${ep11M(ep11Odp.future["2024"][0])} more; × ${ep11F(ep11s2F[1])} = ${ep11M(ep11T.projected_paid["2024"][2])}, ${ep11M(ep11Odp.future["2024"][1])} more; × ${ep11F(ep11s2F[2])} = ${ep11M(ep11T.projected_paid["2024"][3])}, ${ep11M(ep11Odp.future["2024"][2])} more.`,
          `Adding every future cell: ${ep11s2Future.map((c) => ep11M(c.v)).join(" + ")} = ${ep11M(ep11Odp.future_total)}, the paid chain-ladder reserve of The Ladder.`,
          "So the ODP model is not a new reserve. It is the chain ladder with a statement about how much each cell varies. That statement is what lets us simulate.",
        ],
      },
      run: async (ctx) => {
        for (const c of ep11s2Future) await ep11s2State.tri.fill(Number(c.year), c.j, c.v, { tone: "reserve", ms: 250 });
        await ep11s2Eq(ctx, ["future cells add up to", [ep11M(ep11Odp.future_total), "reserve"], "=", "chain-ladder reserve"]);
      },
    },
  ],
};
