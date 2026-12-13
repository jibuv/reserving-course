/**
 * scenes_grid.js — episode 3, scenes 1 and 2: the grid lights up by row, column and
 * diagonal (the showpiece's first half), then the first link ratios.
 */

import {
  ep03T, ep03Paid, ep03Triangle, ep03RatioGrid, ep03Equation, ep03F, ep03Pct, ep03Lr, ep03Cy, ep03List, ep03Years, ep03Ages,
} from "./ep03_world.js";
import { sceneFadeIn, sceneText } from "../shared/scene_draw.js";

const ep03s1State = { tri: null, notes: null };
const ep03Inc = ep03T.incremental_paid;
const ep03Latest = ep03Years.map((y) => ep03Paid[y][ep03Paid[y].length - 1]);
const ep03LastCy = ep03Cy(2021, 48);

/** Episode 3, scene 1: rows, columns and diagonals. */
export const ep03Scene1 = {
  id: "ep03-s1",
  title: "Rows, columns, diagonals",
  kind: "film",
  setup(ctx) {
    ep03s1State.tri = ep03Triangle(ctx);
    ep03s1State.tri.group.style.opacity = "0";
    ep03s1State.notes = ctx.el("g", {});
  },
  beats: [
    {
      caption: "Before any method, look. The Tiny Triangle's paid claims, in AED thousands: accident years down the side, ages in months across the top.",
      run: (ctx) => sceneFadeIn(ctx, ep03s1State.tri.group, 900),
    },
    {
      caption: `A row is one accident year followed through time. AY2022 had paid ${ep03List(ep03Paid["2022"].map(String))} by 12, 24 and 36 months.`,
      more: {
        title: "Reading along a row",
        text: [
          `Each number is cumulative: everything paid so far. AY2022's row reads ${ep03Paid["2022"].join(", ")}. The steps between them are what was paid in each period: ${ep03Inc["2022"].join(", ")}.`,
          "The steps shrink as the year ages. Most motor claims are settled within a year or two; what is left are the slower ones, often injury claims. A row is the life story of one year's claims.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep03s1State.tri.light("row", 2022, "paid", 0.22)[0], 700),
    },
    {
      caption: `A column is one age across the years: every year's paid at 24 months, ${ep03List(ep03Years.filter((y) => ep03Paid[y].length > 1).map((y) => String(ep03Paid[y][1])))}. Down a column you compare like with like.`,
      more: {
        title: "Why columns compare like with like",
        text: [
          "Every cell in the 24-month column was measured at the same point in its year's life: two years after the year began. Differences down the column are differences between years, not between ages.",
          "Comparing AY2021 at 48 months with AY2024 at 12 months would mix both effects, so reading a triangle always starts with its columns.",
        ],
      },
      run: async (ctx) => {
        ep03s1State.tri.clearLights();
        await sceneFadeIn(ctx, ep03s1State.tri.light("col", 1, "accent", 0.22)[0], 700);
      },
    },
    {
      caption: `A diagonal is one calendar year. The latest one, ${ep03List(ep03Latest.map(String))}, is where every year stood on 31 December ${ep03LastCy}.`,
      more: {
        title: "Which calendar year a cell belongs to",
        text: [
          "A cell's calendar year is its accident year plus its age in years, minus one. AY2021 at 48 months: 2021 + 4 − 1 = 2024. AY2024 at 12 months: 2024 + 1 − 1 = 2024. Both sit on the same diagonal.",
          `What was paid during ${ep03LastCy} is the step from the diagonal before to this one, row by row: ${ep03Years.map((y) => ep03Inc[y][ep03Inc[y].length - 1]).join(", ")}. Everything that happened in one year, across every accident year, lies along one diagonal.`,
        ],
      },
      run: async (ctx) => {
        ep03s1State.tri.clearLights();
        await Promise.all(ep03s1State.tri.light("diag", ep03LastCy, "premium", 0.28).map((s) => sceneFadeIn(ctx, s, 700)));
      },
    },
    {
      caption: `Every cell sits on one row, one column and one diagonal. ${ep03Paid["2022"][2]} is AY2022, at 36 months, paid by the end of calendar year ${ep03Cy(2022, 36)}.`,
      run: async (ctx) => {
        const tri = ep03s1State.tri;
        tri.clearLights();
        const shapes = [...tri.light("row", 2022, "paid", 0.16), ...tri.light("col", 2, "accent", 0.16), ...tri.light("diag", ep03Cy(2022, 36), "premium", 0.2)];
        const g = ep03s1State.notes;
        sceneText(ctx, g, "row: accident year 2022", 1130, 250, { size: 26, tone: "paid" });
        sceneText(ctx, g, "column: 36 months", 1130, 300, { size: 26, tone: "accent" });
        sceneText(ctx, g, `diagonal: calendar year ${ep03Cy(2022, 36)}`, 1130, 350, { size: 26, tone: "premium" });
        await Promise.all([...shapes, g].map((s) => sceneFadeIn(ctx, s, 700)));
      },
    },
    {
      caption: "So a change in one calendar year, such as dearer repairs or a new claims system, touches a whole diagonal. Something peculiar to one accident year runs along its row.",
      more: {
        title: "Three directions, three kinds of cause",
        text: [
          "Down a column: how claims develop with age. Every year is expected to grow in roughly the same way from 12 to 24 months.",
          "Along a row: the accident year itself. One very big claim, or a different mix of claims written that year, shows in that row and nowhere else.",
          "Along a diagonal: the calendar year. Higher repair prices, a court ruling or a new claims system change payments made in that year, whatever year the accident happened in. Keep these three directions in mind; every signal in this episode is one of them.",
        ],
      },
      run: async (ctx) => {
        const tri = ep03s1State.tri;
        tri.clearLights();
        ep03s1State.notes.replaceChildren();
        for (const cy of [ep03LastCy - 2, ep03LastCy - 1, ep03LastCy]) {
          const shapes = tri.light("diag", cy, "premium", 0.3);
          await Promise.all(shapes.map((s) => sceneFadeIn(ctx, s, 400)));
          await ctx.wait(250);
          if (cy !== ep03LastCy) shapes.forEach((s) => s.remove());
        }
        const g = ep03s1State.notes;
        sceneText(ctx, g, "a calendar-year change:", 1130, 250, { size: 26, tone: "premium" });
        sceneText(ctx, g, "a whole diagonal", 1130, 284, { size: 26, tone: "premium" });
        sceneText(ctx, g, "an accident-year oddity:", 1130, 350, { size: 26, tone: "paid" });
        sceneText(ctx, g, "one row", 1130, 384, { size: 26, tone: "paid" });
        await Promise.all([tri.light("row", 2023, "paid", 0.25)[0], g].map((s) => sceneFadeIn(ctx, s, 500)));
      },
    },
  ],
};

const ep03s2State = { tri: null, grid: null, eq: null };
/** The Tiny ratios with AY2022's 24→36 cell left for decision 1. */
export const ep03Hidden = Object.fromEntries(ep03Years.map((y) => [y, ep03Ages.slice(0, ep03Paid[y].length - 1).map((a) => (y === 2022 && a === 24 ? null : ep03Lr(y, a)))]));

/** Draw the paid triangle and the ratio grid side by side (scene 2 and decision 1). */
export function ep03PairDraw(ctx, values) {
  const tri = ep03Triangle(ctx, { x: 200, cellW: 130, size: 30 });
  const grid = ep03RatioGrid(ctx, { years: ep03Years, ages: ep03Ages, ratios: values, x: 1040, y: 180, cellW: 130, size: 26, title: "Link ratios", unit: "later ÷ earlier, same row" });
  if (values["2022"][1] === null) {
    const c = grid.cell(2022, 1);
    c.value.textContent = "?";
    c.value.style.fill = "var(--tone-accent)";
  }
  return { tri, grid };
}

/** Episode 3, scene 2: link ratios. */
export const ep03Scene2 = {
  id: "ep03-s2",
  title: "Link ratios",
  kind: "film",
  setup(ctx) {
    const drawn = ep03PairDraw(ctx, ep03Hidden);
    ep03s2State.tri = drawn.tri;
    ep03s2State.grid = drawn.grid;
    drawn.grid.group.style.opacity = "0";
  },
  beats: [
    {
      caption: `Divide a cell by the one before it in the same row: that is a link ratio. AY2021 from 24 to 36 months: ${ep03Paid["2021"][2]} ÷ ${ep03Paid["2021"][1]} = ${ep03F(ep03Lr(2021, 24))}.`,
      run: async (ctx) => {
        await Promise.all(ep03s2State.tri.light("cells", [[2021, 1], [2021, 2]], "factor").map((s) => sceneFadeIn(ctx, s, 600)));
        ep03s2State.eq = await ep03Equation(ctx, ["AY2021, 24→36:\u00A0", [`${ep03Paid["2021"][2]}`, "paid"], "÷", [`${ep03Paid["2021"][1]}`, "paid"], "=", [ep03F(ep03Lr(2021, 24)), "factor"]], { x: 200, y: 600, size: 40 });
      },
    },
    {
      caption: `${ep03F(ep03Lr(2021, 24))} means AY2021's paid grew by ${ep03Pct(ep03Lr(2021, 24) - 1)} between 24 and 36 months. Another name for a link ratio is an age-to-age ratio.`,
      more: {
        title: "Why a ratio and not a difference",
        text: [
          `AY2021 paid ${ep03Paid["2021"][2] - ep03Paid["2021"][1]} more between 24 and 36 months. A bigger year would pay more in the same step simply because it is bigger, so differences cannot be compared down a column.`,
          `A ratio removes size: ${ep03Paid["2021"][2]} ÷ ${ep03Paid["2021"][1]} = ${ep03F(ep03Lr(2021, 24))}, a growth of ${ep03Pct(ep03Lr(2021, 24) - 1)}, whatever the year's volume. A ratio of exactly 1 would mean nothing more was paid in that step.`,
          "Ratios are shown to four decimals, rounded half-up, as everywhere in the course.",
        ],
      },
      run: (ctx) => ctx.wait(500),
    },
    {
      caption: "Each pair of neighbours in a row gives one ratio: six from the Tiny Triangle's ten cells. They make a smaller triangle of their own, with one cell left for you.",
      more: {
        title: "All the Tiny Triangle's link ratios",
        text: [
          `12→24: ${ep03Years.filter((y) => ep03Paid[y].length > 1).map((y) => `${ep03Paid[y][1]} ÷ ${ep03Paid[y][0]} = ${ep03F(ep03Lr(y, 12))}`).join("; ")}.`,
          `24→36: AY2021 ${ep03Paid["2021"][2]} ÷ ${ep03Paid["2021"][1]} = ${ep03F(ep03Lr(2021, 24))}; AY2022 is yours to work out.`,
          `36→48: AY2021 ${ep03Paid["2021"][3]} ÷ ${ep03Paid["2021"][2]} = ${ep03F(ep03Lr(2021, 36))}.`,
          "The ratio triangle has one column fewer than the paid triangle, because each ratio needs two neighbouring cells. AY2024 has one cell, so no ratio yet.",
        ],
      },
      run: async (ctx) => {
        if (ep03s2State.eq) ep03s2State.eq.group.remove();
        await sceneFadeIn(ctx, ep03s2State.grid.group, 900);
      },
    },
  ],
};
