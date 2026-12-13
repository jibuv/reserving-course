/**
 * decisions_b.js — episode 9's decisions 3 and 4, the two inflation traps: indexing a payment
 * by its accident year instead of its payment year, and counting inflation twice by inflating
 * the plain chain ladder's future payments.
 */

import { ep09T, ep09X, ep09D, ep09Triangle, ep09Equation, ep09F, ep09M, ep09G, ep09RatePct, ep09List } from "./ep09_world.js";
import { decisionChoice } from "../shared/decision_choice.js";
import { sceneFadeIn, sceneText } from "../shared/scene_draw.js";
import { resMoney } from "../shared/reserving_math.js";

const ep09One = ep09X.one_cell;
const ep09d3State = { tri: null, widget: null };
const ep09d3Div = resMoney(ep09One.amount / ep09One.right);

/** Decision 3: which year's money. */
export const ep09Decision3 = {
  id: "ep09-d3",
  title: "Which year's money?",
  kind: "decision",
  setup(ctx) {
    ep09d3State.tri = ep09Triangle(ctx, { y: 150, values: ep09T.incremental_paid, tone: "paid", title: "Paid claims, incremental", unit: "AED thousands" });
    [2021, 2022, 2023, 2024].forEach((cy, i) => sceneText(ctx, ctx.root, `paid in ${cy}: × ${ep09F(ep09D.to_base[`${cy}`])}`, 1130, 200 + i * 56, { size: 26, tone: "accent" }));
    ep09d3State.widget = ctx.el("g", {});
  },
  beats: [
    {
      caption: `AY${ep09One.year} paid ${ep09One.amount} between 12 and 24 months. Restate it in 2024 money.`,
      run: (ctx) => sceneFadeIn(ctx, ep09d3State.tri.light("cell", [ep09One.year, 1], "accent", 0.35)[0], 600),
    },
    {
      caption: `Which calculation restates AY${ep09One.year}'s ${ep09One.amount} in 2024 money?`,
      run: (ctx) => decisionChoice(ctx, ep09d3State.widget, {
        prompt: `Which calculation restates AY${ep09One.year}'s ${ep09One.amount} in 2024 money?`, answer: "right",
        options: [
          { id: "ay", label: `${ep09One.amount} × ${ep09F(ep09One.wrong)} = ${ep09M(ep09One.wrong_result)}`, hint: `${ep09F(ep09One.wrong)} is two years of inflation, counted from the accident year ${ep09One.year}. The payment was made in ${ep09One.pay_year}, one year before 2024.` },
          { id: "right", label: `${ep09One.amount} × ${ep09F(ep09One.right)} = ${ep09M(ep09One.result)}` },
          { id: "none", label: `${ep09One.amount} × ${ep09F(ep09G(0))} = ${ep09M(ep09One.amount)}`, hint: `That treats it as paid in 2024. The cell sits on the ${ep09One.pay_year} diagonal.` },
          { id: "div", label: `${ep09One.amount} ÷ ${ep09F(ep09One.right)} = ${ep09M(ep09d3Div)}`, hint: `Dividing moves it back to ${ep09One.pay_year - 1} money. To bring a ${ep09One.pay_year} payment up to 2024 prices, multiply.` },
        ],
        y: 490, height: 76, width: 640, perRow: 2,
      }),
    },
    {
      caption: `${ep09One.amount} × ${ep09F(ep09One.right)} = ${ep09M(ep09One.result)}. It was paid in ${ep09One.pay_year}, so it needs one year of inflation. Index by payment year, never by accident year.`,
      more: {
        title: "The accident-year trap",
        text: [
          `The tempting slip is to give every cell in a row its accident year's factor: AY${ep09One.year}'s cells would all get × ${ep09F(ep09One.wrong)}, giving ${ep09M(ep09One.wrong_result)} here instead of ${ep09M(ep09One.result)}.`,
          "In the first column the two rules agree, because a 12-month payment is made in the accident year itself. One column further right they differ by a year, two columns right by two years. So the slip is invisible on the young cells and grows on the old ones.",
          "Inflation acts on money when it is paid. Read the diagonal, not the row.",
        ],
      },
      run: async (ctx) => {
        ep09d3State.widget.replaceChildren();
        await ep09Equation(ctx, [[`${ep09One.amount}`, "paid"], "×", [ep09F(ep09One.right), "accent"], "=", [ep09M(ep09One.result), "paid"]], { x: 330, y: 560 });
      },
    },
  ],
};

const ep09d4State = { widget: null };
const ep09Cy = Object.keys(ep09D.plain_flows);

/** Decision 4: inflation counted twice. */
export const ep09Decision4 = {
  id: "ep09-d4",
  title: "Inflation counted twice",
  kind: "decision",
  setup(ctx) {
    const g = ctx.el("g", {});
    sceneText(ctx, g, "A colleague's working, AED thousands", 200, 120, { size: 28 });
    sceneText(ctx, g, `Plain chain ladder's future payments, then ${ep09RatePct} a year added`, 200, 160, { size: 22 });
    ep09Cy.forEach((cy, i) => {
      sceneText(ctx, g, `${cy}: ${ep09M(ep09D.plain_flows[cy])} × ${ep09F(ep09D.reinflate[cy])} = ${ep09M(ep09D.twice_by_cy[cy])}`, 200, 215 + i * 48, { size: 28, tone: "reserve" });
    });
    sceneText(ctx, g, `Total: ${ep09M(ep09D.twice_total)}`, 200, 215 + ep09Cy.length * 48 + 6, { size: 30, tone: "reserve" });
    ep09d4State.widget = ctx.el("g", {});
  },
  beats: [
    {
      caption: `A colleague takes the plain chain ladder's future payments, ${ep09List(ep09Cy.map((cy) => ep09M(ep09D.plain_flows[cy])))}, and adds ${ep09RatePct} a year on top: ${ep09M(ep09D.twice_total)} in all.`,
      run: (ctx) => ctx.wait(500),
    },
    {
      caption: `What is wrong with ${ep09M(ep09D.twice_total)}?`,
      run: (ctx) => decisionChoice(ctx, ep09d4State.widget, {
        prompt: `What is wrong with ${ep09M(ep09D.twice_total)}?`, answer: "twice",
        options: [
          { id: "ay", label: "It should use accident years", hint: "Payment year is the right clock for inflation. The trouble is that these payments already carry it." },
          { id: "twice", label: "Inflation is counted twice" },
          { id: "fine", label: "Nothing: it is prudent", hint: "Only amounts in one year's money need re-inflating. The plain factors were measured on payments that already rose with prices." },
          { id: "rate", label: "The rate is too low", hint: "Any rate added here sits on top of the inflation already inside the plain factors. Changing it does not fix the double count." },
        ],
        y: 440, width: 560, perRow: 2,
      }),
    },
    {
      caption: `Counted twice. The plain factors were measured on payments that already rose with prices, so ${ep09M(ep09D.plain_total)} includes inflation. Re-inflate only what you deflated.`,
      more: {
        title: "Inflation is already in the factors",
        text: [
          "The plain chain ladder learns its factors from payments made at their own prices. Payments made later were made at higher prices, so the growth from one age to the next includes the price rise. Projecting with those factors carries the past rate of inflation into the future.",
          `Adding ${ep09RatePct} a year on top counts it again: ${ep09M(ep09D.twice_total)} − ${ep09M(ep09D.plain_total)} = ${ep09M(ep09D.twice_extra)} of extra reserve with no reason behind it.`,
          `Two clean routes: the plain chain ladder as it stands (${ep09M(ep09D.plain_total)}), or deflate, project and re-inflate (${ep09M(ep09D.total)}). The second is worth the work when future inflation is expected to differ from the past.`,
        ],
      },
      run: async (ctx) => {
        ep09d4State.widget.replaceChildren();
        await ep09Equation(ctx, [[ep09M(ep09D.twice_total), "reserve"], "−", [ep09M(ep09D.plain_total), "reserve"], "=", [ep09M(ep09D.twice_extra), "wrong"]], { x: 200, y: 520 });
      },
    },
  ],
};
