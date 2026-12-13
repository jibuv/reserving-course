/**
 * questions_review.js — episode 13's five review generators, on ideas from episodes 4, 6, 9,
 * 10 and 12: ultimate from latest × CDF, the unpaid share, deflating, a coefficient of
 * variation, and a present value.
 */

import { resMoney, resText, resRound } from "../shared/reserving_math.js";

/** Q11 (ep 4): ultimate = latest × CDF. */
export function ep13Q11(rng) {
  const latest = rng.int(90, 260);
  const cdf = rng.int(10300, 18000) / 10000;
  const answer = resMoney(latest * cdf);
  return {
    id: "ep13-q11", concept: "Ultimate from latest × CDF", fromEpisode: 4, format: "numeric",
    prompt: `An accident year has ${latest} paid at its latest age, where the CDF is ${resText(cdf, 4)}. What is its chain-ladder ultimate? Give 2 decimals.`,
    answer, tolerance: 0.005, unit: "",
    explain: `Ultimate = latest × CDF = ${latest} × ${resText(cdf, 4)} = ${resText(answer, 2)}.`,
  };
}

/** Q12 (ep 6): the percentage unpaid. */
export function ep13Q12(rng) {
  const cdf = rng.int(11000, 19000) / 10000;
  const z = Math.round((1 / cdf) * 10000) / 10000;
  const unpaid = Math.round((1 - z) * 10000) / 10000;
  return {
    id: "ep13-q12", concept: "Percentage unpaid", fromEpisode: 6, format: "numeric",
    prompt: `A year's CDF is ${resText(cdf, 4)}. In Bornhuetter-Ferguson terms, what is its percentage unpaid, 1 − 1 ÷ CDF? Round 1 ÷ CDF to 4 decimals first, then give the answer to 4 decimals.`,
    answer: unpaid, tolerance: 0.00005, unit: "",
    explain: `1 ÷ ${resText(cdf, 4)} = ${resText(z, 4)} (the percentage developed), so the percentage unpaid is 1 − ${resText(z, 4)} = ${resText(unpaid, 4)}.`,
  };
}

/** Q13 (ep 9): deflate by an index. */
export function ep13Q13(rng) {
  const index = rng.int(104, 130) / 100;
  const amount = rng.int(120, 400);
  const answer = resMoney(amount / index);
  return {
    id: "ep13-q13", concept: "Deflating a claim cost by an index", fromEpisode: 9, format: "numeric",
    prompt: `An average claim cost ${amount} in a year where the claims-cost index stands at ${resText(index, 2)} (base year = 1.00). What is it in base-year money? Give 2 decimals.`,
    answer, tolerance: 0.005, unit: "",
    explain: `Deflate by dividing by the index: ${amount} ÷ ${resText(index, 2)} = ${resText(answer, 2)}.`,
  };
}

/** Q14 (ep 10): coefficient of variation. */
export function ep13Q14(rng) {
  const reserve = rng.int(100, 300);
  const se = rng.int(15, 70);
  const cv = resRound((se / reserve) * 100, 1);
  return {
    id: "ep13-q14", concept: "Coefficient of variation", fromEpisode: 10, format: "numeric",
    prompt: `A reserve of ${reserve} has a Mack standard error of ${se}. What is the coefficient of variation, as a percentage? Give 1 decimal.`,
    answer: cv, tolerance: 0.05, unit: "%",
    explain: `Coefficient of variation = standard error ÷ reserve = ${se} ÷ ${reserve} = ${resText(cv, 1)}%.`,
  };
}

/** Q15 (ep 12): a present value. */
export function ep13Q15(rng) {
  const cash = rng.int(60, 200);
  const rate = rng.pick([2, 3, 4, 5]);
  const years = rng.int(1, 3);
  const answer = resMoney(cash / (1 + rate / 100) ** years);
  return {
    id: "ep13-q15", concept: "Present value of a payment", fromEpisode: 12, format: "numeric",
    prompt: `${cash} will be paid at the end of year ${years}. At ${rate}% a year, what is its present value? Give 2 decimals.`,
    answer, tolerance: 0.005, unit: "",
    explain: `Present value = ${cash} ÷ (1 + ${rate / 100})^${years} = ${resText(answer, 2)}.`,
  };
}
