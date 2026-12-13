/**
 * capstone_decisions.js — the capstone's two decisions: what a negative incurred IBNR means,
 * and which method to trust for the youngest accident year.
 */

import { capE, capK, capF, capPct } from "./capstone_world.js";
import { decisionChoice } from "../shared/decision_choice.js";
import { sceneText } from "../shared/scene_draw.js";

const capD1 = { w: null };
export const capDecision1 = {
  id: "capstone-d1", title: "A negative IBNR", kind: "decision",
  setup(ctx) {
    sceneText(ctx, ctx.root, `Case reserves: ${capK(capE.case_total)}`, 800, 200, { anchor: "middle", size: 34, tone: "case" });
    sceneText(ctx, ctx.root, `Incurred chain-ladder IBNR: ${capK(capE.incurred_cl.total)}`, 800, 260, { anchor: "middle", size: 34, tone: "ibnr" });
    sceneText(ctx, ctx.root, `Paid chain-ladder reserve: ${capK(capE.paid_cl.total)}`, 800, 320, { anchor: "middle", size: 34, tone: "reserve" });
    capD1.w = ctx.el("g", {});
  },
  beats: [
    { caption: "The incurred chain ladder says incurred will fall: past incurred estimates have come down as claims settled.", run: (ctx) => ctx.wait(400) },
    {
      caption: "What does a negative IBNR most likely tell you here?",
      run: (ctx) => decisionChoice(ctx, capD1.w, {
        prompt: "What does a negative IBNR most likely tell you here?", answer: "adequate", y: 470, width: 440, perRow: 3,
        options: [
          { id: "adequate", label: "Case reserves are more than enough" },
          { id: "error", label: "A data error", hint: "The data checks passed. Look at what incurred does over time: it falls as claims settle." },
          { id: "salvage", label: "Big recoveries are due", hint: "Recoveries would show in paid too. Here incurred falls because case estimates were cautious." },
        ],
      }),
    },
    { caption: `Case reserves of ${capK(capE.case_total)} exceed the paid view of what is left, ${capK(capE.paid_cl.total)}: the claims handlers estimate cautiously. Keep it in the memo.`, run: () => capD1.w.replaceChildren() },
  ],
};

const capD2 = { w: null };
const capR97 = capE.paid_cl.rows.find((r) => r.year === 1997);
const capB97 = capE.bf.rows.find((r) => r.year === 1997);
export const capDecision2 = {
  id: "capstone-d2", title: "The youngest year", kind: "decision",
  setup(ctx) {
    sceneText(ctx, ctx.root, `1997: paid ${capK(capR97.latest)} at 12 months, CDF ${capF(capR97.cdf)}`, 800, 200, { anchor: "middle", size: 32 });
    sceneText(ctx, ctx.root, `Chain ladder reserve ${capK(capR97.reserve)}  ·  BF reserve ${capK(capB97.reserve)}`, 800, 260, { anchor: "middle", size: 32, tone: "factor" });
    capD2.w = ctx.el("g", {});
  },
  beats: [
    {
      caption: "Which method would you rely on for the 1997 accident year?",
      run: (ctx) => decisionChoice(ctx, capD2.w, {
        prompt: "Which method for 1997?", answer: "bf", y: 470, width: 440, perRow: 3,
        options: [
          { id: "bf", label: "Bornhuetter-Ferguson" },
          { id: "cl", label: "Chain ladder", hint: `The chain ladder multiplies one young cell by ${capF(capR97.cdf)}: its noise is magnified almost threefold.` },
          { id: "elr", label: "ELR method alone", hint: "The ELR method ignores the year's own payments entirely; BF keeps them and uses the prior only for the rest." },
        ],
      }),
    },
    { caption: `BF: only ${capPct(1 / capR97.cdf)} of 1997 is paid, so the prior should carry the rest. The memo uses the chain ladder to 1994 and BF from 1995.`, run: () => capD2.w.replaceChildren() },
  ],
};
