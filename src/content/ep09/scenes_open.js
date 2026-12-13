/**
 * scenes_open.js — episode 9, scenes 1–3: the rising price tag (ultimates that grow every
 * year), counting claims (reported and closed counts), and the chain ladder on counts.
 */

import {
  ep09T, ep09X, ep09Years, ep09Counts, ep09Ccl, ep09Pcl, ep09Triangle, ep09Equation, ep09F, ep09M,
} from "./ep09_world.js";
import { sceneFadeIn, sceneText } from "../shared/scene_draw.js";
import { resText } from "../shared/reserving_math.js";

const ep09s1State = { bars: null, split: null };
const ep09s1Max = Math.max(...ep09Pcl.rows.map((r) => r.ultimate));
const ep09s1Ults = ep09Pcl.rows.map((r) => ep09M(r.ultimate));

/** Ultimate bars, one per accident year. */
function ep09s1Bars(ctx) {
  const g = ctx.el("g", { style: "opacity:0" });
  sceneText(ctx, g, "Paid chain-ladder ultimates, AED thousands", 160, 130, { size: 28 });
  ep09Pcl.rows.forEach((r, i) => {
    const y = 180 + i * 100;
    sceneText(ctx, g, `AY${r.year}`, 260, y + 40, { anchor: "end", size: 28 });
    ctx.el("rect", { x: 280, y, width: (r.ultimate / ep09s1Max) * 560, height: 58, rx: 8, style: "fill:var(--tone-ultimate);fill-opacity:0.85" }, g);
    sceneText(ctx, g, ep09M(r.ultimate), 296 + (r.ultimate / ep09s1Max) * 560, y + 40, { size: 28, tone: "ultimate" });
  });
  return g;
}

/** Episode 9, scene 1: the price tag. */
export const ep09Scene1 = {
  id: "ep09-s1",
  title: "The price tag",
  kind: "film",
  setup(ctx) {
    ep09s1State.bars = ep09s1Bars(ctx);
    const split = ctx.el("g", { style: "opacity:0" });
    sceneText(ctx, split, "How many claims?", 1020, 260, { size: 34 });
    sceneText(ctx, split, "claim count", 1020, 305, { size: 28, tone: "paper" });
    sceneText(ctx, split, "×", 1120, 390, { size: 48, tone: "accent" });
    sceneText(ctx, split, "How much each?", 1020, 470, { size: 34 });
    sceneText(ctx, split, "severity", 1020, 515, { size: 28, tone: "ultimate" });
    ep09s1State.split = split;
  },
  beats: [
    {
      caption: `From The Ladder: the Tiny Triangle's paid ultimates rise every year, ${ep09s1Ults.join(", ")} (AED thousands). What is making each year dearer?`,
      run: (ctx) => sceneFadeIn(ctx, ep09s1State.bars, 900),
    },
    {
      caption: "Split each year's cost in two: how many claims there are, and how much each one costs. The first is the claim count; the second is the severity.",
      run: (ctx) => sceneFadeIn(ctx, ep09s1State.split, 800),
    },
  ],
};

const ep09s2State = { rep: null, closed: null };
const ep09Closed = ep09X.closed;
const ep09Open24 = ep09Closed.open["2024"][0];

/** Episode 9, scene 2: counting claims. */
export const ep09Scene2 = {
  id: "ep09-s2",
  title: "Counting claims",
  kind: "film",
  setup(ctx) {
    ep09s2State.rep = ep09Triangle(ctx, { x: 230, cellW: 130, title: "Reported claim counts" });
    ep09s2State.rep.group.style.opacity = "0";
    ep09s2State.closed = ep09Triangle(ctx, { x: 930, cellW: 130, values: ep09Closed.values, tone: "paid", title: "Closed claim counts", unit: "Illustration: not Tiny Triangle data" });
    ep09s2State.closed.group.style.opacity = "0";
  },
  beats: [
    {
      caption: `Claims are counted as well as paid. Each cell is the number of claims reported by that age: AY2021 had ${ep09Counts["2021"][0]} by 12 months and ${ep09Counts["2021"][3]} by 48.`,
      run: (ctx) => sceneFadeIn(ctx, ep09s2State.rep.group, 900),
    },
    {
      caption: `A second triangle counts closed claims: settled, nothing more to pay. Reported minus closed is what is still open: AY2024 has ${ep09Counts["2024"][0]} − ${ep09Closed.values["2024"][0]} = ${ep09Open24}.`,
      more: {
        title: "Reported, closed and open",
        text: [
          "The closed counts here are an illustration: the Tiny Triangle's data has reported counts only. Real claims systems record both, because a reported claim can stay open for years.",
          `Open = reported − closed, cell by cell. AY2024: ${ep09Counts["2024"][0]} − ${ep09Closed.values["2024"][0]} = ${ep09Open24} open claims at 12 months. AY2021 at 48 months: ${ep09Counts["2021"][3]} − ${ep09Closed.values["2021"][3]} = ${ep09Closed.open["2021"][3]}.`,
          "Closed ÷ reported is the settlement rate you met in The Two Ledgers. Both count triangles can be projected with the chain ladder; this episode uses the reported counts.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep09s2State.closed.group, 900),
    },
  ],
};

const ep09s3State = { tri: null, eq: null, factors: null, cdf: null };
const ep09Cf = ep09Ccl.factors;
const ep09Ccdf = ep09Ccl.cdf;
const ep09s3Col = (j) => ep09Cf[0].years.map((y) => ep09Counts[y][j]);

/** Episode 9, scene 3: the chain ladder on counts. */
export const ep09Scene3 = {
  id: "ep09-s3",
  title: "Counts climb the ladder",
  kind: "film",
  setup(ctx) {
    ep09s3State.tri = ep09Triangle(ctx);
    const f = ctx.el("g", { style: "opacity:0" });
    ep09Cf.forEach((x, j) => sceneText(ctx, f, `× ${ep09F(x.f)}`, 330 + (j + 1) * 170, 516, { anchor: "middle", tone: "factor", size: 26 }));
    ep09s3State.factors = f;
    const c = ctx.el("g", { style: "opacity:0" });
    sceneText(ctx, c, "CDF", 306, 610, { anchor: "end", tone: "factor", size: 28 });
    ep09T.ages.forEach((a, j) => sceneText(ctx, c, ep09F(ep09Ccdf[`${a}`]), 330 + j * 170 + 85, 610, { anchor: "middle", tone: "factor", size: 32 }));
    ep09s3State.cdf = c;
  },
  beats: [
    {
      caption: `Counts develop like amounts, so the chain ladder works on them too. From 12 to 24 months: ${ep09s3Col(1).join(" + ")} = ${ep09Cf[0].num}, over ${ep09s3Col(0).join(" + ")} = ${ep09Cf[0].den}.`,
      run: async (ctx) => {
        const cells = ep09Cf[0].years.flatMap((y) => [[y, 0], [y, 1]]);
        await Promise.all(ep09s3State.tri.light("cells", cells, "factor").map((s) => sceneFadeIn(ctx, s, 600)));
        ep09s3State.eq = await ep09Equation(ctx, ["f₁₂₋₂₄", "=", [`${ep09Cf[0].num}`, "paper"], "÷", [`${ep09Cf[0].den}`, "paper"], "=", [ep09F(ep09Cf[0].f), "factor"]], { x: 330, y: 580 });
      },
    },
    {
      caption: `Then ${ep09Cf[1].num} ÷ ${ep09Cf[1].den} = ${ep09F(ep09Cf[1].f)} from 24 to 36 months, and ${ep09Cf[2].num} ÷ ${ep09Cf[2].den} = ${ep09F(ep09Cf[2].f)} from 36 to 48: AY2021 reported no new claims in its fourth year.`,
      run: async (ctx) => {
        ep09s3State.tri.clearLights();
        await sceneFadeIn(ctx, ep09s3State.factors, 700);
      },
    },
    {
      caption: `Multiply from the oldest age down for the CDFs: ${ep09F(ep09Ccdf["12"])} at 12 months, ${ep09F(ep09Ccdf["24"])} at 24, then ${ep09F(ep09Ccdf["36"])} and ${ep09F(ep09Ccdf["48"])}. Counts settle far sooner than payments.`,
      more: {
        title: "Count CDFs against paid CDFs",
        text: [
          `CDF(36) = ${ep09F(ep09Cf[2].f)} × ${ep09F(ep09Ccdf["48"])} = ${ep09F(ep09Ccdf["36"])}. CDF(24) = ${ep09F(ep09Cf[1].f)} × ${ep09F(ep09Ccdf["36"])} = ${ep09F(ep09Ccdf["24"])}. CDF(12) = ${ep09F(ep09Cf[0].f)} × ${ep09F(ep09Ccdf["24"])} = ${ep09F(ep09Ccdf["12"])}.`,
          `The paid CDF at 12 months is ${ep09F(ep09Pcl.cdf["12"])}; the count CDF is only ${ep09F(ep09Ccdf["12"])}. One over the count CDF is the share of claims already reported: 1 ÷ ${ep09F(ep09Ccdf["12"])} = ${resText(ep09Ccl.rows[3].developed * 100, 1)}% after one year, against ${resText(ep09Pcl.rows[3].developed * 100, 1)}% of the money paid. That is why counts are useful: they firm up early, while the amounts are still moving.`,
        ],
      },
      run: async (ctx) => {
        if (ep09s3State.eq) ep09s3State.eq.group.remove();
        await sceneFadeIn(ctx, ep09s3State.cdf, 800);
      },
    },
  ],
};

/** Every year, for tests that check the counts cover the triangle. */
export const ep09OpenYears = ep09Years;
