/**
 * questions_review.js — episode 7's five review generators, on ideas from episodes 4–6:
 * a BF reserve, BF's credibility weight, a CDF with a tail, the order of BF's steps, and the
 * CDF for a year's latest age.
 */

import { resCdfs, resFactor, resMoney, resText } from "../shared/reserving_math.js";

/** Q11 (ep 6): a Bornhuetter-Ferguson reserve. */
export function ep07Q11(rng) {
  const cdf = resFactor(rng.int(11000, 18000) / 10000);
  const premium = rng.int(20, 40) * 10;
  const elr = rng.int(65, 90) / 100;
  const z = resFactor(1 / cdf);
  const unpaid = resFactor(1 - z);
  const expected = resMoney(elr * premium);
  const reserve = resMoney(unpaid * expected);
  return {
    id: "ep07-q11", concept: "Bornhuetter-Ferguson reserve", fromEpisode: 6, format: "numeric",
    prompt: `An accident year has premium ${premium}, an a priori ELR of ${resText(elr, 2)} and a CDF of ${resText(cdf, 4)}. What is its BF reserve? Round 1 ÷ CDF to 4 decimals and amounts to 2.`,
    answer: reserve, tolerance: 0.005, unit: "",
    explain: `Percentage unpaid = 1 − 1 ÷ ${resText(cdf, 4)} = 1 − ${resText(z, 4)} = ${resText(unpaid, 4)}. Expected claims = ${resText(elr, 2)} × ${premium} = ${resText(expected, 2)}. Reserve = ${resText(unpaid, 4)} × ${resText(expected, 2)} = ${resText(reserve, 2)}.`,
  };
}

/** Q12 (ep 6): BF's credibility weight on the chain-ladder ultimate. */
export function ep07Q12(rng) {
  const cdf = resFactor(rng.int(10200, 18000) / 10000);
  const z = resFactor(1 / cdf);
  return {
    id: "ep07-q12", concept: "Credibility in Bornhuetter-Ferguson", fromEpisode: 6, format: "numeric",
    prompt: `Seen as a credibility blend, BF gives the chain-ladder ultimate a weight Z. For a year whose CDF is ${resText(cdf, 4)}, what is Z? Give 4 decimals.`,
    answer: z, tolerance: 0.00005, unit: "",
    explain: `Z = 1 ÷ CDF = 1 ÷ ${resText(cdf, 4)} = ${resText(z, 4)}. The ELR method's ultimate gets the rest, ${resText(1 - z, 4)}.`,
  };
}

/** Q13 (ep 5): a CDF including a tail factor. */
export function ep07Q13(rng) {
  const f = [rng.int(13000, 17000) / 10000, rng.int(10400, 11600) / 10000, rng.int(10100, 10600) / 10000].map(resFactor);
  const cdf = resCdfs(f)[0];
  const tail = resFactor(rng.int(10050, 10400) / 10000);
  const answer = resFactor(cdf * tail);
  return {
    id: "ep07-q13", concept: "A CDF with a tail factor", fromEpisode: 5, format: "numeric",
    prompt: `The CDF from 12 months to 48 months is ${resText(cdf, 4)}. A tail factor of ${resText(tail, 4)} covers development after 48 months. What is the CDF from 12 months to ultimate? Give 4 decimals.`,
    answer, tolerance: 0.00005, unit: "",
    explain: `Multiply by the tail factor: ${resText(cdf, 4)} × ${resText(tail, 4)} = ${resText(answer, 4)}.`,
  };
}

/** Q14 (ep 6): the steps of Bornhuetter-Ferguson, in order. */
export function ep07Q14(rng) {
  const items = [
    { id: "a", text: "Find the CDF at the year's latest age" },
    { id: "b", text: "Percentage unpaid = 1 − 1 ÷ CDF" },
    { id: "c", text: "Expected claims = ELR × premium" },
    { id: "d", text: "Reserve = percentage unpaid × expected claims" },
    { id: "e", text: "Ultimate = paid to date + reserve" },
  ];
  return {
    id: "ep07-q14", concept: "The steps of Bornhuetter-Ferguson", fromEpisode: 6, format: "order",
    prompt: "Put the steps of a BF reserve for one year in order.", items: rng.shuffle(items), answer: ["a", "b", "c", "d", "e"],
    explain: "CDF → percentage unpaid → expected claims → reserve → ultimate. The ELR is needed only from the third step; the CDF only for the percentage unpaid.",
  };
}

/** Q15 (ep 4): which CDF for a year at 36 months. */
export function ep07Q15(rng) {
  const f = [rng.int(13000, 17000) / 10000, rng.int(10400, 11600) / 10000, rng.int(10100, 10600) / 10000].map(resFactor);
  const cdf = resCdfs(f);
  const options = [
    { id: "c36", text: resText(cdf[2], 4), why: "Right: the CDF at 36 months, the year's own latest age." },
    { id: "c24", text: resText(cdf[1], 4), why: "Wrong: that CDF starts at 24 months and would count the 24→36 step again." },
    { id: "c12", text: resText(cdf[0], 4), why: "Wrong: that CDF starts at 12 months." },
    { id: "one", text: resText(1, 4), why: "Wrong: 1.0000 is the CDF at 48 months, where nothing is left to develop." },
  ];
  return {
    id: "ep07-q15", concept: "Choosing the CDF for a year's latest age", fromEpisode: 4, format: "choice",
    prompt: `The CDFs at 12, 24, 36 and 48 months are ${cdf.map((c) => resText(c, 4)).join(", ")}. AY2022's latest value is at 36 months. Which CDF takes it to ultimate?`,
    answer: "c36", options: rng.shuffle(options.filter((o, j) => options.findIndex((p) => p.text === o.text) === j)),
    explain: `Multiply a year's latest value by the CDF at its own latest age: ${resText(cdf[2], 4)} at 36 months.`,
  };
}
