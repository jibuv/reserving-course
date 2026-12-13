/**
 * decisions.js — episode 3's decision points: compute AY2022's link ratio from 24 to 36
 * months (the plant), then three "what is this pattern?" diagnoses on the illustration
 * triangle: a planted diagonal, a row out of line, and one cell out of line.
 */

import { ep03Paid, ep03Equation, ep03F, ep03Pct, ep03Lr, ep03X, ep03RatioGrid, ep03HeatLegend } from "./ep03_world.js";
import { ep03PairDraw, ep03Hidden } from "./scenes_grid.js";
import { decisionChoice } from "../shared/decision_choice.js";
import { sceneFadeIn } from "../shared/scene_draw.js";
import { resFactor } from "../shared/reserving_math.js";

const ep03d1State = { tri: null, grid: null, widget: null };
const ep03P22 = ep03Paid["2022"];

/** Decision 1: AY2022's link ratio from 24 to 36 months. */
export const ep03Decision1 = {
  id: "ep03-d1",
  title: "Your turn: AY2022, 24 to 36 months",
  kind: "decision",
  setup(ctx) {
    const drawn = ep03PairDraw(ctx, ep03Hidden);
    ep03d1State.tri = drawn.tri;
    ep03d1State.grid = drawn.grid;
    ep03d1State.widget = ctx.el("g", {});
  },
  beats: [
    {
      caption: `Your turn. AY2022 has ${ep03P22[1]} at 24 months and ${ep03P22[2]} at 36 months.`,
      run: (ctx) => Promise.all(ep03d1State.tri.light("cells", [[2022, 1], [2022, 2]], "factor").map((s) => sceneFadeIn(ctx, s, 600))),
    },
    {
      caption: "What is AY2022's link ratio from 24 to 36 months?",
      run: (ctx) => decisionChoice(ctx, ep03d1State.widget, {
        prompt: "What is AY2022's link ratio from 24 to 36 months?", answer: "right",
        options: [
          { id: "flip", label: ep03F(resFactor(ep03P22[1] / ep03P22[2])), hint: `That is earlier ÷ later, ${ep03P22[1]} ÷ ${ep03P22[2]}. A link ratio puts the later cell on top.` },
          { id: "right", label: ep03F(ep03Lr(2022, 24)) },
          { id: "y21", label: ep03F(ep03Lr(2021, 24)), hint: "That is AY2021's ratio for the same step. Use AY2022's own row." },
          { id: "skip", label: ep03F(resFactor(ep03P22[2] / ep03P22[0])), hint: `That divides by the 12-month cell, ${ep03P22[0]}. A link ratio uses neighbouring cells.` },
        ],
        y: 560,
      }),
    },
    {
      caption: `${ep03P22[2]} ÷ ${ep03P22[1]} = ${ep03F(ep03Lr(2022, 24))}: later over earlier, in the same row, neighbouring ages.`,
      more: {
        title: "Why the other answers are wrong",
        text: [
          `${ep03F(resFactor(ep03P22[1] / ep03P22[2]))} is upside down: earlier ÷ later. A link ratio below 1 would mean paid went down, which cumulative paid almost never does.`,
          `${ep03F(ep03Lr(2021, 24))} is AY2021's ratio for the same step. ${ep03F(resFactor(ep03P22[2] / ep03P22[0]))} jumps two steps, from 12 to 36 months, so it is not a ratio between neighbours.`,
          `AY2022's own step is ${ep03P22[2]} ÷ ${ep03P22[1]} = ${ep03F(ep03Lr(2022, 24))}: its paid grew by ${ep03Pct(ep03Lr(2022, 24) - 1)} in that year.`,
        ],
      },
      run: async (ctx) => {
        ep03d1State.widget.replaceChildren();
        await ep03d1State.grid.fill(2022, 1, ep03Lr(2022, 24), { places: 4, tone: "factor", ms: 700 });
        await ep03Equation(ctx, ["AY2022, 24→36:\u00A0", [`${ep03P22[2]}`, "paid"], "÷", [`${ep03P22[1]}`, "paid"], "=", [ep03F(ep03Lr(2022, 24)), "factor"]], { x: 200, y: 620, size: 40 });
      },
    },
  ],
};

/** The four readings a pattern decision offers; `hints` names each wrong one's mistake. */
function ep03PatternOptions(hints) {
  return [
    { id: "cy", label: "Calendar-year effect", hint: hints.cy },
    { id: "ay", label: "Origin-year effect", hint: hints.ay },
    { id: "dev", label: "Normal development", hint: hints.dev },
    { id: "age", label: "A trend in ages", hint: hints.age },
  ];
}

/** Draw an illustration version's heatmap, compact enough for a decision. */
function ep03DecisionGrid(ctx, version) {
  const v = ep03X[version];
  const grid = ep03RatioGrid(ctx, { years: ep03X.years, ages: ep03X.ages, ratios: v.ratios, excess: v.excess, x: 360, y: 170, cellW: 150, cellH: 58, size: 24, title: "Illustration: link ratios, shaded", unit: "brighter = that row grew faster than the slowest row in the column" });
  grid.shade();
  ep03HeatLegend(ctx, 1210, 200);
  return grid;
}

/**
 * Build a "what is this pattern?" decision on one illustration version.
 *
 * @param {{id: string, title: string, version: string, answer: string, look: string, hints: Object,
 *   reveal: string, light: function(Object, Object): Element[], more: Object}} spec The decision.
 * @returns {Object} The scene.
 */
export function ep03PatternDecision(spec) {
  const state = { grid: null, widget: null };
  return {
    id: spec.id, title: spec.title, kind: "decision",
    setup(ctx) {
      state.grid = ep03DecisionGrid(ctx, spec.version);
      state.widget = ctx.el("g", {});
    },
    beats: [
      { caption: spec.look, run: (ctx) => ctx.wait(600) },
      {
        caption: "What is this pattern most likely to be?",
        run: (ctx) => decisionChoice(ctx, state.widget, {
          prompt: "What is this pattern most likely to be?", answer: spec.answer, options: ep03PatternOptions(spec.hints), y: 580, width: 340, gap: 24,
        }),
      },
      {
        caption: spec.reveal, more: spec.more,
        run: async (ctx) => {
          state.widget.replaceChildren();
          await Promise.all(spec.light(ctx, state.grid).map((s) => sceneFadeIn(ctx, s, 700)));
        },
      },
    ],
  };
}
