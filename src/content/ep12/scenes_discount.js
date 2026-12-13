/**
 * scenes_discount.js — episode 12, scenes 2 and 3: discounting from scratch (100 at 3% for one
 * and two years, then the formula) and the showpiece, coins that slide back along a timeline
 * and shrink to their present values.
 */

import { ep12X, ep12Mid, ep12Pv, ep12Cf, ep12Rate, ep12M, ep12D, ep12Equation } from "./ep12_world.js";
import { ep12Coins } from "./ep12_coins.js";
import { sceneFadeIn, sceneText } from "../shared/scene_draw.js";

const ep12s2State = { eqs: [], notes: null };
const ep12School = ep12X.school;

/** Remove the drawn equations of a scene. @param {Object[]} eqs @returns {void} */
function ep12Clear(eqs) { eqs.splice(0).forEach((e) => e.group.remove()); }

/** Episode 12, scene 2: discounting from scratch. */
export const ep12Scene2 = {
  id: "ep12-s2",
  title: "Discounting from scratch",
  kind: "film",
  setup(ctx) {
    ep12s2State.eqs = [];
    ep12s2State.notes = ctx.el("g", { style: "opacity:0" });
    sceneText(ctx, ep12s2State.notes, "r: the yearly interest rate, 3% = 0.03", 330, 400, { size: 28 });
    sceneText(ctx, ep12s2State.notes, "t: years from today until the payment is made", 330, 450, { size: 28 });
    sceneText(ctx, ep12s2State.notes, "Σ: add up the result for every payment", 330, 500, { size: 28 });
  },
  beats: [
    {
      caption: `Money now is worth more than money later. Put ${ep12School.amount} in an account at ${ep12Rate} and in a year it is ${ep12M(ep12School.grows)}. So ${ep12M(ep12School.grows)} due in a year is worth ${ep12School.amount} today.`,
      more: {
        title: "Why a payment later is worth less",
        text: [
          `Whoever holds the money can invest it. At ${ep12Rate} a year, ${ep12School.amount} grows by 0.03 × ${ep12School.amount} = 3.00 and becomes ${ep12M(ep12School.grows)}.`,
          `The insurer is in that position: the reserve is not paid today, so the assets set aside for it keep earning. Setting aside less than the full amount is enough, provided the interest is counted. That is the idea of discounting: converting a future amount into what it is worth today.`,
        ],
      },
      run: async (ctx) => {
        ep12s2State.eqs.push(await ep12Equation(ctx, [[`${ep12School.amount}`, "paid"], "×", [ep12D(ep12School.f1), "factor"], "=", [ep12M(ep12School.grows), "reserve"]], { x: 330, y: 250, size: 44 }));
        ep12s2State.eqs.push({ group: sceneText(ctx, ctx.root, "today × (1 + r) = in one year", 330, 310, { size: 26, cls: "scene-note" }) });
      },
    },
    {
      caption: `Turn it round. ${ep12School.amount} due in one year is worth ${ep12School.amount} ÷ ${ep12D(ep12School.f1)} = ${ep12M(ep12School.pv1)} today. Due in two years it has grown twice, so divide twice: ${ep12M(ep12School.pv2)}.`,
      more: {
        title: "Dividing once, then twice",
        text: [
          `One year: ${ep12School.amount} ÷ ${ep12D(ep12School.f1)} = ${ep12M(ep12School.pv1)}. Check: ${ep12M(ep12School.pv1)} × ${ep12D(ep12School.f1)} = ${ep12M(ep12School.amount)}.`,
          `Two years: after the first year ${ep12M(ep12School.pv1)} would be ${ep12School.amount}; to have ${ep12School.amount} after the second year you need ${ep12School.amount} ÷ ${ep12D(ep12School.f1)} = ${ep12M(ep12School.pv1)} a year before, which itself must be divided by ${ep12D(ep12School.f1)}: ${ep12School.amount} ÷ ${ep12D(ep12School.f2)} = ${ep12M(ep12School.pv2)}. The factor ${ep12D(ep12School.f2)} is ${ep12D(ep12School.f1)} × ${ep12D(ep12School.f1)}: interest earns interest.`,
        ],
      },
      run: async (ctx) => {
        ep12Clear(ep12s2State.eqs);
        ep12s2State.eqs.push(await ep12Equation(ctx, [[`${ep12School.amount}`, "paid"], "÷", [ep12D(ep12School.f1), "factor"], "=", [ep12M(ep12School.pv1), "reserve"]], { x: 330, y: 250, size: 44, instant: true }));
        ep12s2State.eqs.push(await ep12Equation(ctx, [[`${ep12School.amount}`, "paid"], "÷", [ep12D(ep12School.f2), "factor"], "=", [ep12M(ep12School.pv2), "reserve"]], { x: 330, y: 330, size: 44 }));
      },
    },
    {
      caption: "Present value, PV, is what future payments are worth today: each payment divided by (1 + r) raised to t, the years until it is paid, then added up.",
      more: {
        title: "The formula, symbol by symbol",
        text: [
          `PV = Σ CF ÷ (1 + r)ᵗ. CF is a cash flow, one expected payment. r is the yearly rate (${ep12Rate} is 0.03). t is the number of years from today until that payment. The sigma Σ means: do the division for each payment, then add.`,
          `For the Tiny Triangle's three payments, ${ep12M(ep12Cf.flows["2025"])} at t = 1, ${ep12M(ep12Cf.flows["2026"])} at t = 2 and ${ep12M(ep12Cf.flows["2027"])} at t = 3, that is three divisions, by ${ep12Pv.terms.map((t) => ep12D(t.factor)).join(", ")}. The rate here is a flat ${ep12Rate} for every year; yield curves, later, let it differ by year.`,
        ],
      },
      run: async (ctx) => {
        ep12Clear(ep12s2State.eqs);
        ep12s2State.eqs.push(await ep12Equation(ctx, ["PV", "=", ["Σ", "accent"], ["CF", "reserve"], "÷", ["(1 + r)ᵗ", "factor"]], { x: 330, y: 250, size: 52 }));
        await sceneFadeIn(ctx, ep12s2State.notes, 700);
      },
    },
  ],
};

const ep12s3State = { coins: null, eqs: [] };
const ep12Terms = ep12Pv.terms;

/** One term as an equation: flow ÷ factor = pv. @param {number} i @returns {Array} */
function ep12TermPieces(i) {
  const t = ep12Terms[i];
  return [[ep12M(t.flow), "paid"], "÷", [ep12D(t.factor), "factor"], "=", [ep12M(t.pv), "reserve"]];
}

/** Episode 12, scene 3: the coins travel back to today. */
export const ep12Scene3 = {
  id: "ep12-s3",
  title: "Coins travel back to today",
  kind: "film",
  setup(ctx) {
    ep12s3State.eqs = [];
    ep12s3State.coins = ep12Coins(ctx);
    ep12s3State.coins.group.style.opacity = "0";
  },
  beats: [
    {
      caption: `The reserve as coins still to leave the insurer: ${ep12M(ep12Terms[0].flow)} by the end of 2025, ${ep12M(ep12Terms[1].flow)} by the end of 2026, ${ep12M(ep12Terms[2].flow)} by the end of 2027. Area is amount.`,
      run: (ctx) => sceneFadeIn(ctx, ep12s3State.coins.group, 900),
    },
    {
      caption: `Send the first coin back to today. It waits one year, so ${ep12M(ep12Terms[0].flow)} ÷ ${ep12D(ep12Terms[0].factor)} = ${ep12M(ep12Terms[0].pv)}: the coin shrinks.`,
      more: {
        title: "Term one: end of 2025",
        text: [
          `The valuation date is 31 December 2024, so the first payment is one year away: t = 1. The discount factor is (1 + 0.03)¹ = ${ep12D(ep12Terms[0].factor)}.`,
          `${ep12M(ep12Terms[0].flow)} ÷ ${ep12D(ep12Terms[0].factor)} = ${ep12M(ep12Terms[0].pv)}. The coin lost ${ep12M(ep12Terms[0].flow - ep12Terms[0].pv)} of its value on the way back.`,
        ],
      },
      run: async (ctx) => {
        await ep12s3State.coins.send(0);
        ep12s3State.eqs.push(await ep12Equation(ctx, ep12TermPieces(0), { x: 800, y: 665, size: 36, align: "centre" }));
      },
    },
    {
      caption: `The second coin travels two years: ${ep12M(ep12Terms[1].flow)} ÷ ${ep12D(ep12Terms[1].factor)} = ${ep12M(ep12Terms[1].pv)}. The third travels three: ${ep12M(ep12Terms[2].flow)} ÷ ${ep12D(ep12Terms[2].factor)} = ${ep12M(ep12Terms[2].pv)}. Further means smaller.`,
      more: {
        title: "Terms two and three, and the total",
        text: [
          `t = 2: (1.03)² = ${ep12D(ep12Terms[1].factor)}, so ${ep12M(ep12Terms[1].flow)} ÷ ${ep12D(ep12Terms[1].factor)} = ${ep12M(ep12Terms[1].pv)}. t = 3: (1.03)³ = ${ep12D(ep12Terms[2].factor)}, so ${ep12M(ep12Terms[2].flow)} ÷ ${ep12D(ep12Terms[2].factor)} = ${ep12M(ep12Terms[2].pv)}.`,
          `Present value = ${ep12Terms.map((t) => ep12M(t.pv)).join(" + ")} = ${ep12M(ep12Pv.pv)}. Undiscounted the reserve was ${ep12M(ep12Cf.total)}, so discounting takes off ${ep12M(ep12Pv.discount)}, the discount. The total is the sum of rounded terms, to the cent.`,
        ],
      },
      run: async (ctx) => {
        await Promise.all([ep12s3State.coins.send(1, 1700), ep12s3State.coins.send(2, 2000)]);
        ep12Clear(ep12s3State.eqs);
        ep12s3State.eqs.push(await ep12Equation(ctx, [...ep12Terms.map((t) => [ep12M(t.pv), "reserve"]).flatMap((p, i) => (i ? ["+", p] : [p])), "=", [ep12M(ep12Pv.pv), "accent"], ["(discount " + ep12M(ep12Pv.discount) + ")", "paid"]], { x: 800, y: 665, size: 36, align: "centre" }));
      },
    },
    {
      caption: `Claims are paid all year. Treat each year's payments as made mid-year, half a year earlier: the coins are nearer and bigger. Present value ${ep12M(ep12Mid.pv)}, discount ${ep12M(ep12Mid.discount)}.`,
      more: {
        title: "Mid-year timing",
        text: [
          `Payments arrive evenly through each year, so on average they fall at the middle: t = ${ep12Mid.terms.map((t) => t.t).join(", ")} instead of 1, 2, 3. The discount factors become ${ep12Mid.terms.map((t) => ep12D(t.factor)).join(", ")}.`,
          `First term: ${ep12M(ep12Mid.terms[0].flow)} ÷ ${ep12D(ep12Mid.terms[0].factor)} = ${ep12M(ep12Mid.terms[0].pv)}. All three: ${ep12Mid.terms.map((t) => ep12M(t.pv)).join(" + ")} = ${ep12M(ep12Mid.pv)}.`,
          `Mid-year is the more realistic timing, and it gives a higher present value (${ep12M(ep12Mid.pv)} against ${ep12M(ep12Pv.pv)}). The course uses year-end timing for hand work, and says so whenever it matters.`,
        ],
      },
      run: async (ctx) => {
        ep12Clear(ep12s3State.eqs);
        await Promise.all(ep12Mid.terms.map((t, i) => ep12s3State.coins.moveFuture(i, t.t, 900)));
        ep12Mid.terms.forEach((t, i) => ep12s3State.coins.setToday(i, t.pv));
        ep12s3State.eqs.push(await ep12Equation(ctx, [[ep12M(ep12Mid.terms[0].flow), "paid"], "÷", [ep12D(ep12Mid.terms[0].factor), "factor"], "=", [ep12M(ep12Mid.terms[0].pv), "reserve"], ["(t = 0.5)", "paid"]], { x: 800, y: 665, size: 36, align: "centre" }));
      },
    },
  ],
};
