/**
 * scenes_open.js — episode 2, scenes 1 and 2: the claims desk's ledger (one row per
 * transaction), and origin periods (accident, underwriting and report year) on one claim's
 * timeline.
 */

import { ep02L, ep02Rows, ep02Ledger, ep02Date, ep02M, ep02List, ep02Tag } from "./ep02_world.js";
import { sceneFadeIn, sceneText, sceneWord } from "../shared/scene_draw.js";

const ep02s1Shown = ep02Rows.slice(0, 8);
const ep02s1Claim = ep02s1Shown[0].claim;
const ep02s1Same = ep02s1Shown.filter((r) => r.claim === ep02s1Claim);
const ep02s1State = { table: null, marks: null };

/** Episode 2, scene 1: the ledger. */
export const ep02Scene1 = {
  id: "ep02-s1",
  title: "The claims desk's ledger",
  kind: "film",
  setup(ctx) {
    ep02s1State.marks = ctx.el("g", {});
    ep02s1State.table = ep02Ledger(ctx, ep02s1Shown, { x: 210, y: 140 });
    ep02s1State.table.lines.forEach((g) => { g.style.opacity = "0"; });
    sceneText(ctx, ctx.root, `First ${ep02s1Shown.length} of ${ep02L.n_rows} rows · amounts in AED thousands`, 210, 600, { size: 22, cls: "scene-note" });
  },
  beats: [
    {
      caption: `The claims desk keeps a ledger: one row each time money is paid or a case estimate changes. Here are its first ${sceneWord(ep02s1Shown.length)} rows, in date order.`,
      more: {
        title: "What each column holds",
        text: [
          "Row: the transaction's own number. Claim: the claim file it belongs to. Accident: the date the crash happened. Reported: the date the insurer heard about it. Paid on: the date the money moved.",
          `Paid: the amount paid that day, in AED thousands (${ep02M(ep02Rows[0].paid)} is AED ${(ep02Rows[0].paid * 1000).toLocaleString("en-GB")}). Case change: how much the claims handler raised (+) or lowered (−) the case reserve on that claim that day. A dash means no change.`,
          "Every number in a triangle starts life as rows like these. Nothing is typed into a triangle by hand: it is added up from the ledger.",
        ],
      },
      run: async (ctx) => {
        for (const g of ep02s1State.table.lines.values()) {
          await sceneFadeIn(ctx, g, 250);
        }
      },
    },
    {
      caption: `One claim, many rows. Claim ${ep02s1Claim} appears as ${ep02List(ep02s1Same.map((r) => r.id))}: a payment each time, and its case estimate moves as the claim goes on.`,
      run: async (ctx) => {
        const t = ep02s1State.table;
        const shapes = ep02s1Same.map((r) => {
          const i = ep02s1Shown.indexOf(r);
          return ctx.el("rect", { x: 196, y: 140 + 50 + i * t.step - 32, width: 1210, height: 44, rx: 10, style: "fill:var(--tone-accent);fill-opacity:0.18" }, ep02s1State.marks);
        });
        await Promise.all(shapes.map((s) => sceneFadeIn(ctx, s, 600)));
      },
    },
    {
      caption: `Each row carries three dates: the accident, the report and the payment. The ${ep02L.n_rows} rows of the ledger hold every payment in the Tiny Triangle, valued at 31 December 2024.`,
      more: {
        title: "A teaching ledger",
        text: [
          `This ledger has ${ep02L.n_rows} rows on ${ep02L.n_claims} claim files. To fit on a page, the Tiny Triangle's payments are bundled into a few large rows; a real motor ledger has a row for every payment on every claim, often hundreds of thousands of them.`,
          `Its ${ep02L.n_included} rows dated up to the valuation date add up to ${ep02M(ep02L.total_paid)}: every payment the Tiny Triangle has seen. One more row is dated after it, and you will see what happens to it.`,
          "The method is the same at any size: give every row a year and an age from its dates, then add.",
        ],
      },
      run: async (ctx) => {
        const t = ep02s1State.table;
        const bands = ["Accident", "Reported", "Paid on"].map((name) => ctx.el("rect", {
          x: t.cols[name] - 10, y: 108, width: 180, height: 50 + ep02s1Shown.length * t.step - 10, rx: 12,
          style: "fill:var(--tone-accent);fill-opacity:0.12",
        }, ep02s1State.marks));
        await Promise.all(bands.map((s) => sceneFadeIn(ctx, s, 600)));
      },
    },
  ],
};

const ep02Uy = ep02L.uy_example;
const ep02Late = ep02L.late_report;
const ep02UyRows = ep02Uy.rows.map((id) => ep02Rows.find((r) => r.id === id));
const ep02Report = ep02UyRows[0].report;

/** x on the timeline for an ISO date: 2021 starts at x = 200, 300 units a year. */
function ep02s2X(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  const day = (Date.UTC(y, m - 1, d) - Date.UTC(y, 0, 1)) / 86400000;
  return 200 + (y - 2021 + day / 365) * 300;
}

const ep02s2State = { axis: null, ay: null, uy: null, late: null, accident: null, policy: null };

/** A dot on the axis with a leader line up to a label. */
function ep02s2Mark(ctx, parent, iso, labelY, text, anchor, tone) {
  const g = ctx.el("g", {}, parent);
  const x = ep02s2X(iso);
  ctx.el("line", { x1: x, x2: x, y1: 300, y2: labelY + 8, style: "stroke:rgba(255,255,255,0.35);stroke-width:2" }, g);
  ctx.el("circle", { cx: x, cy: 300, r: 9, style: `fill:var(--tone-${tone})` }, g);
  sceneText(ctx, g, text, anchor === "end" ? x + 8 : x + 16, labelY, { size: 24, anchor, tone });
  return g;
}

/** Episode 2, scene 2: origin periods. */
export const ep02Scene2 = {
  id: "ep02-s2",
  title: "Which year does a claim belong to?",
  kind: "film",
  setup(ctx) {
    const axis = ctx.el("g", {});
    ctx.el("line", { x1: 200, x2: 1400, y1: 300, y2: 300, style: "stroke:rgba(255,255,255,0.6);stroke-width:3" }, axis);
    [2021, 2022, 2023, 2024].forEach((y, i) => {
      ctx.el("line", { x1: 200 + i * 300, x2: 200 + i * 300, y1: 288, y2: 312, style: "stroke:rgba(255,255,255,0.6);stroke-width:2" }, axis);
      sceneText(ctx, axis, `${y}`, 350 + i * 300, 345, { size: 26, anchor: "middle", cls: "scene-note" });
    });
    sceneText(ctx, axis, `Claim ${ep02Uy.claim}`, 200, 110, { size: 30 });
    ep02s2State.policy = ep02s2Mark(ctx, axis, ep02Uy.policy, 250, `Policy written ${ep02Date(ep02Uy.policy)}`, "end", "premium");
    ep02s2State.accident = ep02s2Mark(ctx, axis, ep02Uy.accident, 160, `Accident ${ep02Date(ep02Uy.accident)}`, "start", "accent");
    ep02s2Mark(ctx, axis, ep02Report, 205, `Reported ${ep02Date(ep02Report)}`, "start", "prompt");
    ep02UyRows.forEach((r) => {
      const x = ep02s2X(r.paid_on);
      ctx.el("rect", { x: x - 4, y: 300, width: 8, height: 50, style: "fill:var(--tone-paid)" }, axis);
      sceneText(ctx, axis, `paid ${ep02M(r.paid)}`, x, 385, { size: 22, anchor: "middle", tone: "paid" });
    });
    axis.style.opacity = "0";
    ep02s2State.axis = axis;
    ep02s2State.ay = ep02Tag(ctx, ctx.root, `Accident year ${ep02Uy.ay}`, 380, 480, { tone: "accent" });
    ep02s2State.uy = ep02Tag(ctx, ctx.root, `Underwriting year ${ep02Uy.uy}`, 930, 480, { tone: "premium" });
    ep02s2State.ay.style.opacity = "0";
    ep02s2State.uy.style.opacity = "0";
    const late = ctx.el("g", { style: "opacity:0" });
    const lx = 200 + 2 * 300;
    ctx.el("line", { x1: lx, x2: lx, y1: 560, y2: 640, style: "stroke:rgba(255,255,255,0.5);stroke-width:2;stroke-dasharray:6 6" }, late);
    ctx.el("line", { x1: 500, x2: 1100, y1: 600, y2: 600, style: "stroke:rgba(255,255,255,0.4);stroke-width:2" }, late);
    ctx.el("circle", { cx: ep02s2X(ep02Late.accident), cy: 600, r: 9, style: "fill:var(--tone-accent)" }, late);
    ctx.el("circle", { cx: ep02s2X(ep02Late.report), cy: 600, r: 9, style: "fill:var(--tone-prompt)" }, late);
    sceneText(ctx, late, `${ep02Late.claim}: accident ${ep02Date(ep02Late.accident)}`, lx - 30, 590, { size: 24, anchor: "end", tone: "accent" });
    sceneText(ctx, late, `reported ${ep02Date(ep02Late.report)}`, lx + 30, 590, { size: 24 });
    sceneText(ctx, late, `accident year ${ep02Late.accident.slice(0, 4)}`, lx - 30, 640, { size: 22, anchor: "end", cls: "scene-note" });
    sceneText(ctx, late, `report year ${ep02Late.report.slice(0, 4)}`, lx + 30, 640, { size: 22, cls: "scene-note" });
    ep02s2State.late = late;
  },
  beats: [
    {
      caption: `A triangle groups claims into origin periods: the year each claim belongs to. Claim ${ep02Uy.claim} could belong to ${ep02Uy.uy} or ${ep02Uy.ay}, depending on which date you ask.`,
      run: (ctx) => sceneFadeIn(ctx, ep02s2State.axis, 900),
    },
    {
      caption: `Accident year asks: what will the accidents of one year cost? ${ep02Uy.claim} crashed on ${ep02Date(ep02Uy.accident)}, so it is accident year ${ep02Uy.ay}. The Tiny Triangle uses accident years.`,
      more: {
        title: "Why reserving usually uses accident years",
        text: [
          "An accident year collects every claim whose accident happened between 1 January and 31 December of that year, whatever policy it came from and whenever it was reported.",
          "That matches what the reserve is for: claims that have already happened by the valuation date. Every accident year up to the valuation date is complete in the sense that no new accidents can join it; only its payments and reports are still to come.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep02s2State.ay, 700),
    },
    {
      caption: `Underwriting year asks: how did the policies sold in one year turn out? ${ep02Uy.claim}'s policy was written on ${ep02Date(ep02Uy.policy)}: underwriting year ${ep02Uy.uy}.`,
      more: {
        title: "One policy, two accident years",
        text: [
          `A one-year policy written on ${ep02Date(ep02Uy.policy)} covers accidents until the end of September the next year. Its claims fall partly in accident year ${ep02Uy.uy} and partly in accident year ${ep02Uy.ay}.`,
          `So the same payments group differently. ${ep02Uy.claim}'s three payments, ${ep02M(ep02L.uy_example.paid)} in all, sit in the ${ep02Uy.ay} row of an accident-year triangle and in the ${ep02Uy.uy} row of an underwriting-year one.`,
          "Underwriting years suit pricing: they keep each year's rates with the claims they paid for. They are also slower to finish, because accidents keep joining an underwriting year until its last policy expires.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep02s2State.uy, 700),
    },
    {
      caption: `Report year asks: what reached the desk in one year? ${ep02Late.claim} crashed on ${ep02Date(ep02Late.accident)} but was reported on ${ep02Date(ep02Late.report)}: accident year ${ep02Late.accident.slice(0, 4)}, report year ${ep02Late.report.slice(0, 4)}.`,
      more: {
        title: "What a report-year triangle can and cannot see",
        text: [
          "A report year collects claims by the date the insurer heard of them. Every claim in it has been reported, so it can never contain a claim nobody has told the insurer about.",
          "That makes report years useful for watching how case estimates on known claims grow (IBNER), but blind to pure IBNR. A reserve for unreported claims needs accident years (or underwriting years).",
          "Whichever basis you pick, use it for every row of one triangle. Mixing bases puts the same claim in two rows, or in none.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep02s2State.late, 800),
    },
  ],
};
