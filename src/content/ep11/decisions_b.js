/**
 * decisions_b.js — episode 11's third decision: what to do with a 99.5th percentile taken from
 * only 100 simulations (the five short runs of the traps scene).
 */

import { ep11Real, ep11Sum, ep11K, ep11Pct, ep11Equation } from "./ep11_world.js";
import { ep11RunsPicture } from "./ep11_runs.js";
import { decisionChoice } from "../shared/decision_choice.js";
import { sceneFadeIn } from "../shared/scene_draw.js";

const ep11d3State = { runs: null, widget: null, eq: null };
const ep11d3Vals = ep11Real.small_runs.map((r) => r.p995);
const ep11d3Spread = Math.max(...ep11d3Vals) - Math.min(...ep11d3Vals);

/** Decision 3: a tail percentile from too few simulations. */
export const ep11Decision3 = {
  id: "ep11-d3",
  title: "A colleague's 99.5% figure",
  kind: "decision",
  setup(ctx) {
    ep11d3State.runs = ep11RunsPicture(ctx, ctx.root, 150);
    ep11d3State.widget = ctx.el("g", {});
    ep11d3State.eq = ctx.el("g", {});
  },
  beats: [
    {
      caption: "A colleague ran the bootstrap with only 100 simulations and reports its 99.5th percentile as the solvency figure. Five reruns with other seeds are shown.",
      run: (ctx) => sceneFadeIn(ctx, ep11d3State.runs, 700),
    },
    {
      caption: "What should happen to the colleague's figure?",
      run: (ctx) => decisionChoice(ctx, ep11d3State.widget, {
        prompt: "What should happen to the colleague's figure?", answer: "more",
        options: [
          { id: "quote", label: "Quote it: 100 simulations is plenty", hint: `The five runs gave figures ${ep11K(ep11d3Spread)} apart. With 100 simulations the 99.5th percentile is only the largest one, and chance decides it.` },
          { id: "more", label: "Run thousands more, then test a new seed" },
          { id: "mean", label: "Quote the mean instead: it is steadier", hint: "The mean is steadier, but it answers a different question. A 99.5% standard needs the tail, so the tail needs more simulations, not a different statistic." },
          { id: "margin", label: "Add a 5% margin to it", hint: "A margin on a noisy number is still noisy: the next seed would move it as much as the margin. Remove the noise by simulating more." },
        ],
        y: 470, perRow: 2, width: 700, height: 84, gap: 20,
      }),
    },
    {
      caption: `Run thousands more. With 100 simulations the 99.5th percentile wandered over ${ep11K(ep11d3Spread)}; with ${ep11K(ep11Real.stages[2].sims)} it is ${ep11K(ep11Real.stages[2].summary.percentiles.at(-1).value)} and with ${ep11K(ep11Sum.n)}, ${ep11K(ep11Pct(99.5))}.`,
      more: {
        title: "How many simulations?",
        text: [
          `The 99.5th percentile of 100 simulations is the largest of the 100. The five runs gave ${ep11d3Vals.map(ep11K).join(", ")}.`,
          `With ${ep11K(ep11Sum.n)} simulations the 99.5th percentile is the 9,950th smallest, with ${ep11K(ep11Sum.n - 0.995 * ep11Sum.n)} simulations above it. It is still the least steady figure of the run, so keep adding simulations until a second seed gives nearly the same value.`,
          "The mean and the middle percentiles settle with far fewer. The more extreme the percentile, the more simulations it needs.",
        ],
      },
      run: async (ctx) => {
        ep11d3State.widget.replaceChildren();
        await ep11Equation(ctx, [["100 simulations", "reserve"], "→", [`${ep11K(Math.min(...ep11d3Vals))} to ${ep11K(Math.max(...ep11d3Vals))}`, "reserve"], "·", [`${ep11K(ep11Sum.n)} simulations`, "accent"], "→", [ep11K(ep11Pct(99.5)), "accent"]], { x: 160, y: 620, size: 34, parent: ep11d3State.eq });
      },
    },
  ],
};
