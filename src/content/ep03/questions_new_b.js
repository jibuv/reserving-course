/**
 * questions_new_b.js — episode 3's quiz generators 6–10: order years by settlement, spot
 * the error in worked link ratios, fill a row of link ratios, what a stable column means, and
 * growth in percent from a link ratio.
 */

import { resRandomTriangle, resFactor, resRound, resText } from "../shared/reserving_math.js";

const ep03qbYears = [2021, 2022, 2023, 2024];
const ep03qbAges = [12, 24, 36, 48];

/** Q6: order years from least to most settled by paid-to-incurred. */
export function ep03Q06(rng) {
  const rows = ep03qbYears.map((year, i) => {
    const inc = rng.int(160, 240);
    const paid = Math.round(inc * (0.95 - 0.05 * i + rng.int(0, 30) / 1000));
    return { id: `y${year}`, year, paid, inc, r: resFactor(paid / inc) };
  });
  const sorted = [...rows].sort((a, b) => a.r - b.r);
  const items = rows.map((r) => ({ id: r.id, text: `AY${r.year}: paid ${r.paid}, incurred ${r.inc}` }));
  return {
    id: "ep03-q06", concept: "Paid-to-incurred as a picture of settlement", fromEpisode: 3, format: "order",
    prompt: "Order these accident years from the least settled to the most settled, by paid-to-incurred ratio.",
    items: rng.shuffle(items), answer: sorted.map((r) => r.id),
    explain: `Paid ÷ incurred: ${sorted.map((r) => `AY${r.year} ${r.paid} ÷ ${r.inc} = ${resText(r.r, 4)}`).join("; ")}. The lower the ratio, the more of what is known is still to be paid.`,
  };
}

/** Q7: spot the error in a row of worked link ratios. */
export function ep03Q07(rng) {
  const tri = resRandomTriangle(rng);
  const row = tri[0];
  const bad = rng.int(0, 1);
  const kind = rng.pick(["flip", "skip"]);
  const step = (j) => `${ep03qbAges[j]}→${ep03qbAges[j + 1]}`;
  const line = (j, top, bottom) => `${step(j)}: ${top} ÷ ${bottom} = ${resText(resFactor(top / bottom), 4)}`;
  const lines = [0, 1, 2].map((j) => {
    if (j !== bad) return { id: `l${j}`, text: line(j, row[j + 1], row[j]) };
    if (kind === "flip") return { id: `l${j}`, text: line(j, row[j], row[j + 1]) };
    return { id: `l${j}`, text: line(j, row[j + 2], row[j]) };
  });
  return {
    id: "ep03-q07", concept: "Spotting an error in link ratios", fromEpisode: 3, format: "spotError",
    prompt: `AY2021's paid is ${row.join(", ")} at 12, 24, 36 and 48 months. One line of its link ratios is wrong. Which?`,
    lines, answer: `l${bad}`,
    explain: `Each link ratio is a cell over its neighbour before it: ${ep03qbAges[bad]}→${ep03qbAges[bad + 1]} should be ${row[bad + 1]} ÷ ${row[bad]} = ${resText(resFactor(row[bad + 1] / row[bad]), 4)}.`,
  };
}

/** Q8: fill a row's link ratios. */
export function ep03Q08(rng) {
  const tri = resRandomTriangle(rng);
  const i = rng.int(0, 1);
  const row = tri[i];
  const r1 = resFactor(row[1] / row[0]);
  const r2 = resFactor(row[2] / row[1]);
  return {
    id: "ep03-q08", concept: "A row of link ratios", fromEpisode: 3, format: "table",
    prompt: `AY${ep03qbYears[i]}'s cumulative paid is ${row.slice(0, 3).join(", ")} at 12, 24 and 36 months. Fill in its link ratios (4 decimals).`,
    rows: [
      { id: "r1", label: "12 → 24 months", value: null },
      { id: "r2", label: "24 → 36 months", value: null },
    ],
    answer: { r1, r2 }, tolerance: 0.00005,
    explain: `${row[1]} ÷ ${row[0]} = ${resText(r1, 4)}; ${row[2]} ÷ ${row[1]} = ${resText(r2, 4)}.`,
  };
}

/** Q9: what a stable column means. */
export function ep03Q09(rng) {
  const base = 1.45 + rng.int(0, 10) / 100;
  const col = [0, 1, 2, 3].map(() => resFactor(base + rng.int(-6, 6) / 1000));
  return {
    id: "ep03-q09", concept: "What a stable column means", fromEpisode: 3, format: "choice",
    prompt: `The link ratios from 12 to 24 months for four accident years are ${col.map((c) => resText(c, 4)).join(", ")}. What does this column tell you?`,
    answer: "stable",
    options: rng.shuffle([
      { id: "stable", text: "The years grew alike at this age, so a younger year will probably grow the same way", why: "Right: a stable column means development at that age is a property of the age, shared by the years." },
      { id: "cy", text: "There is a calendar-year effect", why: "Wrong: a calendar-year effect shows as one diagonal out of line, not a calm column." },
      { id: "slow", text: "Claims are settling more slowly every year", why: "Wrong: that would show as ratios drifting upwards from older to younger years." },
      { id: "nothing", text: "Nothing: ratios from different years cannot be compared", why: "Wrong: a column compares the years at the same age, which is exactly like with like." },
    ]),
    picture: { kind: "bars", title: "12 → 24 link ratios", rows: col.map((c, i) => ({ label: `AY${2020 + i}`, value: c, text: resText(c, 4), tone: "factor" })) },
    explain: `The ratios sit within ${resText(Math.max(...col) - Math.min(...col), 4)} of each other with no drift: a stable column.`,
  };
}

/** Q10: growth in percent from a link ratio. */
export function ep03Q10(rng) {
  const a = rng.int(120, 220);
  const b = a + rng.int(4, 40);
  const r = resFactor(b / a);
  const pct = resRound((r - 1) * 100, 1);
  return {
    id: "ep03-q10", concept: "What a link ratio means", fromEpisode: 3, format: "numeric",
    prompt: `An accident year's cumulative paid is ${a} at 24 months and ${b} at 36 months. By what percentage did it grow in that step? Use the link ratio to 4 decimals; give 1 decimal.`,
    answer: pct, tolerance: 0.05, unit: "%",
    explain: `Link ratio = ${b} ÷ ${a} = ${resText(r, 4)}. Growth = (${resText(r, 4)} − 1) × 100 = ${resText(pct, 1)}%.`,
  };
}
