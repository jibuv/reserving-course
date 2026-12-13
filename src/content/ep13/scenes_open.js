/**
 * scenes_open.js — episode 13, scenes 1 and 2: a year after the reserve was set, what the
 * pattern expected in 2025 against what arrived (A vs E), and where each year's expected
 * payment comes from: latest × (next factor − 1).
 */

import { ep13T, ep13Ave, ep13Cf, ep13Cl, ep13M, ep13F, ep13S, ep13P, ep13Equation, ep13Table } from "./ep13_world.js";
import { sceneFadeIn, sceneText } from "../shared/scene_draw.js";
import { resMoney } from "../shared/reserving_math.js";

const ep13s1Scale = 2.6;
const ep13s1Base = 560;
const ep13s1State = { bars: null, actual: null };

/** Draw a labelled vertical bar. @returns {Element} Its group. */
function ep13s1Bar(ctx, x, w, value, tone, label, sub) {
  const g = ctx.el("g", {});
  const h = value * ep13s1Scale;
  ctx.el("rect", { x, y: ep13s1Base - h, width: w, height: h, rx: 8, style: `fill:var(--tone-${tone});fill-opacity:0.8` }, g);
  sceneText(ctx, g, ep13M(value), x + w / 2, ep13s1Base - h - 14, { anchor: "middle", size: 28, tone });
  sceneText(ctx, g, label, x + w / 2, ep13s1Base + 36, { anchor: "middle", size: 26 });
  if (sub) sceneText(ctx, g, sub, x + w / 2, ep13s1Base + 70, { anchor: "middle", size: 22, tone });
  return g;
}

/** Episode 13, scene 1: the check-up. */
export const ep13Scene1 = {
  id: "ep13-s1",
  title: "A year later",
  kind: "film",
  setup(ctx) {
    sceneText(ctx, ctx.root, `Paid reserve at 31 December 2024: ${ep13M(ep13Cf.total)}, AED thousands`, 160, 120, { size: 30 });
    sceneText(ctx, ctx.root, "when the selected pattern expects it to be paid", 160, 160, { size: 24, tone: "reserve" });
    const xs = [180, 520, 720];
    ep13s1State.bars = ctx.el("g", { style: "opacity:0" });
    ep13Cf.years.forEach((y, i) => ep13s1State.bars.appendChild(ep13s1Bar(ctx, xs[i], 140, ep13Cf.flows[y], "reserve", `${y}`, i === 0 ? "expected" : "")));
    ep13s1State.actual = ctx.el("g", { style: "opacity:0" });
    ep13s1State.actual.appendChild(ep13s1Bar(ctx, 340, 110, ep13Ave.actual, "paid", "2025", "actual"));
  },
  beats: [
    {
      caption: `A year ago you set the paid reserve at ${ep13M(ep13Cf.total)}. The selected pattern said it would arrive as ${ep13List3()}.`,
      more: {
        title: "Where the expected payments come from",
        text: [
          `At 31 December 2024 the paid chain ladder gave a reserve of ${ep13M(ep13Cf.total)} (AED thousands). The Balance Sheet turned that reserve into a cash-flow pattern: each projected cell minus the one before it is paid in the calendar year that cell is reached.`,
          `Adding by calendar year gave ${ep13Cf.years.map((y) => `${ep13M(ep13Cf.flows[y])} in ${y}`).join(", ")}: ${ep13Cf.years.map((y) => ep13M(ep13Cf.flows[y])).join(" + ")} = ${ep13M(ep13Cf.total)}.`,
          "Those figures are a forecast. Now 2025 has happened, and the forecast can be checked against what was actually paid. That check, done regularly, is monitoring.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep13s1State.bars, 900),
    },
    {
      caption: `2025 is over and ${ep13M(ep13Ave.actual)} was paid. Actual versus expected, A vs E, sets what arrived beside what the pattern expected: A − E = ${ep13S(ep13Ave.difference)}.`,
      more: {
        title: "Actual versus expected, A vs E",
        text: [
          `A vs E compares, for one period, what the selected pattern expected with what actually arrived. Here: actual ${ep13M(ep13Ave.actual)} minus expected ${ep13M(ep13Ave.expected)} = ${ep13S(ep13Ave.difference)}.`,
          `The sign matters. A − E above zero means more was paid than expected; below zero, less. As a share of expected: ${ep13S(ep13Ave.difference)} ÷ ${ep13M(ep13Ave.expected)} = ${ep13P(ep13Ave.percent)}.`,
          "The same check works on incurred claims: compare the expected movement in incurred (paid plus case reserves) with the movement that arrived. Paid is used here because the reserve was set on paid.",
        ],
      },
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep13s1State.actual, 700);
        await ep13Equation(ctx, ["A − E", "=", [ep13M(ep13Ave.actual), "paid"], "−", [ep13M(ep13Ave.expected), "reserve"], "=", [ep13S(ep13Ave.difference), "factor"]], { x: 920, y: 330 });
        await ep13Equation(ctx, [[ep13S(ep13Ave.difference), "factor"], "÷", [ep13M(ep13Ave.expected), "reserve"], "=", [ep13P(ep13Ave.percent), "factor"], "of expected"], { x: 920, y: 420 });
      },
    },
  ],
};

/** "111.15 in 2025, 35.55 in 2026 and 13.20 in 2027". @returns {string} */
function ep13List3() {
  const parts = ep13Cf.years.map((y) => `${ep13M(ep13Cf.flows[y])} in ${y}`);
  return parts.join(", ").replace(/, ([^,]+)$/, " and $1");
}

const ep13s2Rows = ep13Cl.rows.map((r, i) => {
  const step = i === 0 ? null : ep13Cl.factors[3 - i];
  const exp = step ? ep13Ave.by_accident_year[r.year] : 0;
  return { year: r.year, latest: r.latest, age: r.age, f: step ? step.f : null, exp };
});
const ep13s2Ay24 = ep13s2Rows[3];
const ep13s2IncLatest = ep13T.data.incurred["2024"][0];
const ep13s2IncF = ep13T.incurred_cl.factors[0].f;
const ep13s2IncMove = resMoney(ep13s2IncLatest * (ep13s2IncF - 1));
const ep13s2Spec = {
  x: 200, y: 330, widths: [200, 170, 140, 230, 330],
  header: ["AY", "latest", "age", "next factor", "expected in 2025"],
  rows: [...ep13s2Rows.map((r) => [`${r.year}`, `${r.latest}`, `${r.age}`, r.f ? ep13F(r.f) : "none", ep13M(r.exp)]), ["Total", "", "", "", ep13M(ep13Ave.expected)]],
  tones: [null, "paid", null, "factor", "reserve"], step: 50,
};
const ep13s2State = { rows: [] };

/** Episode 13, scene 2: expected, year by year. */
export const ep13Scene2 = {
  id: "ep13-s2",
  title: "Expected, year by year",
  kind: "film",
  setup(ctx) {
    const g = ctx.el("g", {});
    ep13s2State.rows = ep13Table(ctx, g, ep13s2Spec);
    ep13s2State.rows.forEach((row) => { row.style.opacity = "0"; });
  },
  beats: [
    {
      caption: `Each year's expected payment is one step along the pattern: latest × (next factor − 1). AY2024 stands at ${ep13s2Ay24.latest}: ${ep13s2Ay24.latest} × (${ep13F(ep13s2Ay24.f)} − 1) = ${ep13M(ep13s2Ay24.exp)}.`,
      more: {
        title: "One step, not the whole way",
        text: [
          `AY2024 is at 12 months. In 2025 it moves to 24 months, so it is expected to grow by the factor from 12 to 24, ${ep13F(ep13s2Ay24.f)}. Its value at 24 months is expected to be ${ep13s2Ay24.latest} × ${ep13F(ep13s2Ay24.f)}, and the payment in the year is that minus what it already had: ${ep13s2Ay24.latest} × (${ep13F(ep13s2Ay24.f)} − 1) = ${ep13M(ep13s2Ay24.exp)}.`,
          `The CDF would be wrong here: it takes the year all the way to ultimate, ${ep13M(ep13Cl.rows[3].reserve)} still to pay over three years. A one-year check needs one step only.`,
          `For incurred the expected movement uses the incurred factor: AY2024's incurred ${ep13s2IncLatest} × (${ep13F(ep13s2IncF)} − 1) = ${ep13M(ep13s2IncMove)}.`,
        ],
      },
      run: (ctx) => ep13Equation(ctx, ["AY2024:", [`${ep13s2Ay24.latest}`, "paid"], "×", "(", [ep13F(ep13s2Ay24.f), "factor"], "−", "1", ")", "=", [ep13M(ep13s2Ay24.exp), "reserve"]], { x: 200, y: 180 }),
    },
    {
      caption: `The same step for every year: ${ep13M(ep13s2Rows[1].exp)}, ${ep13M(ep13s2Rows[2].exp)} and ${ep13M(ep13s2Ay24.exp)}. AY2021 is at its last age and expects nothing. Together, ${ep13M(ep13Ave.expected)}.`,
      more: {
        title: "The expected 2025 payments, worked",
        text: [
          ...ep13s2Rows.slice(1).map((r) => `AY${r.year}: ${r.latest} at ${r.age} months × (${ep13F(r.f)} − 1) = ${ep13M(r.exp)}.`),
          `AY2021 is at 48 months, the triangle's last age, and the paid chain ladder has no tail, so nothing more is expected from it.`,
          `Total: ${ep13s2Rows.slice(1).map((r) => ep13M(r.exp)).join(" + ")} = ${ep13M(ep13Ave.expected)}, the 2025 cash flow. The expectation was fixed on 31 December 2024; monitoring must compare against exactly this figure.`,
        ],
      },
      run: async (ctx) => {
        for (const row of ep13s2State.rows) await sceneFadeIn(ctx, row, 350);
      },
    },
  ],
};
