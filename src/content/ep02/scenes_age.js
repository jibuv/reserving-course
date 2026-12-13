/**
 * scenes_age.js — episode 2, scenes 3 and 4: development age and the valuation date on one
 * accident year's timeline, then the showpiece: the ledger's cards drop into the grid in date
 * order and the incremental paid triangle assembles itself.
 */

import { ep02T, ep02L, ep02Rows, ep02Row, ep02Date, ep02M, ep02Card, ep02Triangle, ep02Equation, ep02Ages, ep02Years } from "./ep02_world.js";
import { sceneFadeIn, sceneText, sceneWord } from "../shared/scene_draw.js";

const ep02Uy3 = ep02L.uy_example;
const ep02s3Ay = ep02Uy3.ay;
const ep02s3Rows = ep02Uy3.rows.map(ep02Row);
const ep02s3Last = ep02s3Rows[ep02s3Rows.length - 1];
const ep02Val = ep02L.valuation_date;
const ep02s3State = { blocks: null, coins: null, val: null };

/** x for an ISO date on the band: 1 Jan of the accident year at x = 200, 300 units a year. */
function ep02s3X(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  return 200 + (y - ep02s3Ay + (Date.UTC(y, m - 1, d) - Date.UTC(y, 0, 1)) / 86400000 / 365) * 300;
}

/** Episode 2, scene 3: development age. */
export const ep02Scene3 = {
  id: "ep02-s3",
  title: "Development age",
  kind: "film",
  setup(ctx) {
    sceneText(ctx, ctx.root, `Accident year ${ep02s3Ay}, counted from 1 Jan ${ep02s3Ay}`, 200, 140, { size: 30 });
    const blocks = ctx.el("g", { style: "opacity:0" });
    ep02Ages.forEach((age, i) => {
      const x = 200 + i * 300;
      const after = ep02s3Ay + i > Number(ep02Val.slice(0, 4));
      ctx.el("rect", { x: x + 4, y: 300, width: 292, height: 90, rx: 12, style: after ? "fill:none;stroke:rgba(255,255,255,0.3);stroke-width:2;stroke-dasharray:8 8" : "fill:rgba(255,255,255,0.07);stroke:rgba(255,255,255,0.25);stroke-width:2" }, blocks);
      sceneText(ctx, blocks, `${ep02s3Ay + i}`, x + 150, 280, { size: 26, anchor: "middle", cls: "scene-note" });
      sceneText(ctx, blocks, `months ${age - 12} to ${age}`, x + 150, 336, { size: 24, anchor: "middle" });
      sceneText(ctx, blocks, `age ${age}`, x + 150, 440, { size: 30, anchor: "middle", tone: "accent" });
    });
    sceneText(ctx, blocks, "calendar year", 200, 230, { size: 20, cls: "scene-note" });
    ep02s3State.blocks = blocks;
    const coins = ctx.el("g", { style: "opacity:0" });
    ep02s3Rows.forEach((r) => {
      const x = ep02s3X(r.paid_on);
      ctx.el("circle", { cx: x, cy: 368, r: 11, style: "fill:var(--tone-paid)" }, coins);
      sceneText(ctx, coins, `${ep02Date(r.paid_on)}: ${ep02M(r.paid)}`, x, 500, { size: 22, anchor: "middle", tone: "paid" });
    });
    ep02s3State.coins = coins;
    const val = ctx.el("g", { style: "opacity:0" });
    const vx = ep02s3X(ep02Val) + 1;
    ctx.el("line", { x1: vx, x2: vx, y1: 250, y2: 470, style: "stroke:var(--tone-wrong);stroke-width:4" }, val);
    sceneText(ctx, val, `Valuation date ${ep02Date(ep02Val)}`, vx - 12, 240, { size: 24, anchor: "end", tone: "wrong" });
    sceneText(ctx, val, "not in the data yet", vx + 150, 500, { size: 22, anchor: "middle", cls: "scene-note" });
    ep02s3State.val = val;
  },
  beats: [
    {
      caption: "Development age counts months from 1 January of the accident year. A payment in the accident year itself sits at 12 months; one in the next calendar year, at 24.",
      more: {
        title: "The rule, precisely",
        text: [
          "Split the time after 1 January of the accident year into 12-month blocks: months 0 to 12, 12 to 24, 24 to 36 and so on. Each block is a development period. The development age is the month the block ends on.",
          "Because the blocks start on 1 January, each one is exactly one calendar year. A payment made in the accident year itself is in the first block, age 12; in the next calendar year, age 24; and so on.",
          "So age = 12 × (payment year − accident year + 1). An accident on 30 December and one on 2 January of the same year both have their first-year payments at age 12: age is counted from the start of the origin period, not from each accident.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep02s3State.blocks, 900),
    },
    {
      caption: `Each block is a development period; the age names its end. ${ep02Uy3.claim}'s three payments land in three blocks: ages ${ep02s3Rows.map((r) => r.age).join(", ").replace(/, (\d+)$/, " and $1")}.`,
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep02s3State.coins, 700);
        const py = ep02s3Last.paid_on.slice(0, 4);
        await ep02Equation(ctx, ["age", "=", "12", "×", "(", [py, "paid"], "−", [`${ep02s3Ay}`, "accent"], "+", "1", ")", "=", [`${ep02s3Last.age}`, "accent"]], { x: 200, y: 610, size: 40 });
      },
    },
    {
      caption: `The valuation date, ${ep02Date(ep02Val)}, closes the books. Anything paid after it has not happened as far as this valuation knows, so it stays out.`,
      more: {
        title: "What the valuation date fixes",
        text: [
          `A valuation answers: what did we know at ${ep02Date(ep02Val)}? Only transactions dated on or before that day belong in its triangles. A payment made in January afterwards belongs to the next valuation.`,
          `It also fixes how far each row can reach. Accident year ${ep02s3Ay} has three whole calendar years by then, so its ages 12, 24 and 36 are observed and age 48 is still in the future.`,
          "In practice data are often pulled a few weeks after the valuation date; the filter on the payment date keeps the later rows out.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep02s3State.val, 700),
    },
  ],
};

const ep02s4State = { tri: null, sums: {}, cy: null, count: null, placed: 0, out: null };
const ep02s4Included = ep02Rows.filter((r) => r.included);
const ep02s4Trap = ep02Row(ep02L.trap.id);
const ep02s4Inc = ep02T.incremental_paid;
const ep02CardAt = { x: 1110, y: 200 };

/** Drop one card into its cell and add it to the cell's total. */
async function ep02s4Drop(ctx, r) {
  const j = ep02Ages.indexOf(r.age);
  const key = `${r.ay}_${j}`;
  ep02s4State.cy.textContent = `Calendar year ${r.cy}`;
  ep02s4State.placed += 1;
  ep02s4State.count.textContent = `Rows placed: ${ep02s4State.placed} of ${ep02s4Included.length}`;
  const g = ctx.el("g", { style: "opacity:0" });
  ep02Card(ctx, g, r, ep02CardAt.x, ep02CardAt.y);
  sceneText(ctx, g, `→ row ${r.ay}, age ${r.age}`, ep02CardAt.x + 20, ep02CardAt.y + 190, { size: 26, tone: "accent" });
  await sceneFadeIn(ctx, g, 150);
  await ctx.wait(220);
  const cell = ep02s4State.tri.cell(r.ay, j);
  const dx = cell.cx - (ep02CardAt.x + 190);
  const dy = cell.cy - (ep02CardAt.y + 75);
  await ctx.animate(g, [{ transform: "translate(0px, 0px)", opacity: 1 }, { transform: `translate(${dx}px, ${dy}px)`, opacity: 0.1 }], { duration: 420, easing: "ease-in" });
  g.remove();
  ep02s4State.sums[key] = (ep02s4State.sums[key] || 0) + r.paid;
  await ep02s4State.tri.fill(r.ay, j, ep02s4State.sums[key], { tone: "paid", places: 0, ms: 200 });
}

/** Drop every card paid in the given calendar years. */
async function ep02s4DropYears(ctx, years) {
  for (const r of ep02s4Included.filter((x) => years.includes(x.cy))) await ep02s4Drop(ctx, r);
}

/** The sums behind each cell, for More info. */
function ep02s4Sums(year) {
  return ep02Ages.map((age, j) => {
    const ids = ep02L.cells[`${year}_${age}`];
    if (!ids) return null;
    const parts = ids.map((id) => ep02Row(id).paid);
    return `age ${age}: ${parts.join(" + ")} = ${ep02s4Inc[year][j]}`;
  }).filter(Boolean).join("; ");
}

/** Episode 2, scene 4: the triangle assembles itself. */
export const ep02Scene4 = {
  id: "ep02-s4",
  title: "The triangle assembles itself",
  kind: "film",
  setup(ctx) {
    ep02s4State.sums = {};
    ep02s4State.tri = ep02Triangle(ctx, { values: {}, title: "Paid claims, incremental", x: 300, y: 200 });
    ep02s4State.placed = 0;
    ep02s4State.cy = sceneText(ctx, ctx.root, "", ep02CardAt.x, 125, { size: 28 });
    ep02s4State.count = sceneText(ctx, ctx.root, "", ep02CardAt.x, 165, { size: 22, cls: "scene-note" });
    ep02s4State.out = ctx.el("g", {});
  },
  beats: [
    {
      caption: "Watch the ledger drop into the grid in date order. Each card goes to its accident year's row and its age's column, and the cell adds it up. First, 2021 and 2022.",
      run: (ctx) => ep02s4DropYears(ctx, [2021, 2022]),
    },
    {
      caption: "Calendar year 2023. Look where the cards land: one calendar year's payments fall on one slanting line of cells, a step lower in each younger row.",
      run: (ctx) => ep02s4DropYears(ctx, [2023]),
    },
    {
      caption: `Calendar year 2024 fills the longest slanting line, from AY2021 at 48 months to AY2024 at 12. That is ${ep02s4Included.length} rows placed.`,
      run: (ctx) => ep02s4DropYears(ctx, [2024]),
    },
    {
      caption: `The last card is dated ${ep02Date(ep02s4Trap.paid_on)}, after the valuation date. It is not part of this valuation, so it stays out of the grid.`,
      run: async (ctx) => {
        const g = ctx.el("g", { style: "opacity:0" }, ep02s4State.out);
        ep02Card(ctx, g, ep02s4Trap, ep02CardAt.x, ep02CardAt.y);
        await sceneFadeIn(ctx, g, 300);
        await ctx.wait(400);
        await ctx.animate(g, [{ transform: "translate(0px, 0px)" }, { transform: "translate(0px, 260px)" }], { duration: 600, easing: "ease-out" });
        await ctx.animate(g, [{ opacity: 1 }, { opacity: 0.45 }], { duration: 300 });
        const note = sceneText(ctx, ep02s4State.out, `Left out: after ${ep02Date(ep02Val)}`, ep02CardAt.x, 650, { size: 24, tone: "wrong" });
        await sceneFadeIn(ctx, note, 400);
      },
    },
    {
      caption: `${sceneWord(Object.keys(ep02L.cells).length, true)} cells, each the sum of its cards. This is the incremental paid triangle: what was paid in each development period, not the running total.`,
      more: {
        title: "Every cell, added up",
        text: ep02Years.map((y) => `AY${y}: ${ep02s4Sums(y)}.`).concat([
          `The latest values in every row add up to the ledger's total: ${ep02M(ep02L.total_paid)}. Nothing is lost and nothing counted twice; the one row after the valuation date is the only one left out.`,
        ]),
      },
      run: (ctx) => Promise.all(ep02s4State.tri.light("cells", ep02Years.flatMap((y, i) => ep02Ages.slice(0, 4 - i).map((_, j) => [y, j])), "paid", 0.12).map((s) => sceneFadeIn(ctx, s, 600))),
    },
  ],
};
