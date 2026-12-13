/**
 * decisions_b.js — episode 12's third decision: which basis does this report need,
 * undiscounted, discounted, or discounted with a margin? Two reports, two answers.
 */

import { ep12Rate, ep12Lic, ep12Pv, ep12Ulae, ep12Ra, ep12Cf, ep12M, ep12Equation } from "./ep12_world.js";
import { decisionChoice } from "../shared/decision_choice.js";
import { sceneText } from "../shared/scene_draw.js";

const ep12d3State = { widget: null };
const ep12Basis = [
  { id: "und", label: "Undiscounted" },
  { id: "disc", label: "Discounted" },
  { id: "margin", label: "Discounted, with margin" },
];

/** Decision 3: which basis does this report need? */
export const ep12Decision3 = {
  id: "ep12-d3",
  title: "Which basis does this report need?",
  kind: "decision",
  setup(ctx) {
    sceneText(ctx, ctx.root, `The same reserve: claims ${ep12M(ep12Cf.total)}, ULAE ${ep12M(ep12Ulae.reserve)}, undiscounted.`, 800, 200, { anchor: "middle", size: 32 });
    sceneText(ctx, ctx.root, `Discounted at ${ep12Rate} the best estimate is ${ep12M(ep12Lic.best_estimate)}; with a risk adjustment, ${ep12M(ep12Lic.total)}.`, 800, 260, { anchor: "middle", size: 32 });
    ep12d3State.widget = ctx.el("g", {});
  },
  beats: [
    {
      caption: "Two reports are due. The first is the claims development table in the notes to the accounts: actual claims against earlier estimates.",
      run: (ctx) => ctx.wait(400),
    },
    {
      caption: "Which basis does the claims development table need?",
      run: (ctx) => decisionChoice(ctx, ep12d3State.widget, {
        prompt: "Which basis does the claims development table need?", answer: "und", width: 400, y: 460,
        options: ep12Basis.map((o) => ({
          ...o,
          hint: o.id === "disc"
            ? "IFRS 17 asks for actual claims compared with previous estimates of the undiscounted amount. Discounting would mix the passing of time into the comparison."
            : o.id === "margin"
              ? "The table compares claims, not compensation for risk. Margins and discounting both stay out; only the undiscounted amounts are compared."
              : undefined,
        })),
      }),
    },
    {
      caption: "Undiscounted: that is what the table compares. The second report is the balance sheet's liability for incurred claims.",
      run: async (ctx) => {
        ep12d3State.widget.replaceChildren();
        await ctx.wait(500);
      },
    },
    {
      caption: "Which basis does the balance sheet liability for incurred claims need?",
      run: (ctx) => decisionChoice(ctx, ep12d3State.widget, {
        prompt: "Which basis does the balance sheet liability need?", answer: "margin", width: 400, y: 460,
        options: ep12Basis.map((o) => ({
          ...o,
          hint: o.id === "und"
            ? `IFRS 17 asks for the time value of money to be reflected, here a discount of ${ep12M(ep12Pv.discount)} on the claims. Undiscounted is the answer for the development table, not for the liability.`
            : o.id === "disc"
              ? `That is the best estimate, ${ep12M(ep12Lic.best_estimate)}. IFRS 17 adds a risk adjustment for non-financial risk, ${ep12M(ep12Ra.ra)} in this illustration.`
              : undefined,
        })),
      }),
    },
    {
      caption: `Discounted, with margin: ${ep12M(ep12Pv.pv)} + ${ep12M(ep12Ulae.pv)} + ${ep12M(ep12Ra.ra)} = ${ep12M(ep12Lic.total)}. Name the basis on every report.`,
      more: {
        title: "Two reports, two bases",
        text: [
          `The development table keeps the undiscounted amounts (${ep12M(ep12Lic.undiscounted_total)} for this reserve with expenses) so that readers see the estimates move without the effect of time. The liability in the accounts reflects the time value of money and the risk: ${ep12M(ep12Lic.total)}.`,
          "Discounting a reserve where the framework wants undiscounted amounts, or leaving it undiscounted where it must be discounted, is the first trap of this episode. A third check is that expenses are in: the ULAE of " + ep12M(ep12Ulae.reserve) + " is in both numbers here.",
        ],
      },
      run: async (ctx) => {
        ep12d3State.widget.replaceChildren();
        await ep12Equation(ctx, [[ep12M(ep12Pv.pv), "paid"], "+", [ep12M(ep12Ulae.pv), "case"], "+", [ep12M(ep12Ra.ra), "reserve"], "=", [ep12M(ep12Lic.total), "accent"]], { x: 800, y: 540, size: 44, align: "centre" });
      },
    },
  ],
};
