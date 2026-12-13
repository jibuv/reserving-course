/**
 * scenes_resid.js — episode 11, scene 3: how well the ODP fits the Tiny Triangle. Pearson
 * residuals cell by cell, the two zero corners, and the dispersion parameter: the mechanics only.
 */

import { ep11T, ep11Odp, ep11Years, ep11Ages, ep11Equation, ep11F, ep11M } from "./ep11_world.js";
import { triangleDraw } from "../shared/triangle_draw.js";
import { sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";

const ep11s3A = ep11Odp.incremental["2021"][0];
const ep11s3E = ep11Odp.fitted["2021"][0];
const ep11s3S = ep11Odp.sqrt_expected["2021"][0];
const ep11s3R = ep11Odp.residuals["2021"][0];
const ep11s3Miss = ep11M(ep11s3A - ep11s3E);
const ep11s3State = { actualGroup: null, actual: null, resid: null, eq: null, shown: null };

/** Clear the equation area and draw a new equation in it. */
function ep11s3Eq(ctx, pieces, y = 590) {
  ep11s3State.eq.replaceChildren();
  return ep11Equation(ctx, pieces, { x: 160, y, parent: ep11s3State.eq });
}

/** Episode 11, scene 3: residuals and the dispersion parameter. */
export const ep11Scene3 = {
  id: "ep11-s3",
  title: "Residuals: what the model missed",
  kind: "film",
  setup(ctx) {
    const spec = { x: 360, y: 180, years: ep11Years, ages: ep11Ages, cellW: 160, cellH: 70, unit: "AED thousands" };
    ep11s3State.actualGroup = ctx.el("g", {});
    ep11s3State.actual = triangleDraw(ctx, ep11s3State.actualGroup, { ...spec, values: ep11Odp.incremental, tone: "paid", title: "Paid claims, incremental" });
    const resGroup = ctx.el("g", { style: "opacity:0" });
    ep11s3State.resid = triangleDraw(ctx, resGroup, { ...spec, values: ep11Odp.residuals, tone: "factor", places: 4, title: "Pearson residuals", unit: "(actual − expected) ÷ √expected" });
    ep11s3State.shown = resGroup;
    ep11s3State.eq = ctx.el("g", {});
  },
  beats: [
    {
      caption: `Does the model fit? Compare actual with expected in each cell. AY2021 at 12 months: actual ${ep11s3A}, expected ${ep11M(ep11s3E)}, a miss of ${ep11s3Miss}.`,
      more: {
        title: "Actual against expected",
        text: [
          `The fitted values of the last page are each cell's expected value under the ODP model. AY2021's first cell was actually ${ep11s3A}; the model expected ${ep11M(ep11s3E)}.`,
          `The miss is actual − expected = ${ep11s3A} − ${ep11M(ep11s3E)} = ${ep11s3Miss}. A miss of 3 means little in a cell of about 100 and a great deal in a cell of about 8, so the raw miss is not yet a fair measure.`,
        ],
      },
      run: async (ctx) => {
        await Promise.all(ep11s3State.actual.light("cell", [2021, 0]).map((s) => sceneFadeIn(ctx, s, 500)));
        await ep11s3Eq(ctx, [[`${ep11s3A}`, "paid"], "−", [ep11M(ep11s3E), "ultimate"], "=", [ep11s3Miss, "accent"]]);
      },
    },
    {
      caption: `Divide the miss by the square root of the expected value: ${ep11s3Miss} ÷ √${ep11M(ep11s3E)} = ${ep11s3Miss} ÷ ${ep11F(ep11s3S)} = ${ep11F(ep11s3R)}. That is a Pearson residual.`,
      more: {
        title: "Why divide by the square root",
        text: [
          "In the ODP model a cell's variance is φ × its expected value, so its standard deviation grows with the square root of the expected value. A cell expected to be 100 typically misses by about 10 × √φ, a cell expected to be 4 by about 2 × √φ.",
          "Dividing each miss by √expected puts every cell on one scale. A Pearson residual r = (actual − expected) ÷ √expected has roughly the same spread in every cell, so residuals from different cells can be swapped for one another.",
          `Here √${ep11M(ep11s3E)} = ${ep11F(ep11s3S)} and ${ep11s3Miss} ÷ ${ep11F(ep11s3S)} = ${ep11F(ep11s3R)}. The course keeps the square root and the residual to 4 decimals.`,
        ],
      },
      run: (ctx) => ep11s3Eq(ctx, ["r", "=", "(", "actual", "−", "expected", ")", "÷", "√expected", "=", [ep11s3Miss, "accent"], "÷", [ep11F(ep11s3S), "factor"], "=", [ep11F(ep11s3R), "factor"]]),
    },
    {
      caption: "Do it for every cell and the residual triangle appears. Positive: paid more than expected. Negative: paid less. They should look like noise, with no pattern.",
      more: {
        title: "Reading the residual triangle",
        text: [
          `AY2021: ${ep11Odp.residuals["2021"].map(ep11F).join(", ")}. AY2022: ${ep11Odp.residuals["2022"].map(ep11F).join(", ")}. AY2023: ${ep11Odp.residuals["2023"].map(ep11F).join(", ")}. AY2024: ${ep11F(ep11Odp.residuals["2024"][0])}.`,
          "If all the residuals in one column were positive, or one accident year's were all negative, the model would be missing something real, such as a speed-up in payments. Random signs of mixed size are what a good fit looks like.",
          "Four years is far too few cells to judge a pattern by eye; on a real triangle the same check is done with a picture of many residuals.",
        ],
      },
      run: async (ctx) => {
        ep11s3State.eq.replaceChildren();
        await sceneFadeOut(ctx, ep11s3State.actualGroup, 400);
        await sceneFadeIn(ctx, ep11s3State.shown, 800);
      },
    },
    {
      caption: "Two corners are exactly 0.0000: AY2021 at 48 months and AY2024 at 12 months. Each is the only cell its own parameter has to match, so the fit hits it exactly.",
      more: {
        title: "Why the corner residuals are always zero",
        text: [
          "AY2021 at 48 months is the only cell in the last column, so the column effect for 48 months has just that one cell to explain. AY2024 at 12 months is the only cell in the last row, so the row effect for AY2024 has just that one cell.",
          `A parameter with one cell to explain matches it exactly: expected = actual, residual ${ep11F(0)}. A zero that is built in tells us nothing about the fit, so the corners are left out when residuals are resampled.`,
          `Count the cells: ${ep11Odp.cells}. Count the parameters: ${ep11Odp.parameters}. Only ${ep11Odp.cells} − ${ep11Odp.parameters} = ${ep11Odp.dof} degrees of freedom remain: ${ep11Odp.cells - 2} usable residuals, but only ${ep11Odp.dof} independent pieces of information. This is why the Tiny Triangle shows the mechanics only; real figures come from a real triangle.`,
        ],
      },
      run: async (ctx) => {
        await Promise.all(ep11s3State.resid.light("cells", ep11Odp.corners, "accent", 0.3).map((s) => sceneFadeIn(ctx, s, 500)));
      },
    },
    {
      caption: `Square every residual and add them: ${ep11F(ep11Odp.sum_squares)}. The Tiny Triangle has ${ep11Odp.cells} cells and ${ep11Odp.parameters} parameters. How should that sum become one measure of spread?`,
      more: {
        title: "Adding the squared residuals",
        text: [
          `Squares: AY2021 ${ep11Odp.squares["2021"].map(ep11F).join(", ")}; AY2022 ${ep11Odp.squares["2022"].map(ep11F).join(", ")}; AY2023 ${ep11Odp.squares["2023"].map(ep11F).join(", ")}; AY2024 ${ep11F(ep11Odp.squares["2024"][0])}.`,
          `Their sum is ${ep11F(ep11Odp.sum_squares)}. Squaring stops positives and negatives cancelling and makes big misses count for more.`,
        ],
      },
      run: (ctx) => ep11s3Eq(ctx, ["Σ r²", "=", [ep11F(ep11Odp.sum_squares), "factor"]]),
    },
  ],
};
