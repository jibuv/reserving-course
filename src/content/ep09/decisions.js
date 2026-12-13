/**
 * decisions.js — episode 9's first two decision points: AY2024's ultimate claim count, and
 * the planted puzzle's payoff: is the rising cost per claim frequency, severity or inflation?
 */

import {
  ep09T, ep09X, ep09S, ep09RatePct, ep09Counts, ep09Ccl, ep09Triangle, ep09Equation, ep09F, ep09M, ep09P, ep09G, ep09CountRow, ep09Sev,
} from "./ep09_world.js";
import { decisionChoice } from "../shared/decision_choice.js";
import { sceneFadeIn, sceneText } from "../shared/scene_draw.js";
import { resMoney } from "../shared/reserving_math.js";

const ep09d1State = { tri: null, widget: null };
const ep09d1Row = ep09CountRow(2024);
const ep09d1Row23 = ep09CountRow(2023);
const ep09d1Latest = ep09Counts["2024"][0];
const ep09d1Wrong = (f) => ep09M(resMoney(ep09d1Latest * f));

/** Decision 1: AY2024's ultimate claim count. */
export const ep09Decision1 = {
  id: "ep09-d1",
  title: "Your turn: AY2024's ultimate count",
  kind: "decision",
  setup(ctx) {
    ep09d1State.tri = ep09Triangle(ctx, { y: 150 });
    ep09T.ages.forEach((a, j) => sceneText(ctx, ctx.root, `CDF ${ep09F(ep09Ccl.cdf[`${a}`])}`, 330 + j * 170 + 85, 486, { anchor: "middle", tone: "factor", size: 24 }));
    ep09d1State.widget = ctx.el("g", {});
  },
  beats: [
    {
      caption: `AY2024 has ${ep09d1Latest} claims reported after 12 months. How many will it have once every claim is in?`,
      run: (ctx) => sceneFadeIn(ctx, ep09d1State.tri.light("cell", [2024, 0])[0], 600),
    },
    {
      caption: "Which is AY2024's ultimate claim count?",
      run: (ctx) => decisionChoice(ctx, ep09d1State.widget, {
        prompt: "Which is AY2024's ultimate claim count?", answer: "right",
        options: [
          { id: "one", label: ep09d1Wrong(ep09Ccl.factors[0].f), hint: `That uses one factor, ${ep09F(ep09Ccl.factors[0].f)}. To reach ultimate, multiply by the CDF: every remaining factor.` },
          { id: "right", label: ep09M(ep09d1Row.ultimate) },
          { id: "age", label: ep09d1Wrong(ep09Ccl.cdf["24"]), hint: `${ep09F(ep09Ccl.cdf["24"])} is the CDF at 24 months. AY2024's latest count sits at 12 months.` },
          { id: "none", label: ep09M(ep09d1Latest), hint: `Its CDF at 12 months is ${ep09F(ep09Ccl.cdf["12"])}, not 1: some of its claims have not been reported yet.` },
        ],
        y: 560,
      }),
    },
    {
      caption: `${ep09d1Latest} × ${ep09F(ep09d1Row.cdf)} = ${ep09M(ep09d1Row.ultimate)}. With AY2023's ${ep09d1Row23.latest} × ${ep09F(ep09d1Row23.cdf)} = ${ep09M(ep09d1Row23.ultimate)}, the ultimate counts are ${ep09Ccl.rows.map((r) => ep09M(r.ultimate)).join(", ").replace(/, ([^,]+)$/, " and $1")}.`,
      more: {
        title: "Fractions of a claim",
        text: [
          `An ultimate count of ${ep09M(ep09d1Row.ultimate)} is an estimate, not a head count: the average of many possible futures, so it need not be a whole number.`,
          `The counts still to come are ${ep09Ccl.rows.map((r) => ep09M(r.reserve)).join(" + ")} = ${ep09M(ep09Ccl.total_reserve)} claims: claims that have happened but are not yet reported, pure IBNR measured in claims rather than dirhams.`,
          `The traps are the ones from The Ladder: ${ep09d1Wrong(ep09Ccl.factors[0].f)} stops after one step, ${ep09d1Wrong(ep09Ccl.cdf["24"])} uses the CDF of the wrong age.`,
        ],
      },
      run: async (ctx) => {
        ep09d1State.widget.replaceChildren();
        await ep09Equation(ctx, [[`${ep09d1Latest}`, "paper"], "×", [ep09F(ep09d1Row.cdf), "factor"], "=", [ep09M(ep09d1Row.ultimate), "ultimate"]], { x: 330, y: 600 });
      },
    },
  ],
};

const ep09d2State = { widget: null };
const ep09Freq = ep09X.frequency_pct;
const ep09Real21 = ep09S.in_2024_money["2021"];

/** Decision 2: frequency, severity or inflation. */
export const ep09Decision2 = {
  id: "ep09-d2",
  title: "Frequency, severity or inflation?",
  kind: "decision",
  setup(ctx) {
    const g = ctx.el("g", {});
    const rows = [
      ["Severity, AY2021 → AY2024", `${ep09M(ep09Sev["2021"])} → ${ep09M(ep09Sev["2024"])}  (+${ep09P(ep09S.rise_pct)})`, "ultimate"],
      ["Frequency (illustration)", `${ep09P(ep09Freq["2021"])} → ${ep09P(ep09Freq["2024"])}`, "paper"],
      [`General prices, ${ep09RatePct} a year`, `× ${ep09F(ep09G(3))} over three years`, "accent"],
    ];
    rows.forEach(([label, value, tone], i) => {
      sceneText(ctx, g, label, 250, 180 + i * 70, { size: 28 });
      sceneText(ctx, g, value.replace(/ {2}/g, "  "), 780, 180 + i * 70, { size: 30, tone });
    });
    ep09d2State.widget = ctx.el("g", {});
  },
  beats: [
    {
      caption: `The puzzle from the start: cost per claim rose from ${ep09M(ep09Sev["2021"])} to ${ep09M(ep09Sev["2024"])}. Frequency held at ${ep09P(ep09Freq["2024"])}, and prices rose ${ep09RatePct} a year.`,
      run: (ctx) => ctx.wait(500),
    },
    {
      caption: "Is this rise frequency, severity or inflation?",
      run: (ctx) => decisionChoice(ctx, ep09d2State.widget, {
        prompt: "Is this rise frequency, severity or inflation?", answer: "sev",
        options: [
          { id: "freq", label: "Frequency: more claims", hint: `Frequency stayed at ${ep09P(ep09Freq["2024"])}. And severity is cost per claim: more claims would not make each one dearer.` },
          { id: "infl", label: "Inflation alone", hint: `Check it: ${ep09M(ep09Sev["2021"])} × ${ep09F(ep09G(3))} = ${ep09M(ep09Real21)} in 2024 money, not ${ep09M(ep09Sev["2024"])}. Inflation explains part of the rise, not all.` },
          { id: "sev", label: "Severity: inflation and more" },
          { id: "noise", label: "Rounding noise", hint: `Rounding moves the second decimal only. ${ep09M(ep09Sev["2024"])} is ${ep09P(ep09S.rise_pct)} above ${ep09M(ep09Sev["2021"])}.` },
        ],
        y: 420, width: 560, perRow: 2,
      }),
    },
    {
      caption: `Severity. In 2024 money AY2021's claims cost ${ep09M(ep09Sev["2021"])} × ${ep09F(ep09G(3))} = ${ep09M(ep09Real21)} each; AY2024's cost ${ep09M(ep09Sev["2024"])}, ${ep09P(ep09S.beyond_pct)} more. Claims got dearer faster than prices.`,
      more: {
        title: "Taking the price rise out",
        text: [
          `Why three years of inflation? AY2021's claims were paid in 2021 to 2024; AY2024's will be paid in 2024 to 2027. Every payment is three years later, so it meets three more years of price rises: × ${ep09F(ep09G(3))}.`,
          `${ep09M(ep09Sev["2021"])} × ${ep09F(ep09G(3))} = ${ep09M(ep09Real21)}. Then ${ep09M(ep09Sev["2024"])} ÷ ${ep09M(ep09Real21)} = ${ep09F(ep09S.beyond)}: AY2024's claims cost ${ep09P(ep09S.beyond_pct)} more than inflation alone explains.`,
          `Three causes could sit behind the gap: claims inflation running above general prices, a change in the claims themselves (more injuries, say), or AY2024's young estimate, which rests on one cell times ${ep09F(ep09T.paid_cl.cdf["12"])}. Frequency is not one of them.`,
        ],
      },
      run: async (ctx) => {
        ep09d2State.widget.replaceChildren();
        await ep09Equation(ctx, [[ep09M(ep09Sev["2021"]), "ultimate"], "×", [ep09F(ep09G(3)), "accent"], "=", [ep09M(ep09Real21), "ultimate"]], { x: 250, y: 470 });
        await ep09Equation(ctx, [[ep09M(ep09Sev["2024"]), "ultimate"], "÷", [ep09M(ep09Real21), "ultimate"], "=", [ep09F(ep09S.beyond), "accent"]], { x: 250, y: 580 });
      },
    },
  ],
};
