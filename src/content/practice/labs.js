/**
 * labs.js — The Lab's four build-from-scratch exercises on the Tiny Triangle. Each plays like
 * a short episode: a briefing film that sets the task on the picture, then "The check", a quiz
 * with fresh figures every sitting (lab_checks.js, lab_checks_b.js).
 */

import { bibleFigures } from "../bible/figures.js";
import { triangleDraw } from "../shared/triangle_draw.js";
import { sceneFadeIn, sceneText } from "../shared/scene_draw.js";
import { resText } from "../shared/reserving_math.js";
import { labQ101, labQ102, labQ103, labQ104, labQ201, labQ202, labQ203, labQ204 } from "./lab_checks.js";
import { labQ301, labQ302, labQ303, labQ401, labQ402, labQ403 } from "./lab_checks_b.js";

const labsT = bibleFigures.tiny;
const labsLedger = bibleFigures.ep02.transactions;

/** The Tiny Triangle drawn at a standard place, optionally empty. */
function labsTriangle(ctx, empty = false) {
  const values = empty ? {} : labsT.data.paid;
  return triangleDraw(ctx, ctx.root, { x: 330, y: 200, years: labsT.years, ages: labsT.ages, values, tone: "paid", title: "Tiny Triangle, paid claims", unit: "AED thousands" });
}

/** A short list of lines on the right of the stage. */
function labsList(ctx, lines, tone = "factor") {
  const g = ctx.el("g", { style: "opacity:0" });
  lines.forEach((line, i) => sceneText(ctx, g, line, 1080, 220 + i * 46, { size: i === 0 ? 26 : 22, tone: i === 0 ? tone : undefined }));
  return g;
}

/** Build one briefing scene: a triangle, then a task list. */
function labsScene(id, title, empty, captions, lines, more) {
  const state = { tri: null, list: null };
  return {
    id, title, kind: "film",
    setup(ctx) { state.tri = labsTriangle(ctx, empty); state.list = labsList(ctx, lines); },
    beats: [
      { caption: captions[0], run: (ctx) => ctx.wait(600) },
      { caption: captions[1], more, run: (ctx) => sceneFadeIn(ctx, state.list, 800) },
    ],
  };
}

const labsSample = labsLedger.filter((t) => t.included).slice(0, 3);

/** Exercise 1: build the triangle. */
export const labExercise1 = {
  id: "lab1", number: 15, title: "Build the triangle", kicker: "Exercise 1", quizHeading: "The check", world: "ep02", background: "#0F3D33",
  blurb: "Thirty transactions, one empty grid: place every payment and build the Tiny Triangle.",
  scenes: [labsScene("lab1-s1", "Thirty transactions", true,
    [`Thirty paid transactions sit on the claims desk. The valuation date is 31 December 2024, and the grid is empty.`,
      "For each payment: the row is the accident year, the column the age in which it was paid. Then add each row up as you go."],
    ["Your task", "accident → paid on, amount", ...labsSample.map((t) => `${t.id}: ${t.accident} → ${t.paid_on}, ${t.paid}`), "… and 27 more"],
    { title: "How to place a payment", text: ["Row: the year the accident happened. Column: 12 months if paid in that same calendar year, 24 if paid in the next, and so on. Leave out anything paid after the valuation date.", "Add the payments in each cell to get the incremental triangle, then keep a running total along each row for the cumulative triangle. Check: accident year 2022 should read 125, 180, 203."] })],
  quiz: [labQ101, labQ102, labQ103, labQ104],
  sheet: { lines: [], terms: [] },
};

/** Exercise 2: the chain ladder by hand. */
export const labExercise2 = {
  id: "lab2", number: 16, title: "Run the chain ladder by hand", kicker: "Exercise 2", quizHeading: "The check", world: "ep04", background: "#0E4A52",
  blurb: "Factors, CDFs, ultimates and reserves, with a pencil, then on a triangle you have never seen.",
  scenes: [labsScene("lab2-s1", "Pencil and paper", false,
    ["The Tiny Triangle, paid. Work the chain ladder by hand before you check: no screen, no notebook.",
      "Four steps: column-sum factors, CDFs from the oldest age down, latest × CDF, then the reserve. The check gives you a fresh triangle too."],
    ["Your task", "1. Three age-to-age factors", "2. CDFs at 12, 24, 36, 48", "3. Ultimate for each year", "4. Total reserve"],
    { title: "What you should get", text: [`On the Tiny Triangle: factors ${labsT.paid_cl.factors.map((f) => resText(f.f, 4)).join(", ")}; CDFs ${labsT.ages.map((a) => resText(labsT.paid_cl.cdf[`${a}`], 4)).join(", ")}; total reserve ${resText(labsT.paid_cl.total_reserve, 2)}.`, "Round factors and CDFs to four decimals and amounts to two at each step, as the screens do, and your answers match exactly."] })],
  quiz: [labQ201, labQ202, labQ203, labQ204],
  sheet: { lines: [], terms: [] },
};

/** Exercise 3: BF and Cape Cod by hand. */
export const labExercise3 = {
  id: "lab3", number: 17, title: "BF and Cape Cod by hand", kicker: "Exercise 3", quizHeading: "The check", world: "ep06", background: "#13294B",
  blurb: "Use the chain-ladder CDFs to run Bornhuetter-Ferguson and Cape Cod yourself.",
  scenes: [labsScene("lab3-s1", "Borrowing the CDFs", false,
    ["Both methods start from the chain-ladder CDFs you already have, plus each year's premium.",
      "BF: percentage unpaid × prior loss ratio × premium. Cape Cod: estimate the loss ratio from paid ÷ used-up premium first, then do BF with it."],
    ["Your task", "1. Percentage unpaid per year", "2. BF reserves at a given loss ratio", "3. Used-up premium per year", "4. The Cape Cod loss ratio"],
    { title: "What you should get", text: [`At an 80% prior, BF reserves ${labsT.bf.rows.map((r) => resText(r.reserve, 2)).join(", ")}: ${resText(labsT.bf.total_reserve, 2)} in all.`, `Cape Cod: used-up premium ${labsT.years.map((y) => resText(labsT.cape_cod.used_premium[`${y}`], 2)).join(", ")}; loss ratio ${resText(labsT.cape_cod.elr, 4)}; reserve ${resText(labsT.cape_cod.total_reserve, 2)}.`] })],
  quiz: [labQ301, labQ302, labQ303],
  sheet: { lines: [], terms: [] },
};

/** Exercise 4: cash flows, discounting and A vs E. */
export const labExercise4 = {
  id: "lab4", number: 18, title: "Cash flows, discounting and a check-up", kicker: "Exercise 4", quizHeading: "The check", world: "ep12", background: "#3A2A14",
  blurb: "Turn the reserve into payments by calendar year, discount them, and compare one year with what arrived.",
  scenes: [labsScene("lab4-s1", "From reserve to money", false,
    ["Every projected step is a future payment. Place each in its calendar year: accident year plus age in years, minus one.",
      "Then discount each year's payments to today, and compare the first year's expected payments with what actually arrived."],
    ["Your task", "1. Payments by calendar year", "2. Present value at a given rate", "3. A − E for 2025"],
    { title: "What you should get", text: [`Payments: 2025 ${resText(labsT.cash_flows.flows["2025"], 2)}, 2026 ${resText(labsT.cash_flows.flows["2026"], 2)}, 2027 ${resText(labsT.cash_flows.flows["2027"], 2)}, which add up to the reserve, ${resText(labsT.paid_cl.total_reserve, 2)}.`, `At 3% with payments at year ends, the present value is ${resText(labsT.pv_end_year.pv, 2)}. If 120 arrives in 2025, A − E = ${resText(labsT.ave.difference, 2)}.`] })],
  quiz: [labQ401, labQ402, labQ403],
  sheet: { lines: [], terms: [] },
};

/** The exercises, in order. */
export const labExercises = [labExercise1, labExercise2, labExercise3, labExercise4];
