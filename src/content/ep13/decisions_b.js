/**
 * decisions_b.js — episode 13's third decision: AY2023's run-off result for 2025, and whether
 * it is favourable or adverse.
 */

import { ep13X, ep13Year, ep13M, ep13S, ep13Equation } from "./ep13_world.js";
import { decisionChoice } from "../shared/decision_choice.js";
import { sceneFadeIn, sceneText } from "../shared/scene_draw.js";

const ep13d3 = ep13X.d3;
const ep13d3Gap = ep13Year(2023).diff;
const ep13d3Exp = ep13d3.paid - ep13d3Gap;
const ep13d3Left = ep13d3.opening - ep13d3Exp;
const ep13d3State = { facts: null, widget: null };

/** The three amounts of AY2023's year. */
function ep13d3Facts(ctx) {
  const g = ctx.el("g", { style: "opacity:0" });
  sceneText(ctx, g, "AY2023 in 2025, AED thousands", 200, 130, { size: 30 });
  [
    [`Reserve held at 31 December 2024`, ep13M(ep13d3.opening), "reserve"],
    [`Paid during 2025`, ep13M(ep13d3.paid), "paid"],
    [`Reserve needed at 31 December 2025 (re-projected)`, ep13M(ep13d3.closing), "reserve"],
  ].forEach(([label, value, tone], i) => {
    sceneText(ctx, g, label, 200, 200 + i * 56, { size: 28 });
    sceneText(ctx, g, value, 1100, 200 + i * 56, { size: 30, anchor: "end", tone });
  });
  sceneText(ctx, g, "Run-off = opening reserve − (paid + closing reserve)", 200, 400, { size: 28, tone: "accent" });
  return g;
}

/** Decision 3: favourable or adverse? */
export const ep13Decision3 = {
  id: "ep13-d3",
  title: "Your turn: AY2023's run-off",
  kind: "decision",
  setup(ctx) {
    ep13d3State.facts = ep13d3Facts(ctx);
    ep13d3State.widget = ctx.el("g", {});
  },
  beats: [
    {
      caption: `Take one year, AY2023. A reserve of ${ep13M(ep13d3.opening)} was held, ${ep13M(ep13d3.paid)} was paid in 2025, and the re-projection says ${ep13M(ep13d3.closing)} is still needed.`,
      run: (ctx) => sceneFadeIn(ctx, ep13d3State.facts, 700),
    },
    {
      caption: "What is AY2023's run-off result for 2025, and is it favourable or adverse?",
      run: (ctx) => decisionChoice(ctx, ep13d3State.widget, {
        prompt: "AY2023's run-off result", answer: "right",
        options: [
          { id: "flip", label: `${ep13S(-ep13d3.runoff)}: favourable`, hint: "The sign is the wrong way round. More went out, and more is still needed, than the reserve held: the reserve fell short, which is adverse." },
          { id: "nolast", label: `${ep13S(ep13d3.no_closing)}: favourable`, hint: `That is only ${ep13M(ep13d3.opening)} − ${ep13M(ep13d3.paid)}. The ${ep13M(ep13d3.closing)} still needed at the end of the year is a cost too: take it off as well.` },
          { id: "right", label: `${ep13S(ep13d3.runoff)}: adverse` },
          { id: "ave", label: `${ep13S(-ep13d3Gap)}: adverse`, hint: `That is the year's A − E on payments alone, ${ep13M(ep13d3.paid)} against the expected ${ep13M(ep13d3.paid - ep13d3Gap)}. The run-off result also counts the change in what is still needed.` },
        ],
        x: 260, y: 450, width: 520, height: 84, perRow: 2,
      }),
    },
    {
      caption: `${ep13M(ep13d3.opening)} − (${ep13M(ep13d3.paid)} + ${ep13M(ep13d3.closing)}) = ${ep13S(ep13d3.runoff)}: adverse. AY2023 cost more than the reserve held, though by a small margin.`,
      more: {
        title: "Two parts of the same gap",
        text: [
          `Opening reserve ${ep13M(ep13d3.opening)}, less ${ep13M(ep13d3.paid)} paid, less ${ep13M(ep13d3.closing)} still needed: ${ep13M(ep13d3.opening)} − ${ep13M(ep13d3.paid)} − ${ep13M(ep13d3.closing)} = ${ep13S(ep13d3.runoff)}.`,
          `The year paid ${ep13M(ep13d3.paid)} against ${ep13M(ep13d3Exp)} expected, ${ep13S(ep13d3Gap)} more. After the expected payment ${ep13M(ep13d3.opening)} − ${ep13M(ep13d3Exp)} = ${ep13M(ep13d3Left)} would have been left, yet ${ep13M(ep13d3.closing)} is needed: ${ep13S(ep13d3.closing - ep13d3Left)} more.`,
          `${ep13M(ep13d3Gap)} + ${ep13M(ep13d3.closing - ep13d3Left)} = ${ep13M(-ep13d3.runoff)}, the adverse ${ep13M(-ep13d3.runoff)}.`,
          "A negative run-off result is adverse development: the reserve fell short. A positive one is favourable development: the reserve was more than enough.",
        ],
      },
      run: (ctx) => {
        ep13d3State.widget.replaceChildren();
        return ep13Equation(ctx, [[ep13M(ep13d3.opening), "reserve"], "−", "(", [ep13M(ep13d3.paid), "paid"], "+", [ep13M(ep13d3.closing), "reserve"], ")", "=", [ep13S(ep13d3.runoff), "wrong"]], { x: 200, y: 480, size: 40 });
      },
    },
  ],
};
