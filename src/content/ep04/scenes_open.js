/**
 * scenes_open.js — episode 4, scenes 1 and 2: what the empty cells hold, and the first
 * age-to-age factor from column sums.
 */

import { ep04T, ep04Triangle, ep04Equation, ep04F, ep04Years, ep04Cl } from "./ep04_world.js";
import { sceneFadeIn } from "../shared/scene_draw.js";

const ep04s1State = { tri: null };

/** Episode 4, scene 1: the empty cells. */
export const ep04Scene1 = {
  id: "ep04-s1",
  title: "What the empty cells hold",
  kind: "film",
  setup(ctx) {
    ep04s1State.tri = ep04Triangle(ctx);
    ep04s1State.tri.group.style.opacity = "0";
  },
  beats: [
    {
      caption: "The Tiny Triangle's paid claims, in AED thousands. Every number is a running total: what had been paid by that age.",
      run: (ctx) => sceneFadeIn(ctx, ep04s1State.tri.group, 900),
    },
    {
      caption: "Below the diagonal the cells are empty: the future. Those cells are the lower triangle, and filling them is the work of reserving.",
      more: {
        title: "Why the shape is a triangle",
        text: [
          "The valuation date is 31 December 2024. AY2021 has been watched for four years, so it has values at 12, 24, 36 and 48 months. AY2024 began only one year ago, so it has a single value, at 12 months.",
          "Each younger year has one value fewer. That staircase is the diagonal. Every empty cell below it is a payment total that has not happened yet, for claims that have already occurred.",
          "The reserve is the money the insurer must hold for those future payments. Estimating the empty cells is how we estimate it.",
        ],
      },
      run: async (ctx) => {
        const empty = [];
        ep04Years.forEach((year, i) => { for (let j = 4 - i; j < 4; j += 1) empty.push([year, j]); });
        const shapes = ep04s1State.tri.light("cells", empty, "ultimate", 0.2);
        await Promise.all(shapes.map((s) => sceneFadeIn(ctx, s, 900)));
      },
    },
    {
      caption: "Only AY2021 has been watched to 48 months. The chain ladder lets younger years borrow the older years' pattern, one step at a time.",
      more: {
        title: "The chain ladder's one assumption",
        text: [
          "The chain ladder assumes that every accident year develops the way the older years did. If, on average, paid claims grew by half between 12 and 24 months for the years we have seen, then AY2024 is expected to grow by half too.",
          "It says nothing about why claims grow. It only copies the past pattern forward, one age at a time. When the business or its claims handling changes, that copy can mislead, and later episodes show how to notice.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep04s1State.tri.light("row", 2021, "factor")[0], 700),
    },
  ],
};

const ep04s2State = { tri: null };
const ep04s2F1 = ep04Cl.factors[0];
const ep04Rows1224 = ep04s2F1.years;

/** Episode 4, scene 2: the first factor. */
export const ep04Scene2 = {
  id: "ep04-s2",
  title: "One factor per step",
  kind: "film",
  setup(ctx) { ep04s2State.tri = ep04Triangle(ctx); },
  beats: [
    {
      caption: `Three years were seen at both 12 and 24 months: ${ep04Rows1224.join(", ").replace(/, (\d+)$/, " and $1")}. Their two columns hold the evidence for that step.`,
      run: async (ctx) => {
        const cells = ep04Rows1224.flatMap((y) => [[y, 0], [y, 1]]);
        await Promise.all(ep04s2State.tri.light("cells", cells, "factor").map((s) => sceneFadeIn(ctx, s, 600)));
      },
    },
    {
      caption: `Add each column: ${ep04s2F1.num} at 24 months against ${ep04s2F1.den} at 12. Their ratio, ${ep04F(ep04s2F1.f)}, is the age-to-age factor from 12 to 24 months.`,
      more: {
        title: "The column sums, worked",
        text: [
          `Later column (24 months): ${ep04Rows1224.map((y) => ep04T.data.paid[y][1]).join(" + ")} = ${ep04s2F1.num}.`,
          `Earlier column (12 months): ${ep04Rows1224.map((y) => ep04T.data.paid[y][0]).join(" + ")} = ${ep04s2F1.den}.`,
          `Factor = ${ep04s2F1.num} ÷ ${ep04s2F1.den} = ${ep04F(ep04s2F1.f)}. In words: across the years we have seen, paid claims at 24 months were ${ep04F(ep04s2F1.f)} times paid claims at 12 months. AY2024, which has no 24-month value yet, does not take part; it is the year the factor will be used on.`,
        ],
      },
      run: (ctx) => ep04Equation(ctx, ["f₁₂₋₂₄", "=", [`${ep04s2F1.num}`, "paid"], "÷", [`${ep04s2F1.den}`, "paid"], "=", [ep04F(ep04s2F1.f), "factor"]], { x: 330, y: 600 }),
    },
  ],
};
