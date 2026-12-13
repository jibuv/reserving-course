/**
 * decisions.js — episode 12's first two decision points: which calendar year a payment falls in
 * (the accident-year trap) and the present value of the 2026 payments.
 */

import { ep12X, ep12Pv, ep12M, ep12D, ep12Pay, ep12Equation } from "./ep12_world.js";
import { ep12Triangle } from "./scenes_flows.js";
import { decisionChoice } from "../shared/decision_choice.js";
import { sceneFadeIn, sceneText } from "../shared/scene_draw.js";

const ep12d1State = { tri: null, widget: null };
const ep12Pay24 = ep12Pay(2024, 1);

/** Decision 1: which calendar year? */
export const ep12Decision1 = {
  id: "ep12-d1",
  title: "Your turn: which calendar year?",
  kind: "decision",
  setup(ctx) {
    ep12d1State.tri = ep12Triangle(ctx, { payments: true, y: 170 });
    sceneText(ctx, ctx.root, "Valuation date: 31 December 2024", 280, 530, { size: 26, cls: "scene-note" });
    ep12d1State.widget = ctx.el("g", {});
  },
  beats: [
    {
      caption: `AY2024's payment between 12 and 24 months is ${ep12M(ep12Pay24)}. The accident year is 2024 and the age is 24 months.`,
      run: (ctx) => sceneFadeIn(ctx, ep12d1State.tri.light("cell", [2024, 1])[0], 600),
    },
    {
      caption: "In which calendar year is that payment made?",
      run: (ctx) => decisionChoice(ctx, ep12d1State.widget, {
        prompt: "In which calendar year is that payment made?", answer: "y25",
        options: [
          { id: "y24", label: "2024", hint: "That is the accident year. The valuation date is the end of 2024, so every payment still to come falls in 2025 or later." },
          { id: "y25", label: "2025" },
          { id: "y26", label: "2026", hint: "That is accident year + age ÷ 12 = 2024 + 2, with the − 1 forgotten. The payment up to 24 months is made during the second year, 2025." },
          { id: "y27", label: "2027", hint: "That is the payment up to 36 months. Up to 24 months is the second year after the start of 2024, which is 2025." },
        ],
        y: 560,
      }),
    },
    {
      caption: "2024 + 24 ÷ 12 − 1 = 2025. Placing it a year late is the classic trap, and it makes the whole reserve look further away than it is.",
      more: {
        title: "Why the trap costs money",
        text: [
          `Calendar year = accident year + age ÷ 12 − 1. For AY2024 at 24 months: 2024 + 2 − 1 = 2025.`,
          `Someone who skips the − 1 puts ${ep12M(ep12Pay24)} in 2026 and every other payment a year late as well. Discounted at 3% the whole reserve is then ${ep12M(ep12X.wrong_year.pv)} instead of ${ep12M(ep12Pv.pv)}: ${ep12M(ep12X.wrong_year.gap)} too little, from timing alone.`,
        ],
      },
      run: async (ctx) => {
        ep12d1State.widget.replaceChildren();
        await ep12Equation(ctx, ["2024", "+", "24", "÷", "12", "−", "1", "=", ["2025", "accent"]], { x: 800, y: 640, align: "centre" });
      },
    },
  ],
};

const ep12d2State = { widget: null };
const ep12D2 = ep12X.d2;

/** Decision 2: the present value of the 2026 payments. */
export const ep12Decision2 = {
  id: "ep12-d2",
  title: "Your turn: a present value",
  kind: "decision",
  setup(ctx) {
    sceneText(ctx, ctx.root, `Expected payments in 2026: ${ep12M(ep12D2.flow)}`, 800, 200, { anchor: "middle", size: 36 });
    sceneText(ctx, ctx.root, "Made at the end of 2026, two years after the valuation date.", 800, 260, { anchor: "middle", size: 28 });
    sceneText(ctx, ctx.root, "Interest rate: 3% a year, the same every year.", 800, 310, { anchor: "middle", size: 28 });
    ep12d2State.widget = ctx.el("g", {});
  },
  beats: [
    {
      caption: `The 2026 payments are ${ep12M(ep12D2.flow)}, due at the end of 2026: ${ep12D2.t} years away. What are they worth on 31 December 2024?`,
      run: (ctx) => ctx.wait(400),
    },
    {
      caption: "Which is the present value of the 2026 payments?",
      run: (ctx) => decisionChoice(ctx, ep12d2State.widget, {
        prompt: "Which is the present value of the 2026 payments?", answer: "right",
        options: [
          { id: "one", label: ep12M(ep12D2.one_year), hint: `That divides by ${ep12D(1.03)} once, as for one year. The payment is two years away: divide twice.` },
          { id: "right", label: ep12M(ep12D2.right) },
          { id: "times", label: ep12M(ep12D2.times), hint: "That multiplies by the factor. A payment in the future is worth less today, so discounting divides and the answer is smaller than the payment." },
          { id: "simple", label: ep12M(ep12D2.simple), hint: `That divides by 1 + 2 × 0.03 = ${ep12D2.simple_factor}. Interest earns interest, so the factor is 1.03 × 1.03, not 1 + 0.06.` },
        ],
        y: 560,
      }),
    },
    {
      caption: `${ep12M(ep12D2.flow)} ÷ ${ep12D(ep12D2.factor)} = ${ep12M(ep12D2.right)}. Two years, so the factor is 1.03 squared.`,
      more: {
        title: "Why the other answers are wrong",
        text: [
          `${ep12M(ep12D2.one_year)} = ${ep12M(ep12D2.flow)} ÷ 1.03 treats the payment as one year away. ${ep12M(ep12D2.times)} = ${ep12M(ep12D2.flow)} × ${ep12D(ep12D2.factor)} grows the payment instead of shrinking it.`,
          `${ep12M(ep12D2.simple)} = ${ep12M(ep12D2.flow)} ÷ ${ep12D2.simple_factor} adds the interest of the two years without letting the first year's interest earn interest. It is close, but it is not the course's rule; the correct factor is 1.03² = ${ep12D(ep12D2.factor)}.`,
        ],
      },
      run: async (ctx) => {
        ep12d2State.widget.replaceChildren();
        await ep12Equation(ctx, [[ep12M(ep12D2.flow), "paid"], "÷", [ep12D(ep12D2.factor), "factor"], "=", [ep12M(ep12D2.right), "reserve"]], { x: 800, y: 540, align: "centre" });
      },
    },
  ],
};
