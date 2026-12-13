/**
 * decisions_b.js — episode 6's third and fourth decision points: how a rise in the ELR moves
 * each method's ultimate, and which method to use for a young year and for a mature one.
 */

import { ep06T, ep06X, ep06Equation, ep06Table, ep06F, ep06M, ep06Pct, ep06ClRow, ep06BfRow, ep06EmRow, ep06Prem } from "./ep06_world.js";
import { decisionChoice } from "../shared/decision_choice.js";
import { sceneFadeIn, sceneText } from "../shared/scene_draw.js";
import { resText } from "../shared/reserving_math.js";

const ep06d3S = ep06X.shift;
const ep06d3R = ep06d3S.rows.find((r) => r.year === 2024);
const ep06d3Step = resText((ep06d3S.to_pct - ep06d3S.from_pct) / 100, 2);
const ep06d3State = { widget: null, facts: null };
const ep06d3Moves = (bf) => `ELR method +${ep06M(ep06d3R.elr)} · BF +${ep06M(bf)} · chain ladder +0.00`;

/** Decision 3: an ELR change. */
export const ep06Decision3 = {
  id: "ep06-d3",
  title: "When the ELR moves",
  kind: "decision",
  setup(ctx) {
    const g = ctx.el("g", { style: "opacity:0" });
    sceneText(ctx, g, `AY2024 at ELR ${ep06d3S.from_pct}%: chain ladder ${ep06M(ep06ClRow(2024).ultimate)} · BF ${ep06M(ep06BfRow(2024).ultimate)} · ELR method ${ep06M(ep06EmRow(2024).ultimate)}`, 160, 150, { size: 28 });
    sceneText(ctx, g, `Premium ${ep06Prem["2024"]} · percentage unpaid ${ep06F(ep06d3R.unpaid)} · Z ${ep06F(ep06d3R.z)}`, 160, 205, { size: 28, tone: "premium" });
    ep06d3State.facts = g;
    ep06d3State.widget = ctx.el("g", {});
  },
  beats: [
    {
      caption: `Suppose the ELR rises from ${ep06d3S.from_pct}% to ${ep06d3S.to_pct}%. AY2024's premium is ${ep06Prem["2024"]} and its percentage unpaid ${ep06F(ep06d3R.unpaid)}.`,
      run: (ctx) => sceneFadeIn(ctx, ep06d3State.facts, 700),
    },
    {
      caption: "How do AY2024's three ultimates move?",
      run: (ctx) => decisionChoice(ctx, ep06d3State.widget, {
        prompt: "How do AY2024's three ultimates move?", answer: "right",
        options: [
          { id: "all", label: `All three +${ep06M(ep06d3R.elr)}`, hint: "The chain ladder never uses the ELR: latest × CDF has no premium in it." },
          { id: "right", label: ep06d3Moves(ep06d3R.bf) },
          { id: "full", label: ep06d3Moves(ep06d3R.elr), hint: `BF applies the ELR only to the unpaid share, ${ep06F(ep06d3R.unpaid)}, not to the whole ultimate.` },
          { id: "z", label: ep06d3Moves(ep06d3R.wrong_z), hint: `${ep06M(ep06d3R.wrong_z)} is ${ep06F(ep06d3R.z)} × ${ep06M(ep06d3R.elr)}: the developed share. The ELR drives the unpaid share, 1 − Z.` },
        ],
        x: 260, y: 290, width: 1080, height: 64, perRow: 1,
      }),
    },
    {
      caption: `The ELR method moves one for one: ${ep06d3Step} × ${ep06Prem["2024"]} = ${ep06M(ep06d3R.elr)}. BF moves ${ep06F(ep06d3R.unpaid)} × ${ep06M(ep06d3R.elr)} = ${ep06M(ep06d3R.bf)}. The chain ladder ignores the ELR.`,
      more: {
        title: "An ELR change, every year",
        text: [
          `A rise of ${ep06d3S.to_pct - ep06d3S.from_pct} points adds ${ep06d3Step} × premium to the ELR ultimate, and the percentage unpaid of that to the BF ultimate.`,
          ...ep06d3S.rows.map((r) => `AY${r.year}: ELR method +${ep06M(r.elr)}; BF ${ep06F(r.unpaid)} × ${ep06M(r.elr)} = +${ep06M(r.bf)}; chain ladder +0.00.`),
          `Totals: ELR method +${ep06M(ep06d3S.elr_total)}, BF +${ep06M(ep06d3S.bf_total)}. The younger the year, the more the ELR moves BF; for AY2021 it does not move BF at all.`,
        ],
      },
      run: async (ctx) => {
        ep06d3State.widget.replaceChildren();
        await ep06Equation(ctx, ["ELR method:", [ep06d3Step, "premium"], "×", [`${ep06Prem["2024"]}`, "premium"], "=", [`+${ep06M(ep06d3R.elr)}`, "premium"]], { x: 160, y: 340 });
        await ep06Equation(ctx, ["BF:", [ep06F(ep06d3R.unpaid), "reserve"], "×", [ep06M(ep06d3R.elr), "premium"], "=", [`+${ep06M(ep06d3R.bf)}`, "accent"]], { x: 160, y: 430 });
        await ep06Equation(ctx, ["Chain ladder:", "no ELR in it", "=", ["+0.00", "factor"]], { x: 160, y: 520 });
      },
    },
  ],
};

const ep06d4State = { widget: null, table: null };
const ep06d4Ages = { 2021: 48, 2022: 36, 2023: 24, 2024: 12 };

/** Decision 4: which method for which year. */
export const ep06Decision4 = {
  id: "ep06-d4",
  title: "Which method for which year?",
  kind: "decision",
  setup(ctx) {
    const g = ctx.el("g", {});
    sceneText(ctx, g, "Ultimates, AED thousands", 200, 110, { size: 28 });
    const rows = ep06T.years.map((y) => [`${y}`, `${ep06d4Ages[y]}`, ep06F(ep06BfRow(y).z), ep06M(ep06ClRow(y).ultimate), ep06M(ep06BfRow(y).ultimate), ep06M(ep06EmRow(y).ultimate)]);
    ep06Table(ctx, g, {
      x: 200, y: 160, widths: [130, 160, 180, 250, 220, 240], rows, size: 28, step: 50,
      header: ["AY", "months", "Z", "chain ladder", "BF", "ELR method"], tones: [null, null, "paid", "factor", "accent", "premium"],
    });
    ep06d4State.table = g;
    ep06d4State.widget = ctx.el("g", {});
  },
  beats: [
    {
      caption: `AY2024 is 12 months old, with Z = ${ep06F(ep06BfRow(2024).z)}. Which method would you use for it?`,
      run: (ctx) => decisionChoice(ctx, ep06d4State.widget, {
        prompt: "Which method for AY2024?", answer: "bf",
        options: [
          { id: "cl", label: "Chain ladder", hint: `Its ultimate is one cell times ${ep06F(ep06ClRow(2024).cdf)}: chance in that cell is magnified.` },
          { id: "bf", label: "Bornhuetter-Ferguson" },
          { id: "elr", label: "ELR method", hint: `It ignores the ${ep06ClRow(2024).latest} already paid. BF keeps that and uses the ELR only for the rest.` },
        ],
        y: 480, width: 380,
      }),
    },
    {
      caption: `And AY2021, 48 months old, with Z = ${ep06F(ep06BfRow(2021).z)}?`,
      run: (ctx) => decisionChoice(ctx, ep06d4State.widget, {
        prompt: "Which method for AY2021?", answer: "cl",
        options: [
          { id: "cl", label: "Chain ladder" },
          { id: "elr", label: "ELR method", hint: `It keeps ${ep06M(ep06EmRow(2021).reserve)} for a year that has finished developing: the puzzle you solved.` },
          { id: "bfup", label: "BF with a higher ELR", hint: "With Z = 1 BF ignores the ELR, so raising it changes nothing; and a margin is never hidden inside an ELR." },
        ],
        y: 480, width: 380,
      }),
    },
    {
      caption: "Young years: BF, leaning on the prior. Mature years: the chain ladder, trusting the data. In between the methods converge, as the Compass showed.",
      more: {
        title: "Choosing a method by maturity",
        text: [
          `A year with no data at all yet (a year that has just begun) can only use the ELR method. A young year, like AY2024 at ${ep06Pct(ep06BfRow(2024).z, 1)} developed, is best served by BF: it keeps the ${ep06ClRow(2024).latest} paid and avoids multiplying one noisy cell by ${ep06F(ep06ClRow(2024).cdf)}.`,
          `As a year matures, Z grows and BF moves towards the chain ladder: AY2023's BF and chain-ladder ultimates, ${ep06M(ep06BfRow(2023).ultimate)} and ${ep06M(ep06ClRow(2023).ultimate)}, already nearly agree. A mature year like AY2021 should rest on its own data: the chain ladder, which BF matches when Z = 1.`,
          "Whatever you choose, say why, and show the other methods beside it: a large gap between them is information.",
        ],
      },
      run: (ctx) => { ep06d4State.widget.replaceChildren(); return ctx.wait(400); },
    },
  ],
};
