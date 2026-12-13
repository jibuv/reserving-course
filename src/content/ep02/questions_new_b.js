/**
 * questions_new_b.js — episode 2's new quiz generators 6–10: which rows a valuation keeps,
 * the calendar year of a cell, spot the error in placing a payment, a diagonal's total, and
 * the steps from ledger to triangle.
 */

import { ep02qDate, ep02qYears, ep02qAges, ep02qTable } from "./questions_new.js";

/** Q6: which transactions belong in a triangle valued 31 Dec 2024. */
export function ep02Q06(rng) {
  const rows = [
    { y: 2024, m: 12, d: 31 },
    { y: 2025, m: 1, d: rng.int(1, 20) },
    { y: 2024, m: rng.int(1, 11), d: rng.int(1, 28) },
    { y: 2025, m: rng.int(2, 3), d: rng.int(1, 28) },
    { y: rng.int(2022, 2023), m: rng.int(1, 12), d: rng.int(1, 28) },
  ].map((p, i) => {
    const amount = rng.int(5, 60);
    const inside = p.y <= 2024;
    return {
      id: `r${i}`, text: `${amount}.00 paid on ${ep02qDate(p.y, p.m, p.d)}`, inside,
      why: inside ? "Belongs: paid on or before the valuation date." : "Left out: paid after the valuation date, so it belongs to the next valuation.",
    };
  });
  return {
    id: "ep02-q06", concept: "Transactions after the valuation date", fromEpisode: 2, format: "multiSelect",
    prompt: "A paid triangle is valued at 31 Dec 2024. Every claim below had its accident in 2022–2024. Select every payment that belongs in this triangle.",
    options: rng.shuffle(rows.map(({ id, text, why }) => ({ id, text, why }))),
    answer: rows.filter((r) => r.inside).map((r) => r.id),
    explain: "Only transactions dated on or before the valuation date belong in it; 31 Dec 2024 itself is in. Anything dated in 2025 waits for the next valuation.",
  };
}

/** Q7: the calendar year of a cell. */
export function ep02Q07(rng) {
  const ay = rng.int(2014, 2024);
  const k = rng.int(1, Math.min(6, 2025 - ay));
  const age = 12 * k;
  const cy = ay + k - 1;
  return {
    id: "ep02-q07", concept: "Calendar year of a cell", fromEpisode: 2, format: "numeric",
    prompt: `In an accident-year triangle, in which calendar year were the payments in the cell for accident year ${ay} at age ${age} months made?`,
    answer: cy, tolerance: 0, unit: "",
    explain: `Calendar year = accident year + age ÷ 12 − 1 = ${ay} + ${age} ÷ 12 − 1 = ${cy}. Age 12 is the accident year itself.`,
  };
}

/** Q8: spot the error in placing one payment. */
export function ep02Q08(rng) {
  const ay = rng.pick([2021, 2022, 2023]);
  const acc = { y: ay, m: rng.int(6, 10), d: rng.int(1, 28) };
  const kind = rng.pick(["age", "row", "late"]);
  const py = kind === "late" ? 2025 : rng.int(ay + 1, 2024);
  const paid = { y: py, m: kind === "late" ? 1 : rng.int(2, 5), d: rng.int(1, 28) };
  const age = 12 * (py - ay + 1);
  const months = (py - ay) * 12 + paid.m - acc.m - (paid.d < acc.d ? 1 : 0);
  const neutral = { id: "d", text: "Then add the cells along each row to get the cumulative triangle." };
  const lines = {
    age: [
      { id: "a", text: `Accident on ${ep02qDate(acc.y, acc.m, acc.d)}: accident year ${ay}.` },
      { id: "b", text: `Paid on ${ep02qDate(paid.y, paid.m, paid.d)}: on or before the valuation date, 31 Dec 2024.` },
      { id: "c", text: `Age: ${months} months after the accident date, so the payment goes at age ${Math.ceil(months / 12) * 12}.` },
      neutral,
    ],
    row: [
      { id: "a", text: `Policy written 1 Dec ${ay - 1}; accident on ${ep02qDate(acc.y, acc.m, acc.d)}.` },
      { id: "b", text: `So the payment goes in the row for ${ay - 1}, the year the policy was written.` },
      { id: "c", text: `Paid on ${ep02qDate(paid.y, paid.m, paid.d)}: age = 12 × (${py} − ${ay} + 1) = ${age}.` },
      neutral,
    ],
    late: [
      { id: "a", text: `Accident on ${ep02qDate(acc.y, acc.m, acc.d)}: accident year ${ay}.` },
      { id: "b", text: `Paid on ${ep02qDate(paid.y, paid.m, paid.d)}: age = 12 × (${py} − ${ay} + 1) = ${age}.` },
      { id: "c", text: `So the triangle valued 31 Dec 2024 gets it in row ${ay} at age ${age}.` },
      neutral,
    ],
  }[kind];
  const answer = kind === "row" ? "b" : "c";
  const explain = {
    age: `Age counts from 1 January ${ay}, not from the accident date: age = 12 × (${py} − ${ay} + 1) = ${age}.`,
    row: `In an accident-year triangle the row is the accident year, ${ay}. The policy year, ${ay - 1}, is the underwriting year.`,
    late: `The payment is dated after the valuation date, 31 Dec 2024, so this triangle leaves it out. It joins at the next valuation.`,
  }[kind];
  return {
    id: "ep02-q08", concept: "Spotting an error in placing a payment", fromEpisode: 2, format: "spotError",
    prompt: "This places one payment in an accident-year paid triangle valued 31 Dec 2024. One line is wrong. Which?",
    lines, answer, explain,
  };
}

/** Q9: a diagonal's total in an incremental triangle. */
export function ep02Q09(rng) {
  const tri = ep02qYears.map((_, i) => ep02qAges.slice(0, 4 - i).map((__, j) => rng.int([80, 30, 5, 1][j], [180, 80, 30, 12][j])));
  const cy = rng.pick([2022, 2023, 2024]);
  const cells = ep02qYears.map((y, i) => ({ y, j: cy - y, v: tri[i][cy - y] })).filter((c) => c.j >= 0 && c.j < tri[ep02qYears.indexOf(c.y)].length);
  const total = cells.reduce((s, c) => s + c.v, 0);
  return {
    id: "ep02-q09", concept: "A diagonal is a calendar year", fromEpisode: 2, format: "numeric",
    prompt: `The table is incremental paid (AED thousands). How much was paid in calendar year ${cy}, across all accident years?`,
    answer: total, tolerance: 0, unit: "", picture: ep02qTable(tri, "Paid claims, incremental, AED thousands"),
    explain: `Calendar year ${cy} is one diagonal: ${cells.map((c) => `AY${c.y} at ${ep02qAges[c.j]}`).join(", ")}. Add them: ${cells.map((c) => c.v).join(" + ")} = ${total}.`,
  };
}

/** Q10: from ledger to triangle, in order. */
export function ep02Q10(rng) {
  const items = [
    { id: "a", text: "Drop every row dated after the valuation date" },
    { id: "b", text: "Give each row its accident year, from the accident date" },
    { id: "c", text: "Give each row its development age, from the payment date" },
    { id: "d", text: "Add the amounts by accident year and age: the incremental triangle" },
    { id: "e", text: "Take running sums along each row: the cumulative triangle" },
  ];
  return {
    id: "ep02-q10", concept: "From ledger to triangle", fromEpisode: 2, format: "order",
    prompt: "Put the steps from a transaction ledger to a cumulative paid triangle in order.",
    items: rng.shuffle(items), answer: ["a", "b", "c", "d", "e"],
    explain: "Filter by the valuation date → accident year → development age (it needs the accident year) → add up by cell (incremental) → running sums (cumulative).",
  };
}
