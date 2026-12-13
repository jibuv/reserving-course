/**
 * scenes_back.js — episode 13, scenes 9 and 10: the trap of comparing against a pattern that
 * has since been changed, and back-testing on real data (private passenger auto, one company):
 * the chain ladder at the end of 1997, expected 1998 payments, the actual 1998 diagonal, and
 * the projected ultimates against the later outcome.
 */

import {
  ep13Ave, ep13X, ep13Back, ep13Year, ep13F, ep13M, ep13S, ep13P, ep13K, ep13Table,
} from "./ep13_world.js";
import { sceneFadeIn, sceneFadeOut, sceneText } from "../shared/scene_draw.js";

const ep13s9C = ep13X.changed;
const ep13s9Latest = ep13Year(2024).latest;
const ep13s9State = { old: null, now: null };

/** One column of the comparison. */
function ep13s9Panel(ctx, x, title, factor, step, total, diff, pct, tone) {
  const g = ctx.el("g", { style: "opacity:0" });
  ctx.el("rect", { x, y: 130, width: 680, height: 420, rx: 18, style: `fill:rgba(255,255,255,0.05);stroke:var(--tone-${tone});stroke-width:3` }, g);
  sceneText(ctx, g, title, x + 30, 185, { size: 28, tone });
  sceneText(ctx, g, `12→24 factor: ${ep13F(factor)}`, x + 30, 250, { size: 30, tone: "factor" });
  sceneText(ctx, g, `AY2024: ${ep13s9Latest} × (${ep13F(factor)} − 1) = ${ep13M(step)}`, x + 30, 315, { size: 28 });
  sceneText(ctx, g, `Expected 2025: ${ep13M(total)}`, x + 30, 380, { size: 30, tone: "reserve" });
  sceneText(ctx, g, `Actual 2025: ${ep13M(ep13Ave.actual)}`, x + 30, 440, { size: 30, tone: "paid" });
  sceneText(ctx, g, `A − E ${ep13S(diff)} (${ep13P(pct)})`, x + 30, 510, { size: 34, tone: "factor" });
  return g;
}

/** Episode 13, scene 9: the moving yardstick. */
export const ep13Scene9 = {
  id: "ep13-s9",
  title: "The pattern that moved",
  kind: "film",
  setup(ctx) {
    ep13s9State.old = ep13s9Panel(ctx, 100, "Pattern when the reserve was set", ep13s9C.old_factor, ep13s9C.ay2024_old, ep13Ave.expected, ep13Ave.difference, ep13Ave.percent, "right");
    ep13s9State.now = ep13s9Panel(ctx, 820, "Pattern after a later review", ep13s9C.factor, ep13s9C.ay2024_new, ep13s9C.expected_new, ep13s9C.diff_new, ep13s9C.pct_new, "wrong");
  },
  beats: [
    {
      caption: `Judged against the pattern in force on 31 December 2024, 2025 paid ${ep13M(ep13Ave.actual)} against ${ep13M(ep13Ave.expected)}: A − E = ${ep13S(ep13Ave.difference)}, ${ep13P(ep13Ave.percent)}.`,
      run: (ctx) => sceneFadeIn(ctx, ep13s9State.old, 700),
    },
    {
      caption: `Suppose a later review lifts the 12→24 factor to ${ep13F(ep13s9C.factor)}. Judged against that, A − E shrinks to ${ep13S(ep13s9C.diff_new)}, ${ep13P(ep13s9C.pct_new)}: a trap, not an improvement.`,
      more: {
        title: "The yardstick moved, not the forecast",
        text: [
          `With the new factor AY2024's expected payment is ${ep13s9Latest} × (${ep13F(ep13s9C.factor)} − 1) = ${ep13M(ep13s9C.ay2024_new)}, not ${ep13M(ep13s9C.ay2024_old)}. The 2025 expectation becomes ${ep13M(ep13Ave.expected)} − ${ep13M(ep13s9C.ay2024_old)} + ${ep13M(ep13s9C.ay2024_new)} = ${ep13M(ep13s9C.expected_new)}.`,
          `${ep13M(ep13Ave.actual)} − ${ep13M(ep13s9C.expected_new)} = ${ep13S(ep13s9C.diff_new)}. The gap looks tiny only because the new factor was chosen with the 2025 payments in view: the pattern has absorbed the surprise.`,
          "A vs E asks how good the forecast made at the time was. Compare actual payments with the expectation that was in force at the start of the period, and keep a dated record of every pattern. The new factor then becomes the expectation for the next period.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep13s9State.now, 700),
    },
  ],
};

const ep13s10Rows = ep13Back.rows;
const ep13s10Left = {
  x: 120, y: 130, widths: [120, 210, 170, 220],
  header: ["AY", "paid to 1997", "factor", "expected 1998"],
  rows: [
    ...ep13s10Rows.map((r) => [`${r.year}`, ep13K(r.latest), ep13F(r.factor), ep13K(r.expected)]),
    ["Total", "", "", ep13K(ep13Back.expected_total)],
  ],
  tones: [null, "paid", "factor", "reserve"], size: 26, step: 44,
};
const ep13s10Right = {
  x: 880, y: 130, widths: [190, 190, 190],
  header: ["actual 1998", "A − E", "% of expected"],
  rows: [
    ...ep13s10Rows.map((r) => [ep13K(r.actual), ep13K(r.diff, true), ep13P(r.pct)]),
    [ep13K(ep13Back.actual_total), ep13K(ep13Back.diff_total, true), ep13P(ep13Back.pct_total)],
  ],
  tones: ["paid", "factor", "factor"], size: 26, step: 44,
};
const ep13s10Ult = {
  x: 190, y: 130, widths: [140, 280, 280, 220, 220],
  header: ["AY", "projected, 1997", "actual ultimate", "actual − projected", "%"],
  rows: [
    ...ep13Back.ultimates.map((r) => [`${r.year}`, ep13K(r.projected), ep13K(r.actual), ep13K(r.diff, true), ep13P(r.pct)]),
    ["Total", ep13K(ep13Back.projected_total), ep13K(ep13Back.actual_ult_total), ep13K(ep13Back.ult_diff_total, true), ep13P(ep13Back.ult_pct_total)],
  ],
  tones: [null, "ultimate", "ultimate", "factor", "factor"], size: 26, step: 44,
};
const ep13s10State = { intro: null, left: null, right: null, ult: null };

/** Episode 13, scene 10: back-testing on real data. */
export const ep13Scene10 = {
  id: "ep13-s10",
  title: "Back-testing",
  kind: "film",
  setup(ctx) {
    const intro = ctx.el("g", {});
    sceneText(ctx, intro, "Illustration, as of 2026-12: CAS Loss Reserving Database, private passenger auto, one company", 120, 130, { size: 26 });
    sceneText(ctx, intro, "Cumulative paid claims, US$ thousands, known at the end of 1997. Volume-weighted factors:", 120, 180, { size: 26 });
    ep13Back.factors.forEach((f, i) => {
      const x = 120 + i * 160;
      sceneText(ctx, intro, `${f.from * 12}→${f.to * 12}`, x, 270, { size: 22 });
      sceneText(ctx, intro, ep13F(f.f), x, 315, { size: 30, tone: "factor" });
    });
    sceneText(ctx, intro, `Reserve at the end of 1997: ${ep13K(ep13Back.reserve_1997)}`, 120, 420, { size: 32, tone: "reserve" });
    ep13s10State.intro = intro;
    for (const [key, spec] of [["left", ep13s10Left], ["right", ep13s10Right], ["ult", ep13s10Ult]]) {
      const g = ctx.el("g", { style: "opacity:0" });
      ep13Table(ctx, g, spec);
      ep13s10State[key] = g;
    }
  },
  beats: [
    {
      caption: "A real back-test. Stand at the end of 1997 with real paid claims, project with the chain ladder, then compare with what the later diagonals show happened.",
      more: {
        title: "What back-testing is",
        text: [
          "Back-testing projects from an old valuation and compares the projection with the known outcome. The CAS database holds the diagonals after 1997 for exactly this: they were held back, and are used only to mark the projection.",
          "The factors are the volume-weighted ones, from the triangle as it stood at the end of 1997 and no later. Each is a column sum over a column sum, as in The Ladder, shown to four decimals; amounts are whole US$ thousands, as the data is.",
          `The chain ladder's reserve at that date was ${ep13K(ep13Back.reserve_1997)}. A real company's figures are an illustration: the company is not named.`,
        ],
      },
      run: (ctx) => ctx.wait(500),
    },
    {
      caption: `The pattern expected 1998 payments of ${ep13K(ep13Back.expected_total)} in all. For each accident year: paid to 1997 × (next factor − 1). AY1997 alone was expected to pay ${ep13K(ep13s10Rows[8].expected)}.`,
      more: {
        title: "The rounding rule on real data",
        text: [
          `AY1997 had ${ep13K(ep13s10Rows[8].latest)} paid at 12 months. The factor to 24 months is ${ep13F(ep13s10Rows[8].factor)}, so the expected 1998 payment is ${ep13K(ep13s10Rows[8].latest)} × (${ep13F(ep13s10Rows[8].factor)} − 1) = ${ep13K(ep13s10Rows[8].expected)}.`,
          "Each expected payment is computed from the factor shown, to four decimals, and rounded to a whole thousand, so a calculator gives the screen's figures. A notebook at full precision differs in the last digits of some rows.",
          "AY1988 is at 120 months, the last age in the data, and expects nothing.",
        ],
      },
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep13s10State.intro, 400);
        await sceneFadeIn(ctx, ep13s10State.left, 800);
      },
    },
    {
      caption: `The held-back 1998 diagonal: ${ep13K(ep13Back.actual_total)} actually paid. A − E = ${ep13K(ep13Back.diff_total, true)}, ${ep13P(ep13Back.pct_total)}. AY1992 is ${ep13P(ep13s10Rows[3].pct)}, but on only ${ep13K(ep13s10Rows[3].expected)} expected.`,
      more: {
        title: "Reading real A vs E",
        text: [
          `The actual payment for each year is the increase in its cumulative paid between the 1997 and 1998 diagonals. AY1997: ${ep13K(ep13s10Rows[8].actual)} against ${ep13K(ep13s10Rows[8].expected)} expected, ${ep13K(ep13s10Rows[8].diff, true)}, ${ep13P(ep13s10Rows[8].pct)}.`,
          `AY1992 shows ${ep13K(ep13s10Rows[3].actual)} against ${ep13K(ep13s10Rows[3].expected)}: ${ep13P(ep13s10Rows[3].pct)}, yet only ${ep13K(ep13s10Rows[3].diff, true)} in money, small beside AY1997's ${ep13K(ep13s10Rows[8].diff, true)}. The largest expected payments sit with the youngest years.`,
          `Over all years the pattern over-expected slightly: ${ep13K(ep13Back.diff_total, true)} is ${ep13P(ep13Back.pct_total)} of ${ep13K(ep13Back.expected_total)}. Individual years swing both ways, which is the noise a yearly check must live with.`,
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep13s10State.right, 800),
    },
    {
      caption: `Years later every year reaches 120 months. Projected ultimates total ${ep13K(ep13Back.projected_total)}; the outcome is ${ep13K(ep13Back.actual_ult_total)}: ${ep13P(ep13Back.ult_pct_total)} of the ultimate, ${ep13P(ep13Back.ult_pct_reserve)} of the 1997 reserve.`,
      more: {
        title: "Projected against actual ultimates",
        text: [
          `At lag 10 each year's paid claims are as near its ultimate as the data allows. The projections made at the end of 1997 missed by ${ep13K(ep13Back.ult_diff_total, true)} in total: ${ep13K(ep13Back.actual_ult_total)} − ${ep13K(ep13Back.projected_total)}.`,
          `Against the ultimate that is ${ep13P(ep13Back.ult_pct_total)}, but the reserve is only the unpaid part: ${ep13K(ep13Back.ult_diff_total, true)} ÷ ${ep13K(ep13Back.reserve_1997)} = ${ep13P(ep13Back.ult_pct_reserve)}. The reserve was slightly too high.`,
          `The biggest misses are the young years: AY1996 ${ep13P(ep13Back.ultimates[8].pct)} and AY1997 ${ep13P(ep13Back.ultimates[9].pct)}, and AY1992 ${ep13P(ep13Back.ultimates[4].pct)}. The actual ultimate here is the paid claims at 120 months, taken as the outcome. One back-test says how this method did on one book in one period; many such tests, across years and books, say whether it can be trusted.`,
        ],
      },
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep13s10State.left, 300);
        await sceneFadeOut(ctx, ep13s10State.right, 300);
        await sceneFadeIn(ctx, ep13s10State.ult, 800);
      },
    },
  ],
};
