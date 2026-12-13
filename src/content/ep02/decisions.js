/**
 * decisions.js — episode 2's first two decision points: choose the cell for one payment on
 * the grid itself (each wrong cell is a named trap: underwriting year, report year, payment
 * year as the row, age counted from the accident date), then drag three cards to their cells
 * or to the tray for rows after the valuation date.
 */

import { ep02L, ep02Row, ep02Date, ep02M, ep02Card, ep02Triangle, ep02Equation, ep02Ages, ep02Years } from "./ep02_world.js";
import { sceneFadeIn } from "../shared/scene_draw.js";

/**
 * Ask a choice whose options sit on given places (here: cells of the grid); a wrong pick
 * shows its own hint, waits, and asks again.
 *
 * @param {Object} ctx Scene context.
 * @param {Element} root An empty group for the widget.
 * @param {{prompt: string, answer: string, options: {id: string, label: string, x: number, y: number, width: number, height: number, hint?: string}[]}} spec The decision.
 * @returns {Promise<number>} How many tries it took.
 */
export async function ep02PlacedChoice(ctx, root, spec) {
  const options = spec.options.map(({ id, label, x, y, width, height }) => ({ id, label, x, y, width, height }));
  for (let tries = 1; ; tries += 1) {
    root.replaceChildren();
    const chosen = await ctx.ask({ type: "choice", root, prompt: spec.prompt, options, answer: spec.answer });
    if (chosen === spec.answer) return tries;
    ctx.hint((spec.options.find((o) => o.id === chosen) || {}).hint || "Not quite. Look again.", 4500);
    await ctx.wait(4500);
  }
}

const ep02d1Ex = ep02L.cell_example;
const ep02d1Row = ep02Row(ep02d1Ex.id);
const ep02d1Wrong = Math.ceil(ep02d1Ex.months_from_accident / 12) * 12;
const ep02d1Nth = ["first", "second", "third", "fourth"][ep02d1Ex.cy - ep02d1Ex.ay];
const ep02d1State = { tri: null, card: null, widget: null };

/** The options: the right cell and one cell per trap. */
function ep02d1Options(tri) {
  const at = (year, age) => {
    const c = tri.cell(year, ep02Ages.indexOf(age));
    return { x: c.x + 8, y: c.y + 8, width: tri.geometry.cellW - 16, height: tri.geometry.cellH - 16, label: `${year} · ${age}` };
  };
  return [
    { id: "right", ...at(ep02d1Ex.ay, ep02d1Ex.age) },
    { id: "uy", ...at(ep02d1Ex.uy, 12 * (ep02d1Ex.cy - ep02d1Ex.uy + 1)), hint: `${ep02d1Ex.uy} is the year the policy was written: its underwriting year. This triangle's rows are accident years.` },
    { id: "ry", ...at(ep02d1Ex.ry, 12 * (ep02d1Ex.cy - ep02d1Ex.ry + 1)), hint: `${ep02d1Ex.ry} is the year it was reported: its report year. The row is the accident year, ${ep02d1Ex.ay}.` },
    { id: "age", ...at(ep02d1Ex.ay, ep02d1Wrong), hint: `That counts ${ep02d1Ex.months_from_accident} months from the accident date. Age counts from 1 January ${ep02d1Ex.ay}: ${ep02d1Ex.months_from_ay_start} months, in the block ending at ${ep02d1Ex.age}.` },
    { id: "cy", ...at(ep02d1Ex.cy, 12), hint: `${ep02d1Ex.cy} is when the money moved. The payment date sets the age, not the row: the row is the accident year.` },
  ];
}

/** Decision 1: which cell does this payment go in? */
export const ep02Decision1 = {
  id: "ep02-d1",
  title: "Which cell does this payment go in?",
  kind: "decision",
  setup(ctx) {
    ep02d1State.tri = ep02Triangle(ctx, { values: {}, title: "Paid claims, incremental", x: 300, y: 200, cellW: 190 });
    ep02d1State.card = ep02Card(ctx, ctx.root, ep02d1Row, 1130, 215, { policy: true, title: `New card: claim ${ep02d1Row.claim}` });
    ep02d1State.card.style.opacity = "0";
    ep02d1State.widget = ctx.el("g", {});
  },
  beats: [
    {
      caption: `A card arrives: claim ${ep02d1Row.claim} paid ${ep02M(ep02d1Row.paid)} on ${ep02Date(ep02d1Row.paid_on)}. Its accident was on ${ep02Date(ep02d1Row.accident)}; it was reported on ${ep02Date(ep02d1Row.report)}.`,
      run: (ctx) => sceneFadeIn(ctx, ep02d1State.card, 700),
    },
    {
      caption: "Which cell does this payment go in? Pick on the grid: the row is an accident year, the column an age.",
      run: (ctx) => ep02PlacedChoice(ctx, ep02d1State.widget, {
        prompt: "Which cell does this payment go in?", answer: "right", options: ep02d1Options(ep02d1State.tri),
      }),
    },
    {
      caption: `Row ${ep02d1Ex.ay}, the accident year. Column ${ep02d1Ex.age}: ${ep02Date(ep02d1Row.paid_on)} is in the ${ep02d1Nth} calendar year counted from 1 January ${ep02d1Ex.ay}.`,
      more: {
        title: "Why each other cell is wrong",
        text: [
          `${ep02d1Ex.uy} · ${12 * (ep02d1Ex.cy - ep02d1Ex.uy + 1)}: the policy was written in ${ep02d1Ex.uy}, so that is its underwriting year. Putting it there mixes bases: this triangle's rows are accident years.`,
          `${ep02d1Ex.ry} · ${12 * (ep02d1Ex.cy - ep02d1Ex.ry + 1)}: the report year. A late-reported claim still belongs to the year its accident happened.`,
          `${ep02d1Ex.ay} · ${ep02d1Wrong}: ${ep02d1Ex.months_from_accident} months after the accident date. But age is counted from 1 January ${ep02d1Ex.ay}, the start of the origin period: ${ep02d1Ex.months_from_ay_start} months, which is in the block from ${ep02d1Ex.age - 12} to ${ep02d1Ex.age}.`,
          `${ep02d1Ex.cy} · 12: the payment year as the row. The payment date decides the column, never the row.`,
        ],
      },
      run: async (ctx) => {
        ep02d1State.widget.replaceChildren();
        await ep02d1State.tri.fill(ep02d1Ex.ay, ep02Ages.indexOf(ep02d1Ex.age), ep02d1Row.paid, { tone: "paid", places: 0, ms: 500 });
        await ep02Equation(ctx, ["age", "=", "12", "×", "(", [`${ep02d1Ex.cy}`, "paid"], "−", [`${ep02d1Ex.ay}`, "accent"], "+", "1", ")", "=", [`${ep02d1Ex.age}`, "accent"]], { x: 300, y: 620, size: 40 });
      },
    },
  ],
};

const ep02d2Cards = [
  { token: "A", row: ep02Row("T12") },
  { token: "B", row: ep02Row("T13") },
  { token: "C", row: ep02Row(ep02L.trap.id) },
];
const ep02d2Val = ep02L.valuation_date;
const ep02d2State = { tri: null, cards: null, widget: null };

/** Where a card belongs: "ay_j" for a cell, "out" for the tray. */
function ep02d2Target(r) { return r.included ? `${r.ay}_${ep02Ages.indexOf(r.age)}` : "out"; }

/** The hint for a card dropped in the wrong place. */
function ep02d2Hint(token) {
  const r = ep02d2Cards.find((c) => c.token === token).row;
  if (!r.included) return `Card ${token} is dated ${ep02Date(r.paid_on)}, after ${ep02Date(ep02d2Val)}. This valuation leaves it out: drop it in the tray.`;
  return `Card ${token}: accident in ${r.ay}, so row ${r.ay}, whatever the policy or report date. Paid in ${r.cy}: age ${r.age}.`;
}

/** Decision 2: sort three cards. */
export const ep02Decision2 = {
  id: "ep02-d2",
  title: "Sort three cards",
  kind: "decision",
  setup(ctx) {
    const tri = ep02Triangle(ctx, { values: {}, title: "Paid claims, incremental", x: 300, y: 190 });
    ep02d2State.tri = tri;
    ep02d2State.cards = ctx.el("g", { style: "opacity:0" });
    ep02d2Cards.forEach((c, i) => ep02Card(ctx, ep02d2State.cards, c.row, 1150, 100 + i * 190, { policy: true, title: `Card ${c.token} · claim ${c.row.claim}` }));
    ep02d2State.widget = ctx.el("g", {});
  },
  beats: [
    {
      caption: "Three rows from the ledger, as cards. Each shows the policy date, the accident, the report and the payment.",
      run: (ctx) => sceneFadeIn(ctx, ep02d2State.cards, 700),
    },
    {
      caption: "Drag each letter to its card's cell, or to the tray if this valuation must leave it out.",
      run: (ctx) => {
        const tri = ep02d2State.tri;
        const g = tri.geometry;
        const targets = ep02Years.flatMap((y, i) => ep02Ages.slice(0, 4 - i).map((_, j) => {
          const c = tri.cell(y, j);
          return { id: `${y}_${j}`, label: "", colour: "#7FE0B5", x: c.x + 4, y: c.y + 4, width: g.cellW - 8, height: g.cellH - 8 };
        }));
        targets.push({ id: "out", label: "Leave out: after the valuation date", colour: "#FF4F6D", x: g.x, y: 520, width: g.cellW * 4, height: 80 });
        const items = ep02d2Cards.map((c, i) => ({ id: c.token, label: c.token, x: 1095, y: 100 + i * 190 + 89, width: 64, height: 64 }));
        const pairs = Object.fromEntries(ep02d2Cards.map((c) => [c.token, ep02d2Target(c.row)]));
        return ctx.ask({ type: "drag", root: ep02d2State.widget, items, targets, pairs, answer: pairs, hintFor: ep02d2Hint });
      },
    },
    {
      caption: `A goes to ${ep02d2Cards[0].row.ay} at ${ep02d2Cards[0].row.age} months, B to ${ep02d2Cards[1].row.ay} at ${ep02d2Cards[1].row.age}, and C stays out. Row from the accident date, column from the payment date.`,
      more: {
        title: "The three cards, worked",
        text: ep02d2Cards.map(({ token, row }) => (row.included
          ? `Card ${token}: accident ${ep02Date(row.accident)}, so accident year ${row.ay}; policy year ${row.uy} and report year ${row.ry} do not matter here. Paid ${ep02Date(row.paid_on)}: age = 12 × (${row.cy} − ${row.ay} + 1) = ${row.age}.`
          : `Card ${token}: paid ${ep02Date(row.paid_on)}, after the valuation date ${ep02Date(ep02d2Val)}. It will join the triangle at the next valuation, at age ${row.age} of accident year ${row.ay}; for now it is left out.`)),
      },
      run: (ctx) => ctx.wait(300),
    },
  ],
};
