/**
 * questions_review.js — episode 8's five review generators, on ideas from episodes 3–7: a
 * diagonal against a row, a CDF from incurred factors, an ultimate with a tail factor, a
 * Bornhuetter-Ferguson reserve and a Cape Cod expected loss ratio.
 */

import { resText, resFactor, resMoney, resCdfs, resBf } from "../shared/reserving_math.js";

/** Q11 (ep 3): a diagonal or a row out of line. */
export function ep08Q11(rng) {
  const diag = rng.pick([true, false]);
  return {
    id: "ep08-q11", concept: "Calendar-year effect versus one accident year", fromEpisode: 3, format: "choice",
    prompt: diag
      ? "Every link ratio ending in the latest calendar year is out of line, in every accident year. What does that point to?"
      : "Every link ratio of one accident year is out of line, at every age. What does that point to?",
    answer: diag ? "cy" : "ay",
    options: rng.shuffle([
      { id: "cy", text: "Something that happened in one calendar year", why: diag ? "Right: a diagonal is one calendar year." : "Wrong: a calendar-year effect runs along a diagonal, not along one row." },
      { id: "ay", text: "Something about that one accident year", why: diag ? "Wrong: one accident year lights one row, not a diagonal." : "Right: one row out of line points to that year's own claims." },
      { id: "age", text: "The normal pattern of development by age", why: "Wrong: development by age shows down a column and is the same every year." },
    ]),
    explain: "Rows are accident years, columns are ages, diagonals are calendar years. The shape of the anomaly says where to look.",
  };
}

/** Q12 (ep 4): a CDF from incurred factors. */
export function ep08Q12(rng) {
  const f = [resFactor(rng.int(11500, 14000) / 10000), resFactor(rng.int(10200, 10900) / 10000), resFactor(rng.int(10050, 10300) / 10000)];
  const cdf = resCdfs(f);
  return {
    id: "ep08-q12", concept: "CDF from age-to-age factors", fromEpisode: 4, format: "numeric",
    prompt: `Incurred age-to-age factors are ${f.map((x) => resText(x, 4)).join(", ")} for 12→24, 24→36 and 36→48 months, with no tail. What is the CDF at 24 months? Give 4 decimals.`,
    answer: cdf[1], tolerance: 0.00005, unit: "",
    explain: `From the oldest age down: CDF(36) = ${resText(cdf[2], 4)}; CDF(24) = ${resText(f[1], 4)} × ${resText(cdf[2], 4)} = ${resText(cdf[1], 4)}.`,
  };
}

/** Q13 (ep 5): an ultimate with a tail factor. */
export function ep08Q13(rng) {
  const latest = rng.int(140, 260);
  const tail = resFactor(rng.int(10050, 10400) / 10000);
  const ult = resMoney(latest * tail);
  return {
    id: "ep08-q13", concept: "Ultimate with a tail factor", fromEpisode: 5, format: "numeric",
    prompt: `An accident year has paid ${latest} at 48 months, the oldest age in the triangle. The tail factor beyond 48 months is ${resText(tail, 4)}. What is its ultimate? Give 2 decimals.`,
    answer: ult, tolerance: 0.005, unit: "",
    explain: `Ultimate = latest × tail factor = ${latest} × ${resText(tail, 4)} = ${resText(ult, 2)}; the reserve is ${resText(resMoney(ult - latest), 2)}, not zero.`,
  };
}

/** Q14 (ep 6): a Bornhuetter-Ferguson reserve. */
export function ep08Q14(rng) {
  const cdf = resFactor(rng.int(11000, 18000) / 10000);
  const premium = rng.int(25, 40) * 10;
  const elr = rng.pick([0.7, 0.75, 0.8, 0.85]);
  const [row] = resBf([cdf], [premium], elr);
  return {
    id: "ep08-q14", concept: "Bornhuetter-Ferguson reserve", fromEpisode: 6, format: "numeric",
    prompt: `A year's CDF is ${resText(cdf, 4)}, its premium ${premium} and the ELR ${Math.round(elr * 100)}%. What is its Bornhuetter-Ferguson reserve? Round 1 ÷ CDF and the percentage unpaid to 4 decimals; give 2 decimals.`,
    answer: row.reserve, tolerance: 0.005, unit: "",
    explain: `1 ÷ ${resText(cdf, 4)} = ${resText(row.z, 4)}; unpaid = 1 − ${resText(row.z, 4)} = ${resText(row.unpaid, 4)}; expected = ${resText(elr, 2)} × ${premium} = ${resText(row.expected, 2)}; reserve = ${resText(row.unpaid, 4)} × ${resText(row.expected, 2)} = ${resText(row.reserve, 2)}.`,
  };
}

/** Q15 (ep 7): a Cape Cod expected loss ratio. */
export function ep08Q15(rng) {
  const premium = [rng.int(24, 30) * 10, rng.int(26, 32) * 10, rng.int(28, 34) * 10];
  const cdf = [resFactor(rng.int(10300, 10800) / 10000), resFactor(rng.int(11200, 12500) / 10000), resFactor(rng.int(15000, 18500) / 10000)];
  const used = premium.map((p, i) => resMoney(p / cdf[i]));
  const paid = used.map((u) => Math.round(u * rng.int(68, 86) / 100));
  const sumUsed = resMoney(used.reduce((s, v) => s + v, 0));
  const sumPaid = paid.reduce((s, v) => s + v, 0);
  const elr = resFactor(sumPaid / sumUsed);
  return {
    id: "ep08-q15", concept: "Cape Cod expected loss ratio", fromEpisode: 7, format: "numeric",
    prompt: `Three years have premium ${premium.join(", ")}, CDFs ${cdf.map((c) => resText(c, 4)).join(", ")} and paid ${paid.join(", ")}. Used-up premium is premium ÷ CDF (2 decimals). What is the Cape Cod ELR? Give 4 decimals.`,
    answer: elr, tolerance: 0.00005, unit: "",
    explain: `Used-up premium: ${used.map((u) => resText(u, 2)).join(" + ")} = ${resText(sumUsed, 2)}. ELR = total paid ÷ total used-up = ${sumPaid} ÷ ${resText(sumUsed, 2)} = ${resText(elr, 4)}.`,
  };
}
