/**
 * questions_new.js — episode 7's new quiz generators 1–5, `(rng) => Question`, and the
 * small book they share: each sitting draws fresh premium, CDFs and paid, and computes the
 * Cape Cod with the course's rounding rule (shared/reserving_math.js), so a learner checking
 * by hand gets exactly the marked answer.
 */

import { resCdfs, resFactor, resMoney, resText, resBf } from "../shared/reserving_math.js";

export const ep07qYears = [2021, 2022, 2023, 2024];
const ep07qAgesByRow = [48, 36, 24, 12];

/**
 * A random four-year book: premium, the CDF at each year's latest age, latest paid, and the
 * Cape Cod computed from them (used-up 2 dp, ELR 4 dp, BF reserves).
 *
 * @param {{int: function(number, number): number}} rng Seeded source.
 * @returns {Object} `{ premium, cdf, paid, used, totalUsed, totalPaid, totalPremium, elr, ratios, rows }`.
 */
export function ep07qBook(rng) {
  const f = [rng.int(13000, 17500) / 10000, rng.int(10400, 11600) / 10000, rng.int(10100, 10600) / 10000];
  const byAge = resCdfs(f.map(resFactor));
  const cdf = [byAge[3], byAge[2], byAge[1], byAge[0]];
  const premium = ep07qYears.map(() => rng.int(20, 40) * 10);
  const paid = premium.map((p, i) => Math.round((p * rng.int(60, 88)) / 100 / cdf[i]));
  const used = premium.map((p, i) => resMoney(p / cdf[i]));
  const totalUsed = resMoney(used.reduce((s, u) => s + u, 0));
  const totalPaid = paid.reduce((s, p) => s + p, 0);
  const totalPremium = premium.reduce((s, p) => s + p, 0);
  const elr = resFactor(totalPaid / totalUsed);
  const ratios = paid.map((p, i) => resFactor(p / used[i]));
  return { premium, cdf, paid, used, totalUsed, totalPaid, totalPremium, elr, ratios, rows: resBf(cdf, premium, elr) };
}

/** The book as a quiz picture table. */
export function ep07qTable(book) {
  return {
    kind: "table", title: "AED thousands",
    header: ["AY", "Age", "Premium", "CDF", "Paid"],
    rows: ep07qYears.map((y, i) => [String(y), String(ep07qAgesByRow[i]), String(book.premium[i]), resText(book.cdf[i], 4), String(book.paid[i])]),
  };
}

/** Q1: used-up premium for two years (table). */
export function ep07Q01(rng) {
  const b = ep07qBook(rng);
  return {
    id: "ep07-q01", concept: "Used-up premium = premium ÷ CDF", fromEpisode: 7, format: "table",
    prompt: `AY2022 has premium ${b.premium[1]} and CDF ${resText(b.cdf[1], 4)}; AY2024 has premium ${b.premium[3]} and CDF ${resText(b.cdf[3], 4)}. Fill in each year's used-up premium (2 decimals).`,
    rows: [
      { id: "u22", label: "AY2022 used-up premium", value: null },
      { id: "u24", label: "AY2024 used-up premium", value: null },
    ],
    answer: { u22: b.used[1], u24: b.used[3] }, tolerance: 0.005,
    explain: `Used-up premium = premium ÷ CDF: ${b.premium[1]} ÷ ${resText(b.cdf[1], 4)} = ${resText(b.used[1], 2)}; ${b.premium[3]} ÷ ${resText(b.cdf[3], 4)} = ${resText(b.used[3], 2)}. The youngest year gives up the most.`,
  };
}

/** Q2: the Cape Cod ELR from a small book (table picture). */
export function ep07Q02(rng) {
  const b = ep07qBook(rng);
  return {
    id: "ep07-q02", concept: "The Cape Cod ELR", fromEpisode: 7, format: "numeric",
    prompt: "What is the Cape Cod ELR for this book? Round each used-up premium to 2 decimals and give the ELR to 4 decimals.",
    answer: b.elr, tolerance: 0.00005, unit: "", picture: ep07qTable(b),
    explain: `Used-up premium = premium ÷ CDF: ${b.used.map((u) => resText(u, 2)).join(" + ")} = ${resText(b.totalUsed, 2)}. Total paid ${b.paid.join(" + ")} = ${b.totalPaid}. ELR = ${b.totalPaid} ÷ ${resText(b.totalUsed, 2)} = ${resText(b.elr, 4)}.`,
  };
}

/** Q3: the Cape Cod reserve for one year. */
export function ep07Q03(rng) {
  const b = ep07qBook(rng);
  const i = rng.int(1, 3);
  const r = b.rows[i];
  return {
    id: "ep07-q03", concept: "Cape Cod reserve for one year", fromEpisode: 7, format: "numeric",
    prompt: `The Cape Cod ELR is ${resText(b.elr, 4)}. AY${ep07qYears[i]} has premium ${b.premium[i]} and CDF ${resText(b.cdf[i], 4)}. What is its Cape Cod reserve? Round 1 ÷ CDF to 4 decimals and amounts to 2.`,
    answer: r.reserve, tolerance: 0.005, unit: "",
    explain: `Percentage unpaid = 1 − 1 ÷ ${resText(b.cdf[i], 4)} = 1 − ${resText(r.z, 4)} = ${resText(r.unpaid, 4)}. Expected claims = ${resText(b.elr, 4)} × ${b.premium[i]} = ${resText(r.expected, 2)}. Reserve = ${resText(r.unpaid, 4)} × ${resText(r.expected, 2)} = ${resText(r.reserve, 2)}: BF with the Cape Cod ELR.`,
  };
}

/** Q4: one year's weight in the Cape Cod ELR (bars picture). */
export function ep07Q04(rng) {
  const b = ep07qBook(rng);
  const i = rng.pick([0, 3]);
  const w = resFactor(b.used[i] / b.totalUsed);
  return {
    id: "ep07-q04", concept: "A year's weight in the Cape Cod ELR", fromEpisode: 7, format: "numeric",
    prompt: `The used-up premiums are shown. What weight does AY${ep07qYears[i]}'s own ratio carry in the Cape Cod ELR? Give 4 decimals.`,
    answer: w, tolerance: 0.00005, unit: "",
    picture: { kind: "bars", title: "Used-up premium, AED thousands", rows: ep07qYears.map((y, j) => ({ label: `AY${y}`, value: b.used[j], text: resText(b.used[j], 2), tone: "premium" })) },
    explain: `Weight = used-up ÷ total used-up = ${resText(b.used[i], 2)} ÷ ${resText(b.totalUsed, 2)} = ${resText(w, 4)}. The Cape Cod ELR is the weighted average of paid ÷ used-up with these weights, so mature years, whose premium is fully used up, count more.`,
  };
}

/** Q5: which ratio is the Cape Cod ELR. */
export function ep07Q05(rng) {
  const b = ep07qBook(rng);
  const prior = rng.int(70, 90) / 100;
  const naive = resFactor(b.totalPaid / b.totalPremium);
  const simple = resFactor(b.ratios.reduce((s, r) => s + r, 0) / 4);
  const options = [
    { id: "cc", text: resText(b.elr, 4), why: "Right: total paid ÷ total used-up premium." },
    { id: "naive", text: resText(naive, 4), why: "Wrong: that is total paid ÷ total premium. The young years' premium still waits for its claims, so it is too low." },
    { id: "simple", text: resText(simple, 4), why: "Wrong: that is the simple average of the year ratios, which gives the youngest year as much say as the oldest." },
    { id: "prior", text: resText(prior, 4), why: "Wrong: that is the a priori. The Cape Cod measures its ELR from the data." },
  ];
  const unique = options.filter((o, j) => options.findIndex((p) => p.text === o.text) === j);
  return {
    id: "ep07-q05", concept: "Which ratio is the Cape Cod ELR", fromEpisode: 7, format: "choice",
    prompt: `The a priori ELR is ${resText(prior, 4)}. Which value is the Cape Cod ELR for this book?`,
    answer: "cc", options: rng.shuffle(unique), picture: ep07qTable(b),
    explain: `Used-up premium totals ${resText(b.totalUsed, 2)}; total paid ${b.totalPaid}; ELR = ${b.totalPaid} ÷ ${resText(b.totalUsed, 2)} = ${resText(b.elr, 4)}. Total paid ÷ total premium would be ${resText(naive, 4)}.`,
  };
}
