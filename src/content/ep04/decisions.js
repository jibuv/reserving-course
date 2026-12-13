/**
 * decisions.js — episode 4's three decision points: compute the 24→36 factor, choose the
 * CDF for a year at 24 months, and spot the error in a worked projection.
 */

import { ep04T, ep04Triangle, ep04Equation, ep04F, ep04M, ep04Cl, ep04Row } from "./ep04_world.js";
import { decisionChoice } from "../shared/decision_choice.js";
import { sceneFadeIn, sceneText } from "../shared/scene_draw.js";

const ep04f2 = ep04Cl.factors[1];
const ep04Avg2436 = ep04T.simple_average["24_36"];
const ep04d1State = { tri: null, widget: null };

/** Decision 1: the factor from 24 to 36 months. */
export const ep04Decision1 = {
  id: "ep04-d1",
  title: "Your turn: 24 to 36 months",
  kind: "decision",
  setup(ctx) {
    ep04d1State.tri = ep04Triangle(ctx, { y: 150 });
    ep04d1State.widget = ctx.el("g", {});
  },
  beats: [
    {
      caption: "Now the step from 24 to 36 months. Only two years have both ages.",
      run: async (ctx) => {
        const cells = ep04f2.years.flatMap((y) => [[y, 1], [y, 2]]);
        await Promise.all(ep04d1State.tri.light("cells", cells).map((s) => sceneFadeIn(ctx, s, 600)));
      },
    },
    {
      caption: "Which is the age-to-age factor from 24 to 36 months?",
      run: (ctx) => decisionChoice(ctx, ep04d1State.widget, {
        prompt: "Which is the age-to-age factor from 24 to 36 months?", answer: "vw",
        options: [
          { id: "simple", label: ep04F(ep04Avg2436.average), hint: `That is the simple average of the two link ratios. The factor uses column sums: ${ep04f2.num} ÷ ${ep04f2.den}.` },
          { id: "vw", label: ep04F(ep04f2.f) },
          { id: "y21", label: ep04F(ep04Avg2436.ratios[0]), hint: "That is AY2021's ratio alone. The factor uses every year that has both ages." },
          { id: "y22", label: ep04F(ep04Avg2436.ratios[1]), hint: "That is AY2022's ratio alone. Add both years' columns first, then divide." },
        ],
        y: 560,
      }),
    },
    {
      caption: `${ep04f2.years.map((y) => ep04T.data.paid[y][2]).join(" + ")} = ${ep04f2.num}, over ${ep04f2.years.map((y) => ep04T.data.paid[y][1]).join(" + ")} = ${ep04f2.den}: ${ep04F(ep04f2.f)}. Column sums, not one year's ratio.`,
      more: {
        title: "Why the other answers are wrong",
        text: [
          `${ep04F(ep04Avg2436.ratios[0])} is AY2021's own ratio (160 ÷ 150) and ${ep04F(ep04Avg2436.ratios[1])} is AY2022's (203 ÷ 180). Each uses one year only, so it ignores half the evidence.`,
          `${ep04F(ep04Avg2436.average)} is the simple average of those two ratios. It treats both years as equally important, although AY2022 is the bigger year. The chain ladder's factor adds the columns first: ${ep04f2.num} ÷ ${ep04f2.den} = ${ep04F(ep04f2.f)}.`,
        ],
      },
      run: async (ctx) => {
        ep04d1State.widget.replaceChildren();
        await ep04Equation(ctx, ["f₂₄₋₃₆", "=", [`${ep04f2.num}`, "paid"], "÷", [`${ep04f2.den}`, "paid"], "=", [ep04F(ep04f2.f), "factor"]], { x: 330, y: 600 });
      },
    },
  ],
};

const ep04d2State = { tri: null, widget: null };
const ep04Ay23 = ep04Row(2023);

/** Decision 2: which CDF for AY2023. */
export const ep04Decision2 = {
  id: "ep04-d2",
  title: "Which CDF?",
  kind: "decision",
  setup(ctx) {
    ep04d2State.tri = ep04Triangle(ctx, { y: 150 });
    const cdfs = ep04T.ages.map((a) => ep04F(ep04Cl.cdf[`${a}`]));
    ep04T.ages.forEach((a, j) => sceneText(ctx, ctx.root, `CDF ${cdfs[j]}`, 330 + j * 170 + 85, 480, { anchor: "middle", tone: "factor", size: 24 }));
    ep04d2State.widget = ctx.el("g", {});
  },
  beats: [
    {
      caption: `AY2023's latest value, ${ep04Ay23.latest}, sits at ${ep04Ay23.age} months.`,
      run: (ctx) => sceneFadeIn(ctx, ep04d2State.tri.light("cell", [2023, 1])[0], 600),
    },
    {
      caption: "Which CDF takes AY2023 to ultimate?",
      run: (ctx) => decisionChoice(ctx, ep04d2State.widget, {
        prompt: "Which CDF takes AY2023 to ultimate?", answer: "c24",
        options: [
          { id: "c12", label: ep04F(ep04Cl.cdf["12"]), hint: "That CDF starts at 12 months, one age too young: it would count the 12-to-24 step twice." },
          { id: "c24", label: ep04F(ep04Cl.cdf["24"]) },
          { id: "c36", label: ep04F(ep04Cl.cdf["36"]), hint: "That CDF starts at 36 months: it would skip the step from 24 to 36." },
          { id: "f2", label: ep04F(ep04Cl.factors[1].f), hint: "That is one factor only. The CDF multiplies every remaining factor." },
        ],
        y: 560,
      }),
    },
    {
      caption: `${ep04F(ep04Ay23.cdf)}: the CDF at its own latest age, 24 months. ${ep04Ay23.latest} × ${ep04F(ep04Ay23.cdf)} = ${ep04M(ep04Ay23.ultimate)}.`,
      more: {
        title: "The off-by-one trap",
        text: [
          "Each CDF belongs to an age: it is the factor from that age to ultimate. A year must be multiplied by the CDF of the age its latest value sits at.",
          `AY2023 sits at 24 months, so it needs the steps 24→36 and 36→48: ${ep04F(ep04Cl.factors[1].f)} × ${ep04F(ep04Cl.factors[2].f)} = ${ep04F(ep04Cl.cdf["24"])}. Using ${ep04F(ep04Cl.cdf["12"])} would add the 12→24 step again, an ultimate of ${ep04M(ep04T.data.paid["2023"][1] * ep04Cl.cdf["12"])} instead of ${ep04M(ep04Ay23.ultimate)}. This is the most common slip in a chain-ladder spreadsheet.`,
        ],
      },
      run: async (ctx) => {
        ep04d2State.widget.replaceChildren();
        await ep04Equation(ctx, [[`${ep04Ay23.latest}`, "paid"], "×", [ep04F(ep04Ay23.cdf), "factor"], "=", [ep04M(ep04Ay23.ultimate), "ultimate"]], { x: 330, y: 620 });
      },
    },
  ],
};

const ep04d3State = { widget: null };
const ep04WrongUlt = ep04M(ep04T.data.paid["2023"][1] * ep04Cl.cdf["12"]);
const ep04Lines = [
  { id: "l1", label: `1. Latest paid, AY2023: ${ep04Ay23.latest}` },
  { id: "l2", label: `2. CDF to use: ${ep04F(ep04Cl.cdf["12"])}` },
  { id: "l3", label: `3. Ultimate: ${ep04Ay23.latest} × ${ep04F(ep04Cl.cdf["12"])} = ${ep04WrongUlt}` },
  { id: "l4", label: `4. Reserve: ultimate − latest paid` },
];

/** Decision 3: spot the error. */
export const ep04Decision3 = {
  id: "ep04-d3",
  title: "Spot the error",
  kind: "decision",
  setup(ctx) { ep04d3State.widget = ctx.el("g", {}); },
  beats: [
    {
      caption: "A colleague projected AY2023 from its latest value. One line of the working is wrong.",
      run: (ctx) => ctx.wait(400),
    },
    {
      caption: "Which line holds the mistake?",
      run: (ctx) => decisionChoice(ctx, ep04d3State.widget, {
        prompt: "Which line holds the mistake?", answer: "l2",
        options: ep04Lines.map((l) => ({
          ...l,
          hint: l.id === "l3" ? "The multiplication itself is right. Look at what was multiplied." : "That line is right. Which age does the latest value sit at?",
        })),
        x: 380, y: 140, width: 840, height: 92, perRow: 1,
      }),
    },
    {
      caption: `Line 2 used the CDF at 12 months. AY2023 is at 24 months, so the CDF is ${ep04F(ep04Ay23.cdf)} and the ultimate ${ep04M(ep04Ay23.ultimate)}.`,
      run: async (ctx) => {
        await ep04Equation(ctx, [[`${ep04Ay23.latest}`, "paid"], "×", [ep04F(ep04Ay23.cdf), "factor"], "=", [ep04M(ep04Ay23.ultimate), "ultimate"]], { x: 800, y: 640, align: "centre" });
      },
    },
  ],
};
