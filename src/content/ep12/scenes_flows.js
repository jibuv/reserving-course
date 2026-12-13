/**
 * scenes_flows.js — episode 12, scene 1: when will the reserve be paid? The projected paid
 * triangle from The Ladder becomes a table of future payments (each projected cell minus the
 * one before); each diagonal is a calendar year; summing them gives the cash-flow pattern.
 */

import { ep12T, ep12Cf, ep12Proj, ep12Years, ep12Equation, ep12M, ep12Pay, ep12List } from "./ep12_world.js";
import { triangleDraw } from "../shared/triangle_draw.js";
import { sceneFadeIn, sceneText } from "../shared/scene_draw.js";

const ep12s1State = { tri: null, sums: null };
const ep12s1Tones = { 2025: "accent", 2026: "ultimate", 2027: "ibnr" };

/** The future cells of the triangle: [year, age index]. */
export const ep12FutureCells = ep12Years.flatMap((year, i) => [1, 2, 3].filter((j) => j >= 4 - i).map((j) => [year, j]));

/**
 * Draw the paid triangle with the lower triangle filled from the projection.
 *
 * @param {Object} ctx Scene context.
 * @param {{x?: number, y?: number, payments?: boolean, cellW?: number}} [opts] Show payments instead of projected totals.
 * @returns {Object} The triangle drawing.
 */
export function ep12Triangle(ctx, opts = {}) {
  const tri = triangleDraw(ctx, ctx.root, {
    x: opts.x || 280, y: opts.y || 200, years: ep12Years, ages: ep12T.ages, values: ep12T.data.paid, tone: "paid",
    title: opts.payments ? "Paid claims and future payments" : "Paid claims, projected", unit: "AED thousands", cellW: opts.cellW || 150,
  });
  for (const [year, j] of ep12FutureCells) {
    tri.fill(year, j, opts.payments ? ep12Pay(year, j) : ep12Proj[year][j], { tone: opts.payments ? "reserve" : "ultimate" });
  }
  return tri;
}

/** The right-hand panel: one sum per calendar year. */
function ep12s1Sums(ctx) {
  const g = ctx.el("g", { style: "opacity:0" });
  sceneText(ctx, g, "Paid in each calendar year", 1030, 190, { size: 28 });
  ep12Cf.years.forEach((cy, k) => {
    const parts = Object.values(ep12Cf.by_accident_year[`${cy}`]).map((v) => ep12M(v));
    const text = `${cy}: ${parts.join(" + ")}${parts.length > 1 ? ` = ${ep12M(ep12Cf.flows[`${cy}`])}` : ""}`;
    sceneText(ctx, g, text, 1030, 260 + k * 64, { size: 26, tone: ep12s1Tones[cy] });
  });
  sceneText(ctx, g, `Total ${ep12M(ep12Cf.total)}: the reserve`, 1030, 260 + 3 * 64 + 10, { size: 28, tone: "reserve" });
  return g;
}

const ep12s1Ay24 = ep12Proj["2024"];

/** Episode 12, scene 1: when will it be paid? */
export const ep12Scene1 = {
  id: "ep12-s1",
  title: "When will the reserve be paid?",
  kind: "film",
  setup(ctx) {
    ep12s1State.tri = ep12Triangle(ctx);
    ep12s1State.sums = ep12s1Sums(ctx);
  },
  beats: [
    {
      caption: `The Ladder filled the lower triangle with projected paid claims. The reserve, ${ep12M(ep12Cf.total)}, is money still to pay. For the balance sheet you also need to know when.`,
      more: {
        title: "Why timing matters",
        text: [
          `The chain ladder answered "how much?": ${ep12M(ep12Cf.total)} of claims still to pay for accidents that have already happened. Accounts and regulators also ask "when?", because money paid in three years' time can be invested until then.`,
          "The projected triangle already holds the answer. Each row climbs from its latest value to its ultimate one age at a time, and each climb is a payment made in a particular year.",
        ],
      },
      run: async (ctx) => {
        const shapes = ep12s1State.tri.light("cells", ep12FutureCells, "ultimate", 0.18);
        await Promise.all(shapes.map((s) => sceneFadeIn(ctx, s, 800)));
      },
    },
    {
      caption: `Each projected cell minus the one before is a payment: AY2024's ${ep12M(ep12s1Ay24[1])} − ${ep12s1Ay24[0]} = ${ep12M(ep12Pay(2024, 1))}, paid between 12 and 24 months. Every lower cell becomes a future payment.`,
      more: {
        title: "From cumulative to incremental",
        text: [
          "The triangle is cumulative: each cell is everything paid by that age. A payment made between two ages is the difference between the two cells, the incremental amount you met at The Claims Desk.",
          `AY2024: ${ep12M(ep12s1Ay24[1])} − ${ep12s1Ay24[0]} = ${ep12M(ep12Pay(2024, 1))}; ${ep12M(ep12s1Ay24[2])} − ${ep12M(ep12s1Ay24[1])} = ${ep12M(ep12Pay(2024, 2))}; ${ep12M(ep12s1Ay24[3])} − ${ep12M(ep12s1Ay24[2])} = ${ep12M(ep12Pay(2024, 3))}. AY2023: ${ep12M(ep12Proj["2023"][2])} − ${ep12Proj["2023"][1]} = ${ep12M(ep12Pay(2023, 2))} and ${ep12M(ep12Pay(2023, 3))}. AY2022: ${ep12M(ep12Pay(2022, 3))}.`,
          `The six payments add up to the reserve, ${ep12M(ep12Cf.total)}: the climbs of each row add up to its ultimate minus its latest value.`,
        ],
      },
      run: async (ctx) => {
        await ep12Equation(ctx, ["AY2024:", [ep12M(ep12s1Ay24[1]), "ultimate"], "−", [`${ep12s1Ay24[0]}`, "paid"], "=", [ep12M(ep12Pay(2024, 1)), "reserve"]], { x: 280, y: 610, size: 38 });
        for (const [year, j] of ep12FutureCells) await ep12s1State.tri.fill(year, j, ep12Pay(year, j), { tone: "reserve", ms: 250 });
      },
    },
    {
      caption: "Payments fall in calendar years: calendar year = accident year + age ÷ 12 − 1. AY2024's payment up to 24 months falls in 2025. Each diagonal is one calendar year.",
      more: {
        title: "Which calendar year?",
        text: [
          "Age 24 months means the payment was made between 12 and 24 months after the accident year began. For AY2024 those months are January to December 2025.",
          "So calendar year = accident year + age ÷ 12 − 1: 2024 + 24 ÷ 12 − 1 = 2025. AY2023 at 36 months: 2023 + 3 − 1 = 2025 too. AY2022 at 48 months: 2022 + 4 − 1 = 2025.",
          "Forget the − 1 and every payment lands a year late. That is the trap of mixing calendar and accident years, and it makes the money look further away than it is.",
        ],
      },
      run: async (ctx) => {
        const shapes = ep12Cf.years.flatMap((cy) => ep12s1State.tri.light("diag", cy, ep12s1Tones[cy], 0.3));
        await Promise.all(shapes.map((s) => sceneFadeIn(ctx, s, 700)));
      },
    },
    {
      caption: `Add each diagonal: ${ep12List(ep12Cf.years.map((cy) => `${cy}: ${ep12M(ep12Cf.flows[`${cy}`])}`))}. Together ${ep12M(ep12Cf.total)}, the reserve. This timing is the reserve's cash-flow pattern.`,
      more: {
        title: "The cash-flow pattern",
        text: [
          ...ep12Cf.years.map((cy) => `${cy}: ${ep12List(Object.entries(ep12Cf.by_accident_year[`${cy}`]).map(([ay, v]) => `AY${ay} ${ep12M(v)}`))}; total ${ep12M(ep12Cf.flows[`${cy}`])}.`),
          `${ep12Cf.years.map((cy) => ep12M(ep12Cf.flows[`${cy}`])).join(" + ")} = ${ep12M(ep12Cf.total)}, the paid chain-ladder reserve: the same money, now with dates. Most of it falls due within a year, because AY2024 is young and pays most in its second year.`,
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep12s1State.sums, 800),
    },
  ],
};
