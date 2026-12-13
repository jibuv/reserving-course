/**
 * decisions_b.js — episode 2's last two decision points: an incremental value read back
 * from a cumulative row, and the origin basis that answers a pricing question.
 */

import { ep02T, ep02Triangle, ep02Equation } from "./ep02_world.js";
import { decisionChoice } from "../shared/decision_choice.js";
import { sceneFadeIn, sceneText } from "../shared/scene_draw.js";

const ep02d3Cum = ep02T.data.paid["2021"];
const ep02d3Inc = ep02T.incremental_paid["2021"];
const ep02d3Last = ep02d3Cum.length - 1;
const ep02d3Skip = ep02d3Cum[ep02d3Last] - ep02d3Cum[ep02d3Last - 2];
const ep02d3Sum = ep02d3Cum.reduce((s, v) => s + v, 0);
const ep02d3State = { tri: null, widget: null };

/** Decision 3: incremental from cumulative. */
export const ep02Decision3 = {
  id: "ep02-d3",
  title: "Back from cumulative",
  kind: "decision",
  setup(ctx) {
    ep02d3State.tri = ep02Triangle(ctx, { y: 170 });
    ep02d3State.widget = ctx.el("g", {});
  },
  beats: [
    {
      caption: `This is cumulative paid. AY2021's row reads ${ep02d3Cum.join(", ").replace(/, (\d+)$/, " and $1")}: running totals at 12, 24, 36 and 48 months.`,
      run: (ctx) => sceneFadeIn(ctx, ep02d3State.tri.light("row", 2021, "accent", 0.22)[0], 600),
    },
    {
      caption: "How much did AY2021 pay in its fourth year, between 36 and 48 months?",
      run: (ctx) => decisionChoice(ctx, ep02d3State.widget, {
        prompt: "How much did AY2021 pay between 36 and 48 months?", answer: "inc",
        options: [
          { id: "cum", label: `${ep02d3Cum[ep02d3Last]}`, hint: `${ep02d3Cum[ep02d3Last]} is the running total at 48 months, everything paid so far, not the amount paid in that period.` },
          { id: "skip", label: `${ep02d3Skip}`, hint: `${ep02d3Cum[ep02d3Last]} − ${ep02d3Cum[ep02d3Last - 2]} skips a column. Subtract the total just before, at 36 months.` },
          { id: "inc", label: `${ep02d3Inc[ep02d3Last]}` },
          { id: "sum", label: `${ep02d3Sum}`, hint: "Adding running totals counts the early payments again and again. To go back, subtract." },
        ],
        y: 560, width: 260,
      }),
    },
    {
      caption: `${ep02d3Cum[ep02d3Last]} − ${ep02d3Cum[ep02d3Last - 1]} = ${ep02d3Inc[ep02d3Last]}. An incremental value is a cumulative value minus the one just before it in the same row.`,
      more: {
        title: "Why the other answers are wrong",
        text: [
          `${ep02d3Cum[ep02d3Last]} is the cumulative value itself: what AY2021 had paid in total by 48 months. The question asks what was paid in the period from 36 to 48 months only.`,
          `${ep02d3Skip} = ${ep02d3Cum[ep02d3Last]} − ${ep02d3Cum[ep02d3Last - 2]} is what was paid over two periods, from 24 to 48 months. ${ep02d3Sum} adds the four running totals, counting the first year's ${ep02d3Cum[0]} four times.`,
          `The full row back to incrementals: ${ep02d3Inc.join(", ")}. Check: they add up to ${ep02d3Cum[ep02d3Last]}.`,
        ],
      },
      run: async (ctx) => {
        ep02d3State.widget.replaceChildren();
        await ep02Equation(ctx, [[`${ep02d3Cum[ep02d3Last]}`, "paid"], "−", [`${ep02d3Cum[ep02d3Last - 1]}`, "paid"], "=", [`${ep02d3Inc[ep02d3Last]}`, "accent"]], { x: 330, y: 620 });
      },
    },
  ],
};

const ep02d4State = { panel: null, widget: null };

/** Decision 4: which origin basis answers the question? */
export const ep02Decision4 = {
  id: "ep02-d4",
  title: "Choose the origin basis",
  kind: "decision",
  setup(ctx) {
    const g = ctx.el("g", { style: "opacity:0" });
    ctx.el("rect", { x: 220, y: 110, width: 1160, height: 220, rx: 18, style: "fill:rgba(0,0,0,0.3);stroke:var(--tone-premium);stroke-width:2" }, g);
    sceneText(ctx, g, "From the pricing team", 260, 160, { size: 26, tone: "premium" });
    sceneText(ctx, g, "“We raised our rates on 1 January 2023. Did the policies", 260, 220, { size: 32 });
    sceneText(ctx, g, "we sold at the new rates make money? Group the claims for us.”", 260, 270, { size: 32 });
    ep02d4State.panel = g;
    ep02d4State.widget = ctx.el("g", {});
  },
  beats: [
    {
      caption: "A question from the pricing team. Each origin period answers a different question, so the grouping has to match the question.",
      run: (ctx) => sceneFadeIn(ctx, ep02d4State.panel, 700),
    },
    {
      caption: "Which origin period should their triangle use?",
      run: (ctx) => decisionChoice(ctx, ep02d4State.widget, {
        prompt: "Which origin period answers the pricing team?", answer: "uy",
        options: [
          { id: "ay", label: "Accident year", hint: "Accident year 2023 also holds crashes on policies sold in 2022 at the old rates: it mixes both price levels." },
          { id: "uy", label: "Underwriting year" },
          { id: "ry", label: "Report year", hint: "Report year groups claims by when they reached the desk, mixing accidents and policies from several years." },
          { id: "cy", label: "Calendar year", hint: "Calendar year groups money by when it moved: payments on every older year land in it. It is not an origin period." },
        ],
        y: 400, width: 440, perRow: 2,
      }),
    },
    {
      caption: "Underwriting year keeps every claim with the year its policy was sold, so the new rates are judged on their own. The reserving review still uses accident years.",
      more: {
        title: "One basis per question",
        text: [
          "Accident year: what will the accidents of a year cost? The usual basis for reserves, because it lines up with claims that have already happened.",
          "Underwriting year: how did the policies sold in a year perform? The basis for pricing and for judging a rate change. Its rows keep growing until the last policy written that year expires.",
          "Report year: what reached the desk in a year? Useful for case estimates on known claims, blind to unreported ones.",
          "Calendar year is when money moves. It is not an origin period: in a triangle it runs along the slanting lines of cells, not along the rows.",
        ],
      },
      run: (ctx) => ctx.wait(300),
    },
  ],
};
