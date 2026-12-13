/**
 * scenes_runoff.js — episode 13, scenes 7 and 8: rolling the reserve forward between reviews,
 * re-projecting at year end, the run-off result (favourable or adverse development), and the
 * claims development table an annual report publishes.
 */

import { ep13Roll, ep13Cf, ep13M, ep13F, ep13S, ep13Equation, ep13Table, ep13Ave } from "./ep13_world.js";
import { resMoney } from "../shared/reserving_math.js";
import { sceneFadeIn, sceneFadeOut, sceneText } from "../shared/scene_draw.js";

const ep13s7Mid = ep13Roll.mid;
const ep13s7Ay = ep13Roll.rows[3];
const ep13s7Open = ep13Cf.total;
const ep13s7First = String(ep13s7Ay.latest_2025 - ep13s7Ay.paid_2025);
const ep13s7Cdf = ep13F(ep13s7Ay.cdf_2025);
const ep13s7State = { bars: null, step2: [], step3: [] };
const ep13s7Scale = 5;

/** A bar of two parts: what was paid and what is left. */
function ep13s7Bar(ctx, g, y, label, paid, left, tonePaid) {
  const x = 300;
  sceneText(ctx, g, label, x - 20, y + 32, { anchor: "end", size: 24 });
  ctx.el("rect", { x, y, width: paid * ep13s7Scale, height: 52, rx: 6, style: `fill:var(--tone-${tonePaid});fill-opacity:0.8` }, g);
  ctx.el("rect", { x: x + paid * ep13s7Scale, y, width: left * ep13s7Scale, height: 52, rx: 6, style: "fill:none;stroke:var(--tone-reserve);stroke-width:3;stroke-dasharray:10 7" }, g);
  sceneText(ctx, g, `paid ${ep13M(paid)}`, x + 10, y + 34, { size: 24 });
  sceneText(ctx, g, `left ${ep13M(left)}`, x + paid * ep13s7Scale + 14, y + 34, { size: 24, tone: "reserve" });
}

/** Episode 13, scene 7: roll forward, re-project, run-off. */
export const ep13Scene7 = {
  id: "ep13-s7",
  title: "Roll-forward and run-off",
  kind: "film",
  setup(ctx) {
    const g = ctx.el("g", { style: "opacity:0" });
    sceneText(ctx, g, `Reserve at 31 December 2024: ${ep13M(ep13s7Mid.opening)}. At 30 June 2025:`, 200, 130, { size: 28 });
    ep13s7Bar(ctx, g, 160, "rolled forward", ep13s7Mid.paid, ep13s7Mid.held, "paid");
    ep13s7Bar(ctx, g, 240, "pattern expected", ep13s7Mid.expected_paid, ep13s7Mid.expected_left, "paid");
    ep13s7State.bars = g;
  },
  beats: [
    {
      caption: `Between full reviews, roll the reserve forward: keep the ultimates and take off what was paid. At 30 June ${ep13M(ep13s7Mid.opening)} − ${ep13M(ep13s7Mid.paid)} = ${ep13M(ep13s7Mid.held)} is left.`,
      more: {
        title: "A roll-forward, step by step",
        text: [
          `A roll-forward updates the reserve between full reviews without redoing the chain ladder. Hold each year's ultimate and subtract the payments since the last review: ${ep13M(ep13s7Mid.opening)} − ${ep13M(ep13s7Mid.paid)} paid = ${ep13M(ep13s7Mid.held)}.`,
          `The pattern had expected ${ep13M(ep13s7Mid.expected_paid)} to be paid by now, which would leave ${ep13M(ep13s7Mid.opening)} − ${ep13M(ep13s7Mid.expected_paid)} = ${ep13M(ep13s7Mid.expected_left)}. The A − E of ${ep13S(ep13s7Mid.paid - ep13s7Mid.expected_paid)} is the difference between those two bars' paid parts.`,
          "A roll-forward is cheap and quick. It assumes the ultimates are right, which is exactly what a full review later tests.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep13s7State.bars, 800),
    },
    {
      caption: `At year end, re-run the chain ladder on the new diagonal with the same factors. AY2024 now stands at ${ep13M(ep13s7Ay.latest_2025)} at ${ep13s7Ay.age_2025} months: ${ep13M(ep13s7Ay.latest_2025)} × ${ep13s7Cdf} = ${ep13M(ep13s7Ay.ult_2025)}.`,
      more: {
        title: "Re-projecting AY2024",
        text: [
          `AY2024 had ${ep13s7First} paid at 12 months and ${ep13M(ep13s7Ay.paid_2025)} was paid in 2025, so it stands at ${ep13s7First} + ${ep13M(ep13s7Ay.paid_2025)} = ${ep13M(ep13s7Ay.latest_2025)} at 24 months. Its CDF at 24 months is ${ep13s7Cdf}.`,
          `New ultimate: ${ep13M(ep13s7Ay.latest_2025)} × ${ep13s7Cdf} = ${ep13M(ep13s7Ay.ult_2025)}, against ${ep13M(ep13s7Ay.ult_2024)} a year ago: a change of ${ep13S(ep13s7Ay.change)}. The year paid more than the pattern expected (${ep13M(ep13s7Ay.paid_2025)} against ${ep13M(ep13Ave.by_accident_year[2024])}), and the unchanged factors carry that extra forward.`,
        ],
      },
      run: async (ctx) => {
        ep13s7State.step2 = [
          await ep13Equation(ctx, ["AY2024:", [ep13s7First, "paid"], "+", [ep13M(ep13s7Ay.paid_2025), "paid"], "=", [ep13M(ep13s7Ay.latest_2025), "paid"]], { x: 200, y: 400, size: 34 }),
          await ep13Equation(ctx, [[ep13M(ep13s7Ay.latest_2025), "paid"], "×", [ep13s7Cdf, "factor"], "=", [ep13M(ep13s7Ay.ult_2025), "ultimate"]], { x: 200, y: 455, size: 34 }),
          await ep13Equation(ctx, [[ep13M(ep13s7Ay.ult_2025), "ultimate"], "−", [ep13M(ep13s7Ay.ult_2024), "ultimate"], "=", [ep13S(ep13s7Ay.change), "factor"]], { x: 200, y: 510, size: 34 }),
        ];
      },
    },
    {
      caption: `Run-off result = opening reserve − (paid + closing reserve) = ${ep13M(ep13s7Open)} − (${ep13M(ep13Ave.actual)} + ${ep13M(ep13Roll.closing)}) = ${ep13S(ep13Roll.runoff)}. Negative is adverse development.`,
      more: {
        title: "Favourable and adverse development",
        text: [
          `Run-off compares the reserve set at the start of the year with what happened: ${ep13M(ep13Ave.actual)} was paid and ${ep13M(ep13Roll.closing)} is still needed, ${ep13M(ep13Ave.actual + ep13Roll.closing)} in all, against the ${ep13M(ep13s7Open)} set aside.`,
          `${ep13M(ep13s7Open)} − ${ep13M(ep13Ave.actual + ep13Roll.closing)} = ${ep13S(ep13Roll.runoff)}. When the reserve was more than enough the result is positive: favourable development. When it was not enough, as here, the result is negative: adverse development.`,
          `It equals the rise in the ultimates with the sign reversed: ${ep13M(ep13Roll.ult_2024)} to ${ep13M(ep13Roll.ult_2025)} is ${ep13S(ep13Roll.ult_change)}.`,
        ],
      },
      run: async (ctx) => {
        for (const d of ep13s7State.step2) await sceneFadeOut(ctx, d.group, 250);
        ep13s7State.step3 = [
          await ep13Equation(ctx, ["Run-off:", [ep13M(ep13s7Open), "reserve"], "−", "(", [ep13M(ep13Ave.actual), "paid"], "+", [ep13M(ep13Roll.closing), "reserve"], ")", "=", [ep13S(ep13Roll.runoff), "wrong"]], { x: 200, y: 420, size: 38 }),
        ];
        sceneText(ctx, ctx.root, "adverse development: the reserve was not enough", 200, 500, { size: 30, tone: "wrong" });
      },
    },
  ],
};

const ep13s8Rows = ep13Roll.rows;
const ep13s8Paid = resMoney(ep13s8Rows.reduce((s, r) => s + r.latest_2025, 0));
const ep13s8Spec = {
  x: 150, y: 220, widths: [130, 230, 230, 170, 230, 250],
  header: ["AY", "ultimate, end 2024", "ultimate, end 2025", "change", "paid to date", "still to pay"],
  rows: [
    ...ep13s8Rows.map((r) => [`${r.year}`, ep13M(r.ult_2024), ep13M(r.ult_2025), ep13S(r.change), ep13M(r.latest_2025), ep13M(r.reserve_2025)]),
    ["Total", ep13M(ep13Roll.ult_2024), ep13M(ep13Roll.ult_2025), ep13S(ep13Roll.ult_change), ep13M(ep13s8Paid), ep13M(ep13Roll.closing)],
  ],
  tones: [null, "ultimate", "ultimate", "factor", "paid", "reserve"], step: 52,
};
const ep13s8State = { rows: [] };

/** Episode 13, scene 8: the claims development table. */
export const ep13Scene8 = {
  id: "ep13-s8",
  title: "The claims development table",
  kind: "film",
  setup(ctx) {
    const g = ctx.el("g", {});
    sceneText(ctx, g, "Tiny Triangle, AED thousands, valued at two year ends", 150, 140, { size: 28 });
    ep13s8State.rows = ep13Table(ctx, g, ep13s8Spec);
    ep13s8State.rows.forEach((row) => { row.style.opacity = "0"; });
  },
  beats: [
    {
      caption: "Annual reports publish a claims development table: each accident year's estimated ultimate at successive year ends, beside what has been paid. Here it is for two year ends.",
      more: {
        title: "Reading the table",
        text: [
          "Real tables run along the row: the estimate at the end of the accident year, then one year later, two years later, and so on, with the amount paid to date and the liability still held. The Balance Sheet introduced the table; this is the Tiny Triangle's, with its two year ends.",
          `Each row is one accident year. AY2024's ultimate was ${ep13M(ep13s8Rows[3].ult_2024)} at the end of 2024 and ${ep13M(ep13s8Rows[3].ult_2025)} at the end of 2025. Paid to date is ${ep13M(ep13s8Rows[3].latest_2025)}, so ${ep13M(ep13s8Rows[3].ult_2025)} − ${ep13M(ep13s8Rows[3].latest_2025)} = ${ep13M(ep13s8Rows[3].reserve_2025)} is still to pay.`,
        ],
      },
      run: async (ctx) => {
        for (const row of ep13s8State.rows.slice(0, 4)) await sceneFadeIn(ctx, row, 300);
      },
    },
    {
      caption: `Read across a row. Rising estimates are adverse development; falling ones are favourable. Here the changes are ${ep13s8Rows.map((r) => ep13S(r.change)).join(", ").replace(/, ([^,]+)$/, " and $1")}: ${ep13S(ep13Roll.ult_change)} adverse in all.`,
      more: {
        title: "What the table tells a reader",
        text: [
          `A column of rising estimates, year after year, says the insurer's reserves were set too low; a falling one says too high. A table whose rows hold steady says the estimates were close.`,
          `The total change, ${ep13M(ep13Roll.ult_2025)} − ${ep13M(ep13Roll.ult_2024)} = ${ep13S(ep13Roll.ult_change)}, matches the run-off result of ${ep13S(ep13Roll.runoff)} with the sign reversed. The closing liability, ${ep13M(ep13Roll.closing)}, is the last column's total.`,
          "One year's movement can be noise. The table's value is the pattern across years and across accident years.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep13s8State.rows[4], 500),
    },
  ],
};
