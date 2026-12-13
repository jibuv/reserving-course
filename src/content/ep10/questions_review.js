/**
 * questions_review.js — episode 10's five review generators, on ideas from episodes 4–9:
 * percentage developed, the tail factor, a Bornhuetter-Ferguson reserve, used-up premium and
 * severity.
 */

import { resRound, resText, resFactor, resBf } from "../shared/reserving_math.js";

/** Q11 (ep 4): percentage developed. */
export function ep10Q11(rng) {
  const cdf = resFactor(rng.int(10500, 20000) / 10000);
  const pct = resRound(100 / cdf, 1);
  return {
    id: "ep10-q11", concept: "Percentage developed = 1 ÷ CDF", fromEpisode: 4, format: "numeric",
    prompt: `A year's latest value sits at an age where the CDF is ${resText(cdf, 4)}. What percentage of its ultimate is already paid? Give 1 decimal.`,
    answer: pct, tolerance: 0.05, unit: "%",
    explain: `Percentage developed = 1 ÷ CDF = 1 ÷ ${resText(cdf, 4)} = ${resText(pct, 1)}%.`,
  };
}

/** Q12 (ep 5): what a tail factor does. */
export function ep10Q12(rng) {
  const tail = rng.pick(["1.0200", "1.0300", "1.0500"]);
  const pct = resText(Number(tail) * 100 - 100, 0);
  return {
    id: "ep10-q12", concept: "A tail factor", fromEpisode: 5, format: "choice",
    prompt: `A tail factor of ${tail} is chosen for the step after the last age in the triangle. What does it say?`, answer: "more",
    options: rng.shuffle([
      { id: "more", text: `About ${pct}% more development is expected after the last age`, why: "Right: the tail factor multiplies the last observed values to reach ultimate." },
      { id: "done", text: "Every claim is already settled at the last age", why: "Wrong: that would be a tail factor of 1.0000." },
      { id: "year", text: "One more accident year will be added", why: "Wrong: a tail factor is about development, not new accident years." },
    ]),
    explain: `A tail factor of ${tail} multiplies the last age's values by ${tail}: ${pct}% more is still to come.`,
  };
}

/** Q13 (ep 6): a Bornhuetter-Ferguson reserve. */
export function ep10Q13(rng) {
  const cdf = resFactor(rng.int(11000, 17000) / 10000);
  const premium = rng.int(200, 400);
  const elr = rng.pick([0.7, 0.75, 0.8, 0.85]);
  const row = resBf([cdf], [premium], elr)[0];
  return {
    id: "ep10-q13", concept: "Bornhuetter-Ferguson reserve", fromEpisode: 6, format: "numeric",
    prompt: `A year has premium ${premium}, an a priori expected loss ratio of ${resText(elr * 100, 0)}% and a CDF of ${resText(cdf, 4)}. Percentage unpaid is 1 − 1 ÷ CDF (4 decimals for 1 ÷ CDF). What is its Bornhuetter-Ferguson reserve? Give 2 decimals.`,
    answer: row.reserve, tolerance: 0.005, unit: "",
    explain: `1 ÷ ${resText(cdf, 4)} = ${resText(row.z, 4)}; percentage unpaid = ${resText(row.unpaid, 4)}. Expected loss = ${resText(elr, 2)} × ${premium} = ${resText(row.expected, 2)}. Reserve = ${resText(row.unpaid, 4)} × ${resText(row.expected, 2)} = ${resText(row.reserve, 2)}.`,
  };
}

/** Q14 (ep 7): used-up premium. */
export function ep10Q14(rng) {
  const cdf = resFactor(rng.int(10500, 17000) / 10000);
  const premium = rng.int(200, 400);
  const used = resRound(premium / cdf, 2);
  return {
    id: "ep10-q14", concept: "Used-up premium", fromEpisode: 7, format: "numeric",
    prompt: `A year's premium is ${premium} and the CDF at its latest age is ${resText(cdf, 4)}. In the Cape Cod method, its used-up premium is premium ÷ CDF. What is it? Give 2 decimals.`,
    answer: used, tolerance: 0.005, unit: "",
    explain: `Used-up premium = ${premium} ÷ ${resText(cdf, 4)} = ${resText(used, 2)}: the part of the premium whose claims have had time to appear.`,
  };
}

/** Q15 (ep 9): severity. */
export function ep10Q15(rng) {
  const count = rng.int(80, 240);
  const severity = rng.int(15, 60) / 10;
  const total = resRound(count * severity, 2);
  return {
    id: "ep10-q15", concept: "Severity = total cost ÷ claim count", fromEpisode: 9, format: "numeric",
    prompt: `An accident year has ${count} claims costing ${resText(total, 2)} in all (AED thousands). What is the severity, the average cost per claim? Give 2 decimals.`,
    answer: severity, tolerance: 0.005, unit: "",
    explain: `Severity = total cost ÷ claim count = ${resText(total, 2)} ÷ ${count} = ${resText(severity, 2)}.`,
  };
}
