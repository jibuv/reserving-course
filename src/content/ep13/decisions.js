/**
 * decisions.js — episode 13's first two decision points: compute an expected movement (AY2023's
 * payment in 2026), and the showpiece's question at the end of June: re-reserve now, or wait a
 * quarter?
 */

import { ep13T, ep13X, ep13Q, ep13Yard, ep13M, ep13F, ep13S, ep13P, ep13Pc, ep13R, ep13Equation } from "./ep13_world.js";
import { decisionChoice } from "../shared/decision_choice.js";
import { sceneFadeIn, sceneText } from "../shared/scene_draw.js";

const ep13d1 = ep13X.d1;
const ep13d1Row = ep13T.projected_paid["2023"];
const ep13d1State = { facts: null, widget: null };

/** AY2023's row, observed then projected, with the 36→48 factor. */
function ep13d1Facts(ctx) {
  const g = ctx.el("g", { style: "opacity:0" });
  sceneText(ctx, g, "AY2023, paid, AED thousands: observed, then projected", 200, 130, { size: 28 });
  ep13T.ages.forEach((age, j) => {
    const x = 200 + j * 220;
    const projected = j >= ep13T.data.paid["2023"].length;
    sceneText(ctx, g, `${age} months`, x + 90, 185, { anchor: "middle", size: 22 });
    ctx.el("rect", { x, y: 200, width: 180, height: 66, rx: 10, style: projected ? "fill:none;stroke:var(--tone-ultimate);stroke-width:3" : "fill:rgba(255,255,255,0.06);stroke:rgba(255,255,255,0.2)" }, g);
    sceneText(ctx, g, projected ? ep13M(ep13d1Row[j]) : `${ep13d1Row[j]}`, x + 90, 245, { anchor: "middle", size: 30, tone: projected ? "ultimate" : "paid" });
  });
  sceneText(ctx, g, `2025: 24 → 36 months · 2026: 36 → 48 months · factor 36→48 = ${ep13F(ep13d1.factor)}`, 200, 330, { size: 26, tone: "factor" });
  return g;
}

/** Decision 1: an expected movement for 2026. */
export const ep13Decision1 = {
  id: "ep13-d1",
  title: "Your turn: an expected movement",
  kind: "decision",
  setup(ctx) {
    ep13d1State.facts = ep13d1Facts(ctx);
    ep13d1State.widget = ctx.el("g", {});
  },
  beats: [
    {
      caption: `Next year's check needs next year's expectation. AY2023 is projected to reach ${ep13M(ep13d1.cell)} at 36 months, then step to 48 months in 2026.`,
      run: (ctx) => sceneFadeIn(ctx, ep13d1State.facts, 700),
    },
    {
      caption: "How much is AY2023 expected to pay in 2026?",
      run: (ctx) => decisionChoice(ctx, ep13d1State.widget, {
        prompt: "AY2023's expected payment in 2026", answer: "right",
        options: [
          { id: "ult", label: ep13M(ep13d1.wrong_ultimate), hint: `That multiplies the ultimate, ${ep13M(ep13d1.ultimate)}. The step starts from where the year will be at 36 months, ${ep13M(ep13d1.cell)}.` },
          { id: "right", label: ep13M(ep13d1.right) },
          { id: "y25", label: ep13M(ep13d1.wrong_2025), hint: "That is 2025's step, from 24 to 36 months. In 2026 the year moves from 36 to 48 months." },
          { id: "res", label: ep13M(ep13d1.wrong_reserve), hint: "That is AY2023's whole reserve, every future step. One year's check needs one step." },
        ],
        y: 440,
      }),
    },
    {
      caption: `${ep13M(ep13d1.cell)} × (${ep13F(ep13d1.factor)} − 1) = ${ep13M(ep13d1.right)}: exactly AY2023's share of the 2026 cash flow. Every year's check uses the step that year takes.`,
      more: {
        title: "AY2023's expected movements, step by step",
        text: [
          `In 2025 AY2023 moves from 24 to 36 months: ${ep13d1.from_cell} × (${ep13F(ep13T.paid_cl.factors[1].f)} − 1) = ${ep13M(ep13d1.wrong_2025)}. That takes it to ${ep13M(ep13d1.cell)}.`,
          `In 2026 it moves from 36 to 48 months: ${ep13M(ep13d1.cell)} × (${ep13F(ep13d1.factor)} − 1) = ${ep13M(ep13d1.right)}. The two steps add to ${ep13M(ep13d1.wrong_2025)} + ${ep13M(ep13d1.right)} = ${ep13M(ep13d1.wrong_reserve)}, its whole reserve.`,
          `Multiplying the ultimate, ${ep13M(ep13d1.ultimate)} × ${ep13F(ep13d1.factor - 1)} = ${ep13M(ep13d1.wrong_ultimate)}, applies the factor to a value the year has not reached when the step begins.`,
          "Once 2025's actual payments are in, the 2026 expectation is usually recomputed from the new latest value, not from the old projection: the check should start from what is known.",
        ],
      },
      run: (ctx) => {
        ep13d1State.widget.replaceChildren();
        return ep13Equation(ctx, ["2026:", [ep13M(ep13d1.cell), "ultimate"], "×", "(", [ep13F(ep13d1.factor), "factor"], "−", "1", ")", "=", [ep13M(ep13d1.right), "reserve"]], { x: 200, y: 470 });
      },
    },
  ],
};

const ep13d2Half = ep13Q[1];
const ep13d2State = { facts: null, widget: null };

/** The half-year facts as a short list. */
function ep13d2Facts(ctx) {
  const g = ctx.el("g", { style: "opacity:0" });
  sceneText(ctx, g, "30 June 2025, AED thousands", 200, 130, { size: 30 });
  const lines = [
    [`Q1: A − E ${ep13S(ep13Q[0].diff)}`, "paid"],
    [`Q2: A − E ${ep13S(ep13Q[1].diff)}`, "paid"],
    [`So far: ${ep13M(ep13d2Half.cum_actual)} against ${ep13M(ep13d2Half.cum_expected)}, A − E ${ep13S(ep13d2Half.cum_diff)} (${ep13P(ep13d2Half.cum_pct)})`, "factor"],
    [`Yardstick for the whole year: ${ep13M(ep13Yard.rough)}; ${ep13S(ep13d2Half.cum_diff)} is ${ep13R(ep13Yard.ratio_half)} of it`, "accent"],
  ];
  lines.forEach(([text, tone], i) => sceneText(ctx, g, text, 200, 190 + i * 52, { size: 28, tone }));
  return g;
}

/** Decision 2: re-reserve now, or wait a quarter? */
export const ep13Decision2 = {
  id: "ep13-d2",
  title: "Re-reserve now, or wait a quarter?",
  kind: "decision",
  setup(ctx) {
    ep13d2State.facts = ep13d2Facts(ctx);
    ep13d2State.widget = ctx.el("g", {});
  },
  beats: [
    {
      caption: `End of June. Two quarters in, A − E is ${ep13S(ep13d2Half.cum_diff)}, ${ep13P(ep13d2Half.cum_pct)} of what was expected so far: one quarter below, one above. Your manager asks what to do.`,
      run: (ctx) => sceneFadeIn(ctx, ep13d2State.facts, 700),
    },
    {
      caption: "Re-reserve now, or wait a quarter?",
      run: (ctx) => decisionChoice(ctx, ep13d2State.widget, {
        prompt: "Re-reserve now, or wait a quarter?", answer: "wait",
        options: [
          { id: "now", label: `Re-reserve now: ${ep13P(ep13d2Half.cum_pct)} is too much`, hint: `A percentage of half a year's payments swings easily. ${ep13S(ep13d2Half.cum_diff)} is ${ep13R(ep13Yard.ratio_half)} of one yardstick, and Q1 went the other way.` },
          { id: "wait", label: "Wait a quarter; note the gap" },
          { id: "factors", label: `Raise every factor by ${ep13Pc(ep13d2Half.cum_pct)} at once`, hint: "That changes the whole pattern on two quarters of noise, and would raise every future year's reserve with it." },
          { id: "release", label: "Release reserve: Q1 came in low", hint: `Q1's ${ep13S(ep13Q[0].diff)} is smaller noise still, and the half year as a whole is above expected, not below.` },
        ],
        x: 260, y: 430, width: 520, height: 84, perRow: 2,
      }),
    },
    {
      caption: "Wait, and watch. Reacting to one quarter's noise is the classic trap: a reserve that jumps every quarter is less reliable, not more. Act if the gap grows or persists.",
      more: {
        title: "Why waiting is the right call here",
        text: [
          `The half-year gap, ${ep13S(ep13d2Half.cum_diff)}, is ${ep13R(ep13Yard.ratio_half)} of the yardstick for a whole year, ${ep13M(ep13Yard.rough)}. Half a year of payments is, if anything, less predictable relative to its size, so the gap is well inside ordinary noise.`,
          `The quarters also disagree: Q1 ${ep13S(ep13Q[0].diff)}, Q2 ${ep13S(ep13Q[1].diff)}. A real change in the pattern, such as claims being paid faster, tends to push every quarter the same way.`,
          "Waiting is not ignoring. Record the gap and its likely causes (a few large payments? a faster claims team?), ask the claims department, and set a trigger: re-reserve if the gap passes about two yardsticks or keeps one sign for several quarters.",
        ],
      },
      run: () => { ep13d2State.widget.replaceChildren(); },
    },
  ],
};
