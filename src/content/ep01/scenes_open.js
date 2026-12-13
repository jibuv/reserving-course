/**
 * scenes_open.js — episode 1, scene 1: premium now, claims later; the reserve; a small motor
 * insurer's last four years (the running example's introduction page); the valuation date.
 */

import { ep01T, ep01Years, ep01Case, ep01Latest, ep01K } from "./ep01_world.js";
import { sceneFadeIn, sceneFadeOut, sceneText } from "../shared/scene_draw.js";

const ep01s1State = { road: null, gap: null, book: null, stamp: null, row: null };
const ep01s1Bills = [640, 930, 1320];

/** The money line: premium in at the start, claims paid out over the years after. */
function ep01s1Road(ctx) {
  const g = ctx.el("g", { style: "opacity:0" });
  ctx.el("line", { x1: 150, y1: 360, x2: 1450, y2: 360, style: "stroke:var(--colour-paper);stroke-width:4;stroke-opacity:0.6" }, g);
  ctx.el("path", { d: "M1450 346 L1474 360 L1450 374 Z", style: "fill:var(--colour-paper);fill-opacity:0.6" }, g);
  sceneText(ctx, g, "time", 1470, 404, { anchor: "end", size: 22 });
  ctx.el("circle", { cx: 220, cy: 360, r: 34, style: "fill:var(--tone-premium)" }, g);
  sceneText(ctx, g, "Premium in", 220, 290, { anchor: "middle", tone: "premium", size: 28 });
  sceneText(ctx, g, "at the start", 220, 450, { anchor: "middle", size: 22 });
  ctx.el("path", { d: "M430 330 L446 352 L472 344 L456 366 L474 388 L446 378 L432 402 L428 374 L402 368 L426 356 Z", style: "fill:var(--tone-accent)" }, g);
  sceneText(ctx, g, "A crash", 438, 290, { anchor: "middle", tone: "accent", size: 28 });
  ep01s1Bills.forEach((x, i) => {
    ctx.el("rect", { x: x - 26, y: 334, width: 52, height: 52, rx: 8, style: "fill:var(--tone-paid)" }, g);
    sceneText(ctx, g, ["Bill paid", "Bill paid", "Last bill paid"][i], x, 290, { anchor: "middle", tone: "paid", size: 26 });
  });
  sceneText(ctx, g, "months later", ep01s1Bills[0], 450, { anchor: "middle", size: 22 });
  sceneText(ctx, g, "sometimes years later", ep01s1Bills[2], 450, { anchor: "middle", size: 22 });
  return g;
}

/** The gap between the crash and the last bill: what the insurer owes and has not paid. */
function ep01s1Gap(ctx) {
  const g = ctx.el("g", { style: "opacity:0" });
  ctx.el("rect", { x: 470, y: 500, width: ep01s1Bills[2] - 470, height: 56, rx: 12, style: "fill:var(--tone-reserve);fill-opacity:0.3;stroke:var(--tone-reserve);stroke-width:3" }, g);
  sceneText(ctx, g, "Reserve: owed for a crash that has happened, not yet paid", 500, 538, { tone: "reserve", size: 28 });
  return g;
}

/** The small motor book: one row per year, latest paid, case reserves, incurred. */
function ep01s1Book(ctx) {
  const g = ctx.el("g", { style: "opacity:0" });
  sceneText(ctx, g, "A small motor insurer's last four years", 200, 130, { size: 40, cls: "scene-title" });
  sceneText(ctx, g, "AED thousands, as recorded on the valuation date", 200, 172, { cls: "scene-note", size: 22 });
  const cols = [
    { x: 260, label: "Year", tone: null },
    { x: 560, label: "Paid so far", tone: "paid" },
    { x: 900, label: "Case reserves", tone: "case" },
    { x: 1240, label: "Incurred so far", tone: "incurred" },
  ];
  cols.forEach((c) => sceneText(ctx, g, c.label, c.x, 240, { anchor: "middle", size: 28, tone: c.tone || undefined }));
  ep01Years.forEach((year, i) => {
    const y = 300 + i * 64;
    ctx.el("rect", { x: 160, y: y - 40, width: 1240, height: 56, rx: 10, style: "fill:rgba(255,255,255,0.05)" }, g);
    const vals = [`${year}`, ep01K(ep01Latest("paid", year)), ep01K(ep01Case[`${year}`]), ep01K(ep01Latest("incurred", year))];
    vals.forEach((v, j) => sceneText(ctx, g, v, cols[j].x, y, { anchor: "middle", size: 32, tone: cols[j].tone || undefined }));
  });
  return g;
}

/** Episode 1, scene 1: premium now, claims later. */
export const ep01Scene1 = {
  id: "ep01-s1",
  title: "Premium now, claims later",
  kind: "film",
  setup(ctx) {
    ep01s1State.road = ep01s1Road(ctx);
    ep01s1State.gap = ep01s1Gap(ctx);
    ep01s1State.book = ep01s1Book(ctx);
    const stamp = ctx.el("g", { style: "opacity:0" });
    ctx.el("rect", { x: 420, y: 560, width: 760, height: 70, rx: 14, style: "fill:none;stroke:var(--tone-accent);stroke-width:3;stroke-dasharray:10 8" }, stamp);
    sceneText(ctx, stamp, `Valuation date: 31 December ${ep01Years[ep01Years.length - 1]}`, 800, 607, { anchor: "middle", tone: "accent", size: 34 });
    ep01s1State.stamp = stamp;
    ep01s1State.row = ctx.el("rect", { x: 160, y: 388, width: 1240, height: 56, rx: 10, style: "opacity:0;fill:none;stroke:var(--tone-accent);stroke-width:3" });
  },
  beats: [
    {
      caption: "An insurer is paid first and pays later. The premium arrives when the policy starts; the bills for a crash arrive months, sometimes years, afterwards.",
      run: (ctx) => sceneFadeIn(ctx, ep01s1State.road, 900),
    },
    {
      caption: "Between the crash and the last bill the insurer owes money it has not yet paid. The amount it sets aside for that debt is the reserve.",
      more: {
        title: "What a reserve is",
        text: [
          "A reserve is not savings and not profit. It is a debt: the insurer's best judgement of what it will still have to pay for crashes that have already happened, whether or not anyone has told it yet.",
          "The premium for a year of cover arrives at the start. Crashes happen during the year, and their bills are paid over the months and years that follow. On any given day, part of the cost of past crashes is still unpaid. The reserve is that unpaid part, written into the accounts as a liability.",
          "Because the bills have not arrived, the reserve has to be estimated. That estimate is what this course teaches you to make, check and explain.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep01s1State.gap, 800),
    },
    {
      caption: "Meet a small motor insurer's last four years, one row per year. Real books are far bigger; these numbers were chosen so every sum fits on a page.",
      more: {
        title: "The book you will use all course",
        text: [
          `Each row is the claims from crashes in one year, ${ep01Years[0]} to ${ep01Years[ep01Years.length - 1]}, in AED thousands, so ${ep01K(ep01Latest("paid", 2021))} means AED ${ep01Latest("paid", 2021)},000.`,
          `Paid so far is what has already been paid out for that year's crashes. Case reserves are the claims handlers' estimates of what is still to pay on claims they know about. Incurred is the two added: for ${ep01Years[2]}, ${ep01K(ep01Latest("paid", 2023))} + ${ep01K(ep01Case["2023"])} = ${ep01K(ep01Latest("incurred", 2023))}.`,
          "A real motor book has hundreds of thousands of claims and ten or more years. This one is tiny on purpose: every method in the course is first worked on it by hand, then run in Python on real data.",
        ],
      },
      run: async (ctx) => {
        await Promise.all([sceneFadeOut(ctx, ep01s1State.road, 400), sceneFadeOut(ctx, ep01s1State.gap, 400)]);
        await sceneFadeIn(ctx, ep01s1State.book, 800);
      },
    },
    {
      caption: `Every figure is a snapshot on one day, the valuation date: here 31 December ${ep01Years[ep01Years.length - 1]}. Later payments and reports are not in it. The crash ahead happened in ${ep01Years[2]}.`,
      more: {
        title: "The valuation date",
        text: [
          "Claims data never stands still: payments are made and estimates change every day. So every reserve is calculated as at a stated date, the valuation date, using only what was known by the end of that day.",
          `This book is valued at 31 December ${ep01Years[ep01Years.length - 1]}. The ${ep01Years[ep01Years.length - 1]} row has had at most one year to show its claims, the ${ep01Years[0]} row four years. Later rows are less complete, which is why the same date matters for every figure you compare.`,
          `The crash you are about to follow happened in ${ep01Years[2]}. Its story is told on its own, in whole dirhams: an illustration whose amounts are not added into this table.`,
        ],
      },
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep01s1State.stamp, 700);
        await sceneFadeIn(ctx, ep01s1State.row, 500);
      },
    },
  ],
};

/** For tests: the book shown on the introduction page covers every year. */
export const ep01BookYears = ep01T.years;
