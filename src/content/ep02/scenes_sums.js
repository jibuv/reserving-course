/**
 * scenes_sums.js — episode 2, scenes 5 and 6: incremental and cumulative (running sums and
 * differences, worked on AY2022), then incurred from the same rows and the reported counts.
 */

import { ep02T, ep02L, ep02Triangle, ep02Equation, ep02Years, ep02M, ep02Tag } from "./ep02_world.js";
import { sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";

const ep02Inc = ep02L.incremental_paid;
const ep02Cum = ep02L.cumulative_paid;
const ep02s5Y = "2022";
const ep02s5I = ep02Inc[ep02s5Y];
const ep02s5C = ep02Cum[ep02s5Y];
const ep02s5State = { left: null, right: null };

/** Two triangles side by side: incremental on the left, cumulative on the right. */
function ep02Pair(ctx, leftValues, rightValues, tone, leftTitle, rightTitle) {
  const left = ep02Triangle(ctx, { values: leftValues, tone, title: leftTitle, x: 200, y: 200, cellW: 140, size: 30 });
  const right = ep02Triangle(ctx, { values: rightValues, tone, title: rightTitle, x: 940, y: 200, cellW: 140, size: 30 });
  return { left, right };
}

/** Episode 2, scene 5: incremental and cumulative. */
export const ep02Scene5 = {
  id: "ep02-s5",
  title: "Incremental and cumulative",
  kind: "film",
  setup(ctx) {
    const pair = ep02Pair(ctx, ep02Inc, {}, "paid", "Paid, incremental", "Paid, cumulative");
    ep02s5State.left = pair.left;
    ep02s5State.right = pair.right;
  },
  beats: [
    {
      caption: `Cumulative is the running total. AY2022 paid ${ep02s5I[0]}, then ${ep02s5I[1]}, then ${ep02s5I[2]}: by 24 months ${ep02s5I[0]} + ${ep02s5I[1]} = ${ep02s5C[1]}, by 36 months ${ep02s5C[1]} + ${ep02s5I[2]} = ${ep02s5C[2]}.`,
      more: {
        title: "Running sums, step by step",
        text: [
          "A cumulative value is everything paid from the start of the accident year up to that age. Start with the first incremental, then add each new one to the total so far.",
          `AY2022: at 12 months the total is ${ep02s5C[0]}. At 24 months, ${ep02s5C[0]} + ${ep02s5I[1]} = ${ep02s5C[1]}. At 36 months, ${ep02s5C[1]} + ${ep02s5I[2]} = ${ep02s5C[2]}.`,
          "Each cumulative value reuses the one before, so you only ever add two numbers. For paid claims a running total cannot fall unless money comes back to the insurer.",
        ],
      },
      run: async (ctx) => {
        await Promise.all(ep02s5State.left.light("cells", ep02s5I.map((_, j) => [2022, j]), "accent", 0.2).map((n) => sceneFadeIn(ctx, n, 500)));
        await ep02Equation(ctx, [[`${ep02s5I[0]}`, "paid"], "→", [`${ep02s5C[0]}`, "paid"], "+", [`${ep02s5I[1]}`, "paid"], "=", [`${ep02s5C[1]}`, "paid"], "→", [`${ep02s5C[1]}`, "paid"], "+", [`${ep02s5I[2]}`, "paid"], "=", [`${ep02s5C[2]}`, "paid"]], { x: 200, y: 580, size: 36 });
        for (let j = 0; j < ep02s5C.length; j += 1) await ep02s5State.right.fill(2022, j, ep02s5C[j], { tone: "paid", places: 0, ms: 400 });
      },
    },
    {
      caption: `Going back is subtraction: each incremental is a cumulative minus the one before it. ${ep02s5C[1]} − ${ep02s5C[0]} = ${ep02s5I[1]}, and ${ep02s5C[2]} − ${ep02s5C[1]} = ${ep02s5I[2]}.`,
      run: (ctx) => ep02Equation(ctx, [[`${ep02s5C[1]}`, "paid"], "−", [`${ep02s5C[0]}`, "paid"], "=", [`${ep02s5I[1]}`, "paid"], "and", [`${ep02s5C[2]}`, "paid"], "−", [`${ep02s5C[1]}`, "paid"], "=", [`${ep02s5I[2]}`, "paid"]], { x: 200, y: 650, size: 36 }),
    },
    {
      caption: "Do it for every row and the right-hand grid is the Tiny Triangle's paid claims, rebuilt from the ledger. Same information, two views.",
      more: {
        title: "When to use which",
        text: [
          "The incremental triangle shows what happened in each period: how much was paid in each year of a claim's life. It is the view for spotting a busy or quiet year.",
          `The cumulative triangle shows how far each year has got: its total so far. The last value in each row is the year's paid to date: ${ep02Years.map((y) => ep02Cum[y][ep02Cum[y].length - 1]).join(" + ")} = ${ep02M(ep02L.total_paid)}, the ledger's total.`,
          "Most reserving methods start from the cumulative triangle. Always check which kind a triangle is before you use it: the numbers alone do not say.",
        ],
      },
      run: async (ctx) => {
        for (const y of ep02Years) {
          if (`${y}` === ep02s5Y) continue;
          for (let j = 0; j < ep02Cum[y].length; j += 1) await ep02s5State.right.fill(y, j, ep02Cum[y][j], { tone: "paid", places: 0, ms: 200 });
        }
      },
    },
  ],
};

const ep02IncI = ep02L.incremental_incurred;
const ep02CumI = ep02L.cumulative_incurred;
const ep02Counts = ep02T.data.counts;
const ep02s6First = { paid: ep02Inc["2021"][0], incurred: ep02IncI["2021"][0] };
const ep02s6Young = { paid: ep02Cum["2024"][0], incurred: ep02CumI["2024"][0], open: ep02L.case_open["2024"] };
const ep02s6State = { pair: null, right: null, counts: null, eq1: null, eq2: null, pill: null };

/** Episode 2, scene 6: incurred and counts. */
export const ep02Scene6 = {
  id: "ep02-s6",
  title: "Paid, incurred and counts",
  kind: "film",
  setup(ctx) {
    const g = ctx.el("g", {});
    ep02s6State.pair = g;
    const left = ep02Triangle(ctx, { values: ep02IncI, tone: "incurred", title: "Incurred, incremental", x: 200, y: 200, cellW: 140, size: 30 });
    const right = ep02Triangle(ctx, { values: ep02CumI, tone: "incurred", title: "Incurred, cumulative", x: 940, y: 200, cellW: 140, size: 30 });
    g.append(left.group, right.group);
    right.group.style.opacity = "0";
    ep02s6State.right = right;
    const counts = ep02Triangle(ctx, { values: ep02Counts, tone: "prompt", title: "Reported counts, cumulative", unit: "number of claims", x: 560, y: 200 });
    counts.group.style.opacity = "0";
    ep02s6State.counts = counts;
  },
  beats: [
    {
      caption: `The same rows give incurred claims: add each row's paid and its case change. AY2021's first year: ${ep02s6First.paid} paid + ${ep02s6First.incurred - ep02s6First.paid} of case estimates = ${ep02s6First.incurred}.`,
      more: {
        title: "Incurred from the ledger",
        text: [
          "Incurred = paid + case reserves. Each ledger row moves both: the payment adds to paid, and the case change raises or lowers the case reserve. So each row adds paid + case change to incurred.",
          `In AY2021's first year the rows paid ${ep02s6First.paid} and set case estimates of ${ep02s6First.incurred - ep02s6First.paid}: incremental incurred ${ep02s6First.incurred}. Later, when a claim is paid out of its case estimate, the payment adds and the case change takes away, so incurred moves little.`,
        ],
      },
      run: async (ctx) => {
        ep02s6State.eq1 = await ep02Equation(ctx, [[`${ep02s6First.paid}`, "paid"], "+", [`${ep02s6First.incurred - ep02s6First.paid}`, "case"], "=", [`${ep02s6First.incurred}`, "incurred"]], { x: 200, y: 600, size: 40 });
      },
    },
    {
      caption: `Running totals give the Tiny Triangle's incurred claims. On each year's latest value, incurred minus paid is the case reserve still open: AY2024, ${ep02s6Young.incurred} − ${ep02s6Young.paid} = ${ep02s6Young.open}.`,
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep02s6State.right.group, 800);
        ep02s6State.eq2 = await ep02Equation(ctx, [[`${ep02s6Young.incurred}`, "incurred"], "−", [`${ep02s6Young.paid}`, "paid"], "=", [`${ep02s6Young.open}`, "case"]], { x: 940, y: 600, size: 40 });
      },
    },
    {
      caption: `Counts are built the same way, but each claim counts once, in the cell of its report date. AY2021 had ${ep02Counts["2021"][0]} claims reported in its first year, ${ep02Counts["2021"][1]} by 24 months.`,
      more: {
        title: "Where counts come from",
        text: [
          "A reported-count triangle comes from the claims register, which has one row per claim. Each claim goes in the row of its accident year and the column of the age at which it was reported, and the cumulative count adds them up.",
          "This teaching ledger bundles payments into a few large rows, so its claim files are not the book's claims one for one; the Tiny Triangle's counts come from its register.",
          "A reported count can never fall: once the insurer knows of a claim it stays known, even if it is later closed with nothing paid.",
        ],
      },
      run: async (ctx) => {
        await Promise.all([ep02s6State.pair, ep02s6State.eq1.group, ep02s6State.eq2.group].map((n) => sceneFadeOut(ctx, n, 400)));
        await sceneFadeIn(ctx, ep02s6State.counts.group, 800);
      },
    },
    {
      caption: "Closed counts use the date each claim was settled instead. Reported minus closed is the number of claims still open, each one carrying a case estimate.",
      run: async (ctx) => {
        ep02s6State.pill = ep02Tag(ctx, ctx.root, "reported − closed = open claims", 800, 600, { size: 32 });
        await sceneFadeIn(ctx, ep02s6State.pill, 600);
      },
    },
  ],
};
