/**
 * questions_new.js — episode 2's new quiz generators 1–5, `(rng) => Question`: development
 * age from dates, which cell a payment goes in, cumulative from incremental, incremental
 * from cumulative, and choosing an origin basis. Fresh dates and amounts every sitting.
 */

import { resRandomTriangle } from "../shared/reserving_math.js";

const ep02qMonths = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const ep02qYears = [2021, 2022, 2023, 2024];
export const ep02qAges = [12, 24, 36, 48];

/** A date as words. @param {number} y @param {number} m 1–12 @param {number} d @returns {string} */
export function ep02qDate(y, m, d) { return `${d} ${ep02qMonths[m - 1]} ${y}`; }

/** Whole months completed from one date to another. */
export function ep02qMonthsBetween(a, b) {
  return (b.y - a.y) * 12 + b.m - a.m - (b.d < a.d ? 1 : 0);
}

/** A triangle as a quiz picture table. */
export function ep02qTable(tri, title) {
  return {
    kind: "table", title,
    header: ["AY", ...ep02qAges.map(String)],
    rows: tri.map((row, i) => [String(ep02qYears[i]), ...ep02qAges.map((_, j) => (row[j] === undefined ? "" : String(row[j])))]),
  };
}

/** Q1: development age from an accident date and a payment date. */
export function ep02Q01(rng) {
  const ay = rng.int(2018, 2023);
  const acc = { y: ay, m: rng.int(1, 11), d: rng.int(1, 28) };
  const py = rng.int(ay, 2024);
  const paid = { y: py, m: py === ay ? rng.int(acc.m + 1, 12) : rng.int(1, 12), d: rng.int(1, 28) };
  const age = 12 * (py - ay + 1);
  return {
    id: "ep02-q01", concept: "Development age from dates", fromEpisode: 2, format: "numeric",
    prompt: `A claim's accident happened on ${ep02qDate(acc.y, acc.m, acc.d)}. A payment on it was made on ${ep02qDate(paid.y, paid.m, paid.d)}. At which development age, in months, does the payment sit in an accident-year triangle?`,
    answer: age, tolerance: 0, unit: "months",
    explain: `Age counts from 1 January ${ay}, the start of the accident year, in 12-month blocks. The payment is in calendar year ${py}, block number ${py - ay + 1}: age = 12 × (${py} − ${ay} + 1) = ${age}.`,
  };
}

/** Q2: which cell a payment goes in (each wrong option is a trap). */
export function ep02Q02(rng) {
  const ay = rng.pick([2021, 2022]);
  const policy = { y: ay - 1, m: 12, d: 1 };
  const acc = { y: ay, m: rng.pick([10, 11]), d: rng.int(1, 25) };
  const rep = { y: ay + 1, m: 1, d: rng.int(5, 25) };
  const py = rng.int(ay + 1, 2024);
  const paid = { y: py, m: rng.int(2, 11), d: rng.int(1, 28) };
  const age = 12 * (py - ay + 1);
  const fromAcc = Math.ceil(ep02qMonthsBetween(acc, paid) / 12) * 12;
  const cell = (row, a) => `Row ${row}, age ${a}`;
  const options = [
    { id: "right", text: cell(ay, age), why: "Right: the row is the accident year and the age counts from 1 January of it." },
    { id: "uy", text: cell(policy.y, 12 * (py - policy.y + 1)), why: `Wrong: ${policy.y} is the year the policy was written, its underwriting year, not its accident year.` },
    { id: "ry", text: cell(rep.y, 12 * (py - rep.y + 1)), why: `Wrong: ${rep.y} is the report year. A late-reported claim still belongs to its accident year.` },
    { id: "acc", text: cell(ay, fromAcc), why: "Wrong: that counts the age from the accident date. Age counts from 1 January of the accident year." },
    { id: "cy", text: cell(py, 12), why: `Wrong: ${py} is the payment year. The payment date sets the column, not the row.` },
  ];
  const unique = options.filter((o, i) => options.findIndex((p) => p.text === o.text) === i);
  return {
    id: "ep02-q02", concept: "Placing a payment in the triangle", fromEpisode: 2, format: "choice",
    prompt: `Policy written ${ep02qDate(policy.y, policy.m, policy.d)}; accident ${ep02qDate(acc.y, acc.m, acc.d)}; reported ${ep02qDate(rep.y, rep.m, rep.d)}; paid ${ep02qDate(paid.y, paid.m, paid.d)}. Which cell of an accident-year triangle does the payment go in?`,
    answer: "right", options: rng.shuffle(unique),
    explain: `Row: the accident year, ${ay}. Column: age = 12 × (${py} − ${ay} + 1) = ${age}.`,
  };
}

/** Q3: cumulative from incremental (fill three cells). */
export function ep02Q03(rng) {
  const inc = [rng.int(80, 180), rng.int(30, 80), rng.int(5, 30), rng.int(1, 12)];
  const cum = inc.map((_, j) => inc.slice(0, j + 1).reduce((s, v) => s + v, 0));
  return {
    id: "ep02-q03", concept: "Cumulative from incremental", fromEpisode: 2, format: "table",
    prompt: `An accident year's incremental paid amounts at 12, 24, 36 and 48 months are ${inc.join(", ")} (AED thousands). Fill in its cumulative paid at 24, 36 and 48 months.`,
    rows: [
      { id: "c24", label: "Cumulative at 24 months", value: null },
      { id: "c36", label: "Cumulative at 36 months", value: null },
      { id: "c48", label: "Cumulative at 48 months", value: null },
    ],
    answer: { c24: cum[1], c36: cum[2], c48: cum[3] }, tolerance: 0,
    explain: `Running sum: ${inc[0]}; ${inc[0]} + ${inc[1]} = ${cum[1]}; ${cum[1]} + ${inc[2]} = ${cum[2]}; ${cum[2]} + ${inc[3]} = ${cum[3]}.`,
  };
}

/** Q4: an incremental value from a cumulative triangle. */
export function ep02Q04(rng) {
  const tri = resRandomTriangle(rng);
  const i = rng.int(0, 2);
  const j = rng.int(1, tri[i].length - 1);
  const ans = tri[i][j] - tri[i][j - 1];
  return {
    id: "ep02-q04", concept: "Incremental from cumulative", fromEpisode: 2, format: "numeric",
    prompt: `The table is cumulative paid (AED thousands). How much did AY${ep02qYears[i]} pay in the period from ${ep02qAges[j - 1]} to ${ep02qAges[j]} months?`,
    answer: ans, tolerance: 0, unit: "", picture: ep02qTable(tri, "Paid claims, cumulative, AED thousands"),
    explain: `Incremental = cumulative minus the one just before it in the same row: ${tri[i][j]} − ${tri[i][j - 1]} = ${ans}.`,
  };
}

const ep02qBases = [
  { ask: "Did the policies sold after this year's rate increase make money?", answer: "uy" },
  { ask: "How much will the crashes that happened last year cost in the end?", answer: "ay" },
  { ask: "How have the case estimates on claims we already know about grown since they were reported?", answer: "ry" },
];

/** Q5: choosing an origin basis for a question. */
export function ep02Q05(rng) {
  const s = rng.pick(ep02qBases);
  const why = {
    ay: { right: "Right: accident year groups claims by the date the accident happened.", wrong: "Wrong: accident year groups by accident date, mixing policies sold at different rates or claims reported at different times." },
    uy: { right: "Right: underwriting year keeps each claim with the year its policy was sold.", wrong: "Wrong: underwriting year groups by the year the policy was sold, which answers pricing questions." },
    ry: { right: "Right: report year groups claims by when they reached the desk, so every claim in it is known.", wrong: "Wrong: report year groups by when claims were reported, so it cannot see unreported claims." },
  };
  const options = [["ay", "Accident year"], ["uy", "Underwriting year"], ["ry", "Report year"]].map(([id, text]) => (
    { id, text, why: id === s.answer ? why[id].right : why[id].wrong }
  ));
  return {
    id: "ep02-q05", concept: "Choosing an origin basis", fromEpisode: 2, format: "choice",
    prompt: `Which origin period best answers this question: "${s.ask}"`,
    answer: s.answer, options: rng.shuffle(options),
    explain: "Accident year: what the accidents of a year will cost. Underwriting year: how the policies sold in a year performed. Report year: what reached the desk in a year.",
  };
}
