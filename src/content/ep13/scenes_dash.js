/**
 * scenes_dash.js — episode 13, scenes 5 and 6, the showpiece: the check-up dashboard. The
 * year's expected payments sit as dashed bars by quarter (a stated, illustrative pattern) and
 * the actual payments fill them as each quarter closes; a panel keeps the running A − E.
 * A decision (end of June) sits between the two scenes.
 */

import { ep13Ave, ep13Q, ep13Sh, ep13M, ep13S, ep13P, ep13List } from "./ep13_world.js";
import { ep13Dashboard } from "./ep13_dashboard.js";

const ep13s5State = { dash: null };

/** Episode 13, scene 5: the first half of the year. */
export const ep13Scene5 = {
  id: "ep13-s5",
  title: "The dashboard",
  kind: "film",
  setup(ctx) {
    ep13s5State.dash = ep13Dashboard(ctx);
  },
  beats: [
    {
      caption: `Replay 2025 as it unfolded. Spread the expected ${ep13M(ep13Ave.expected)} over four quarters by a stated pattern: ${ep13List(ep13Q.map((q) => ep13Sh(q.share)))}. Dashed bars are what each quarter should bring.`,
      more: {
        title: "Where the quarterly pattern comes from",
        text: [
          `The chain ladder gives payments by calendar year, not by quarter. To watch a year as it unfolds, the year's expected payments are split by a quarterly pattern. This one is stated and illustrative: ${ep13Q.map((q) => ep13Sh(q.share)).join(", ")}, a little heavier early in the year.`,
          `Quarter 1: ${ep13Sh(ep13Q[0].share)} × ${ep13M(ep13Ave.expected)} = ${ep13M(ep13Q[0].expected)}. Quarter 2: ${ep13Sh(ep13Q[1].share)} × ${ep13M(ep13Ave.expected)} = ${ep13M(ep13Q[1].expected)}. Quarter 3: ${ep13M(ep13Q[2].expected)}. Quarter 4 takes what is left, ${ep13M(ep13Ave.expected)} − ${ep13M(ep13Q[2].cum_expected)} = ${ep13M(ep13Q[3].expected)}, which is also ${ep13Sh(ep13Q[3].share)} of the year.`,
          "In practice the pattern comes from the company's own payment history by quarter.",
        ],
      },
      run: (ctx) => ctx.wait(500),
    },
    {
      caption: `Quarter 1 closes: ${ep13M(ep13Q[0].actual)} paid against ${ep13M(ep13Q[0].expected)} expected. A − E = ${ep13S(ep13Q[0].diff)}, ${ep13P(ep13Q[0].cum_pct)} of expected so far. Slightly under.`,
      more: {
        title: "Reading the first quarter",
        text: [
          `A − E = ${ep13M(ep13Q[0].actual)} − ${ep13M(ep13Q[0].expected)} = ${ep13S(ep13Q[0].diff)}. As a share of expected: ${ep13S(ep13Q[0].diff)} ÷ ${ep13M(ep13Q[0].expected)} = ${ep13P(ep13Q[0].cum_pct)}.`,
          "One quarter is a short sample: a handful of large payments moving a week either side of the quarter end would swing it. The panel keeps a running total because the running gap is steadier than any single quarter's.",
        ],
      },
      run: (ctx) => ep13s5State.dash.fill(0),
    },
    {
      caption: `Quarter 2 brings ${ep13M(ep13Q[1].actual)} against ${ep13M(ep13Q[1].expected)}: ${ep13S(ep13Q[1].diff)}. Half way, the running A − E is ${ep13S(ep13Q[1].cum_diff)}, ${ep13P(ep13Q[1].cum_pct)} of expected so far.`,
      more: {
        title: "The running total after two quarters",
        text: [
          `Actual so far: ${ep13M(ep13Q[0].actual)} + ${ep13M(ep13Q[1].actual)} = ${ep13M(ep13Q[1].cum_actual)}. Expected so far: ${ep13M(ep13Q[0].expected)} + ${ep13M(ep13Q[1].expected)} = ${ep13M(ep13Q[1].cum_expected)}.`,
          `A − E = ${ep13M(ep13Q[1].cum_actual)} − ${ep13M(ep13Q[1].cum_expected)} = ${ep13S(ep13Q[1].cum_diff)}, and ${ep13S(ep13Q[1].cum_diff)} ÷ ${ep13M(ep13Q[1].cum_expected)} = ${ep13P(ep13Q[1].cum_pct)}.`,
        ],
      },
      run: (ctx) => ep13s5State.dash.fill(1),
    },
  ],
};

const ep13s6State = { dash: null };

/** Episode 13, scene 6: the second half of the year. */
export const ep13Scene6 = {
  id: "ep13-s6",
  title: "The year closes",
  kind: "film",
  setup(ctx) {
    ep13s6State.dash = ep13Dashboard(ctx);
    ep13s6State.dash.show(2);
  },
  beats: [
    {
      caption: `You waited. Quarter 3 brings ${ep13M(ep13Q[2].actual)} against ${ep13M(ep13Q[2].expected)}: ${ep13S(ep13Q[2].diff)}. The running A − E is ${ep13S(ep13Q[2].cum_diff)}, ${ep13P(ep13Q[2].cum_pct)} so far.`,
      more: {
        title: "Quarter 3",
        text: [
          `${ep13M(ep13Q[2].actual)} − ${ep13M(ep13Q[2].expected)} = ${ep13S(ep13Q[2].diff)}. The running totals are ${ep13M(ep13Q[2].cum_actual)} paid against ${ep13M(ep13Q[2].cum_expected)} expected, so A − E = ${ep13S(ep13Q[2].cum_diff)}, ${ep13P(ep13Q[2].cum_pct)}.`,
          `Q1 and Q3 came in below expected and Q2 above. The quarters do not push one way, which is what noise looks like.`,
        ],
      },
      run: (ctx) => ep13s6State.dash.fill(2),
    },
    {
      caption: `Quarter 4 brings ${ep13M(ep13Q[3].actual)} against ${ep13M(ep13Q[3].expected)}. The year: ${ep13M(ep13Ave.actual)} against ${ep13M(ep13Ave.expected)}, A − E = ${ep13S(ep13Ave.difference)}, ${ep13P(ep13Ave.percent)}.`,
      more: {
        title: "The year closes",
        text: [
          `Quarter 4: ${ep13M(ep13Q[3].actual)} − ${ep13M(ep13Q[3].expected)} = ${ep13S(ep13Q[3].diff)}. Over the year: ${ep13M(ep13Q[0].actual)} + ${ep13M(ep13Q[1].actual)} + ${ep13M(ep13Q[2].actual)} + ${ep13M(ep13Q[3].actual)} = ${ep13M(ep13Ave.actual)}, against ${ep13M(ep13Ave.expected)} expected.`,
          `A − E = ${ep13S(ep13Ave.difference)}, ${ep13P(ep13Ave.percent)}: the same gap as the year-end check. The quarterly amounts are an illustration; the year's ${ep13M(ep13Ave.actual)} is the figure used throughout.`,
          "About a third of a yardstick: not a signal, but a reason to keep watching. The next pages ask what the gap does to the reserve and the ultimates.",
        ],
      },
      run: (ctx) => ep13s6State.dash.fill(3),
    },
  ],
};
