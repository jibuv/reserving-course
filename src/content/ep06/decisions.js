/**
 * decisions.js — episode 6's first two decision points: why the ELR method reserves for a
 * finished year (the planted puzzle, paid off), and computing a Bornhuetter-Ferguson reserve.
 */

import { ep06T, ep06X, ep06Equation, ep06F, ep06M, ep06Pct, ep06ClRow, ep06EmRow, ep06Prem, ep06Elr, ep06E } from "./ep06_world.js";
import { decisionChoice } from "../shared/decision_choice.js";
import { sceneFadeIn, sceneText } from "../shared/scene_draw.js";

const ep06d1Cl = ep06ClRow(2021);
const ep06d1Em = ep06EmRow(2021);
const ep06d1State = { widget: null, facts: null };

/** Draw AY2021's facts as two panels: what the data says and what the ELR method says. */
function ep06d1Facts(ctx) {
  const g = ctx.el("g", { style: "opacity:0" });
  const row = ep06T.data.paid["2021"];
  sceneText(ctx, g, "AY2021, paid, AED thousands", 200, 140, { size: 28 });
  ep06T.ages.forEach((age, j) => {
    sceneText(ctx, g, `${age} months`, 260 + j * 200, 190, { anchor: "middle", size: 22 });
    ctx.el("rect", { x: 180 + j * 200, y: 205, width: 160, height: 64, rx: 10, style: "fill:rgba(255,255,255,0.06);stroke:rgba(255,255,255,0.2)" }, g);
    sceneText(ctx, g, `${row[j]}`, 260 + j * 200, 249, { anchor: "middle", tone: "paid", size: 32 });
  });
  sceneText(ctx, g, `CDF at 48 months ${ep06F(ep06d1Cl.cdf)}: chain-ladder reserve ${ep06M(ep06d1Cl.reserve)}`, 200, 330, { size: 28, tone: "factor" });
  return g;
}

/** Decision 1: a reserve for a finished year. */
export const ep06Decision1 = {
  id: "ep06-d1",
  title: "A reserve for a finished year",
  kind: "decision",
  setup(ctx) {
    ep06d1State.facts = ep06d1Facts(ctx);
    ep06d1State.widget = ctx.el("g", {});
  },
  beats: [
    {
      caption: `AY2021 has been watched for 48 months; its CDF is ${ep06F(ep06d1Cl.cdf)}, so the chain ladder expects nothing more. Yet the ELR method gives it ${ep06M(ep06d1Em.reserve)}.`,
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep06d1State.facts, 700);
        await ep06Equation(ctx, ["ELR method:", [ep06E, "premium"], "×", [`${ep06Prem["2021"]}`, "premium"], "−", [`${ep06d1Cl.latest}`, "paid"], "=", [ep06M(ep06d1Em.reserve), "reserve"]], { x: 200, y: 420 });
      },
    },
    {
      caption: `Why does the ELR method keep ${ep06M(ep06d1Em.reserve)} for a year whose claims are fully developed?`,
      run: (ctx) => decisionChoice(ctx, ep06d1State.widget, {
        prompt: "Why does the ELR method reserve for a finished year?", answer: "ignores",
        options: [
          { id: "ignores", label: "It never looks at the paid data" },
          { id: "ibnr", label: "AY2021 has unreported claims", hint: `Its CDF is ${ep06F(ep06d1Cl.cdf)}: the triangle says nothing more is coming. The ELR method did not even ask.` },
          { id: "premium", label: `The premium of ${ep06Prem["2021"]} is wrong`, hint: `Nothing says the premium is wrong. Any premium would give a reserve that has nothing to do with the ${ep06d1Cl.latest} paid.` },
          { id: "paid", label: `The ${ep06d1Cl.latest} paid must be wrong`, hint: "Paid claims are facts, the firmest data there is. The trouble is a method that ignores them." },
        ],
        x: 260, y: 470, width: 520, height: 84, perRow: 2,
      }),
    },
    {
      caption: `The ELR method answers ${ep06M(ep06d1Em.ultimate)} whatever was paid: it ignores the ${ep06d1Cl.latest} already paid. That flaw is why Bornhuetter-Ferguson exists.`,
      more: {
        title: "Two methods, two blind spots",
        text: [
          `The ELR method's ultimate is ${ep06E} × ${ep06Prem["2021"]} = ${ep06M(ep06d1Em.ultimate)} for AY2021, whatever its claims did. Its reserve is that number minus what was paid: ${ep06M(ep06d1Em.ultimate)} − ${ep06d1Cl.latest} = ${ep06M(ep06d1Em.reserve)}. Had AY2021 paid far less or far more, the ultimate would still be ${ep06M(ep06d1Em.ultimate)}.`,
          "For an old year that is plainly wrong: four years of payments are far better evidence than a ratio chosen before the year began. AY2021's loss ratio turned out lower than 80%, and that is allowed to happen.",
          "So the chain ladder trusts only the data, which is weak for young years, and the ELR method trusts only the prior, which is wrong for old ones. Bornhuetter-Ferguson uses each where it is strong.",
        ],
      },
      run: (ctx) => {
        ep06d1State.widget.replaceChildren();
        return ep06Equation(ctx, ["ultimate", "=", [ep06E, "premium"], "×", [`${ep06Prem["2021"]}`, "premium"], "=", [ep06M(ep06d1Em.ultimate), "ultimate"], "whatever was paid"], { x: 200, y: 560 });
      },
    },
  ],
};

const ep06d2 = ep06X.d2;
const ep06d2State = { widget: null, facts: null };

/** Decision 2: AY2023's BF reserve. */
export const ep06Decision2 = {
  id: "ep06-d2",
  title: "Your turn: a BF reserve",
  kind: "decision",
  setup(ctx) {
    const g = ctx.el("g", { style: "opacity:0" });
    const facts = [
      [`Paid to date: ${ep06T.data.paid["2023"].at(-1)} at 24 months`, "paid"],
      [`CDF at 24 months: ${ep06F(ep06d2.cdf)}`, "factor"],
      [`Premium: ${ep06d2.premium}`, "premium"],
      [`ELR: ${ep06Pct(ep06Elr)}`, "premium"],
    ];
    sceneText(ctx, g, "AY2023", 300, 140, { size: 32 });
    facts.forEach(([text, tone], i) => sceneText(ctx, g, text, 300, 200 + i * 52, { size: 30, tone }));
    ep06d2State.facts = g;
    ep06d2State.widget = ctx.el("g", {});
  },
  beats: [
    {
      caption: `AY2023: ${ep06T.data.paid["2023"].at(-1)} paid at 24 months, CDF ${ep06F(ep06d2.cdf)}, premium ${ep06d2.premium}, ELR ${ep06Pct(ep06Elr)}. Work out its BF reserve.`,
      run: (ctx) => sceneFadeIn(ctx, ep06d2State.facts, 700),
    },
    {
      caption: "What is AY2023's Bornhuetter-Ferguson reserve?",
      run: (ctx) => decisionChoice(ctx, ep06d2State.widget, {
        prompt: "What is AY2023's Bornhuetter-Ferguson reserve?", answer: "right",
        options: [
          { id: "dev", label: ep06M(ep06d2.used_developed), hint: `That uses the share developed, ${ep06F(ep06d2.z)}. BF needs the share still unpaid: 1 − ${ep06F(ep06d2.z)}.` },
          { id: "right", label: ep06M(ep06d2.right) },
          { id: "prem", label: ep06M(ep06d2.no_elr), hint: `That applies the unpaid share to the premium itself. Multiply by the ELR first: ${ep06E} × ${ep06d2.premium}.` },
          { id: "cl", label: ep06M(ep06d2.cl_reserve), hint: "That is the chain-ladder reserve, latest × (CDF − 1). BF uses the ELR for the unpaid part." },
        ],
        y: 500,
      }),
    },
    {
      caption: `1 − 1 ÷ ${ep06F(ep06d2.cdf)} = ${ep06F(ep06d2.unpaid)} unpaid, times ${ep06M(ep06d2.expected)} = ${ep06M(ep06d2.right)}. Close to the chain ladder's ${ep06M(ep06d2.cl_reserve)}: at 24 months they nearly agree.`,
      more: {
        title: "AY2023's BF reserve, step by step",
        text: [
          `Share developed: 1 ÷ ${ep06F(ep06d2.cdf)} = ${ep06F(ep06d2.z)}. Percentage unpaid: 1 − ${ep06F(ep06d2.z)} = ${ep06F(ep06d2.unpaid)}.`,
          `Expected ultimate from the prior: ${ep06E} × ${ep06d2.premium} = ${ep06M(ep06d2.expected)}. BF reserve: ${ep06F(ep06d2.unpaid)} × ${ep06M(ep06d2.expected)} = ${ep06M(ep06d2.right)}.`,
          `The wrong answers: ${ep06M(ep06d2.used_developed)} is ${ep06F(ep06d2.z)} × ${ep06M(ep06d2.expected)}, the developed share instead of the unpaid one; ${ep06M(ep06d2.no_elr)} is ${ep06F(ep06d2.unpaid)} × ${ep06d2.premium}, premium without the ELR; ${ep06M(ep06d2.cl_reserve)} is the chain ladder's reserve. The ELR method would say ${ep06M(ep06d2.elr_reserve)}.`,
        ],
      },
      run: (ctx) => {
        ep06d2State.widget.replaceChildren();
        return ep06Equation(ctx, ["BF reserve", "=", [ep06F(ep06d2.unpaid), "reserve"], "×", [ep06M(ep06d2.expected), "premium"], "=", [ep06M(ep06d2.right), "reserve"]], { x: 300, y: 560 });
      },
    },
  ],
};
