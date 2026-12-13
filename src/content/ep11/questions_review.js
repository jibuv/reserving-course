/**
 * questions_review.js — episode 11's five review generators, on episodes 1 to 10: the claim
 * ingredients (ep 1), a link ratio (ep 3), percentage developed (ep 4), a Bornhuetter-Ferguson
 * reserve (ep 6) and the coefficient of variation (ep 10).
 */

import { resBf, resFactor, resMoney, resText } from "../shared/reserving_math.js";

/** Q11 (ep 1): IBNR from ultimate, paid and case reserves. */
export function ep11Q11(rng) {
  const paid = rng.int(300, 600);
  const caseRes = rng.int(60, 200);
  const ibnr = rng.int(30, 150);
  const ultimate = paid + caseRes + ibnr;
  return {
    id: "ep11-q11", concept: "Ultimate = paid + case reserves + IBNR", fromEpisode: 1, format: "numeric",
    prompt: `A year's ultimate cost is ${ultimate}. So far ${paid} has been paid and the case reserves are ${caseRes}. What is the IBNR?`,
    answer: ibnr, tolerance: 0.5, unit: "",
    explain: `Ultimate = paid + case reserves + IBNR, so IBNR = ${ultimate} − ${paid} − ${caseRes} = ${ibnr}.`,
  };
}

/** Q12 (ep 3): a link ratio. */
export function ep11Q12(rng) {
  const early = rng.int(100, 240);
  const late = Math.round((early * rng.int(12000, 17000)) / 10000);
  const ratio = resFactor(late / early);
  return {
    id: "ep11-q12", concept: "Link ratio", fromEpisode: 3, format: "numeric",
    prompt: `One accident year paid ${early} by 12 months and ${late} by 24 months (running totals). What is its 12-to-24 link ratio? Give 4 decimals.`,
    answer: ratio, tolerance: 0.00005, unit: "",
    explain: `A link ratio is the later running total over the earlier: ${late} ÷ ${early} = ${resText(ratio, 4)}.`,
  };
}

/** Q13 (ep 4): percentage developed. */
export function ep11Q13(rng) {
  const cdf = resFactor(rng.int(11000, 20000) / 10000);
  const pct = resText(100 / cdf, 1);
  return {
    id: "ep11-q13", concept: "Percentage developed = 1 ÷ CDF", fromEpisode: 4, format: "numeric",
    prompt: `A year's CDF is ${resText(cdf, 4)}. What percentage of its ultimate is already in its paid-to-date figure? Give 1 decimal.`,
    answer: Number(pct), tolerance: 0.05, unit: "%",
    explain: `Percentage developed = 1 ÷ CDF = 1 ÷ ${resText(cdf, 4)} = ${pct}%.`,
  };
}

/** Q14 (ep 6): a Bornhuetter-Ferguson reserve. */
export function ep11Q14(rng) {
  const cdf = resFactor(rng.int(12000, 20000) / 10000);
  const premium = rng.int(4, 12) * 100;
  const elr = rng.int(65, 90) / 100;
  const row = resBf([cdf], [premium], elr)[0];
  return {
    id: "ep11-q14", concept: "Bornhuetter-Ferguson reserve", fromEpisode: 6, format: "numeric",
    prompt: `A year has premium ${premium}, an expected loss ratio of ${resText(elr * 100, 0)}% and a CDF of ${resText(cdf, 4)}. Take the share developed as 1 ÷ CDF (4 decimals). What is its Bornhuetter-Ferguson reserve? Give 2 decimals.`,
    answer: row.reserve, tolerance: 0.005, unit: "",
    explain: `Developed ${resText(row.z, 4)}, so ${resText(row.unpaid, 4)} is still to come. Expected ultimate = ${resText(elr, 2)} × ${premium} = ${resText(row.expected, 2)}. Reserve = ${resText(row.unpaid, 4)} × ${resText(row.expected, 2)} = ${resText(row.reserve, 2)}.`,
  };
}

/** Q15 (ep 10): the coefficient of variation of a reserve. */
export function ep11Q15(rng) {
  const reserve = rng.int(8000, 30000) / 10;
  const se = resMoney(reserve * (rng.int(60, 250) / 1000));
  const cv = (se / reserve) * 100;
  return {
    id: "ep11-q15", concept: "Coefficient of variation of a reserve", fromEpisode: 10, format: "numeric",
    prompt: `A reserve is ${resText(reserve, 1)} with a standard error of ${resText(se, 2)}. What is the coefficient of variation, in per cent? Give 1 decimal.`,
    answer: Number(resText(cv, 1)), tolerance: 0.05, unit: "%",
    explain: `Coefficient of variation = standard error ÷ reserve = ${resText(se, 2)} ÷ ${resText(reserve, 1)} = ${resText(cv, 1)}%.`,
  };
}
