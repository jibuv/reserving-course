/**
 * questions_review.js — episode 14's five review generators, on ideas from earlier episodes:
 * pure IBNR (1), a link ratio (3), a chain-ladder reserve (4), a Bornhuetter-Ferguson reserve
 * (6) and an actual-versus-expected ratio (13).
 */

import { resRandomTriangle, resChainLadder, resBf, resText, resMoney, resFactor } from "../shared/reserving_math.js";

/** Q11 (ep 1): which reserve covers an accident not yet reported. */
export function ep14Q11(rng) {
  return {
    id: "ep14-q11", concept: "Pure IBNR", fromEpisode: 1, format: "choice",
    prompt: "An accident happened in December but the claim was reported in February. At 31 December which reserve covers it?",
    answer: "pure",
    options: rng.shuffle([
      { id: "pure", text: "Pure IBNR: incurred but not yet reported", why: "Right: the claim had not been reported at the valuation date, so there is no case reserve yet." },
      { id: "case", text: "A case reserve", why: "Wrong: a case reserve is set by a claims handler once a claim is reported." },
      { id: "ibner", text: "IBNER", why: "Wrong: IBNER is development on claims already reported." },
      { id: "paid", text: "Paid claims", why: "Wrong: nothing has been paid on a claim that nobody knows about." },
    ]),
    explain: "Before a report there is no case reserve. Pure IBNR is the allowance for claims that have happened but have not yet been reported.",
  };
}

/** Q12 (ep 3): a link ratio. */
export function ep14Q12(rng) {
  const a = rng.int(100, 160);
  const b = Math.round(a * (1.3 + rng.int(0, 30) / 100));
  const ratio = resFactor(b / a);
  return {
    id: "ep14-q12", concept: "Link ratio (age-to-age ratio)", fromEpisode: 3, format: "numeric",
    prompt: `A year has ${a} paid at 12 months and ${b} at 24 months. What is its 12→24 link ratio? Give 4 decimals.`,
    answer: ratio, tolerance: 0.00005, unit: "",
    explain: `A link ratio divides a later cumulative value by the earlier one: ${b} ÷ ${a} = ${resText(ratio, 4)}.`,
  };
}

/** Q13 (ep 4): a chain-ladder reserve. */
export function ep14Q13(rng) {
  const r = resChainLadder(resRandomTriangle(rng)).rows[rng.int(1, 3)];
  return {
    id: "ep14-q13", concept: "Chain-ladder reserve = latest × CDF − latest", fromEpisode: 4, format: "numeric",
    prompt: `A year's latest paid is ${r.latest} and the CDF at its age is ${resText(r.cdf, 4)}. What is its chain-ladder reserve? Give 2 decimals.`,
    answer: r.reserve, tolerance: 0.005, unit: "",
    explain: `Ultimate = ${r.latest} × ${resText(r.cdf, 4)} = ${resText(r.ultimate, 2)}. Reserve = ${resText(r.ultimate, 2)} − ${r.latest} = ${resText(r.reserve, 2)}.`,
  };
}

/** Q14 (ep 6): a Bornhuetter-Ferguson reserve. */
export function ep14Q14(rng) {
  const r = resChainLadder(resRandomTriangle(rng)).rows[rng.int(1, 3)];
  const premium = rng.int(20, 40) * 10;
  const elr = rng.pick([0.7, 0.75, 0.8, 0.85]);
  const b = resBf([r.cdf], [premium], elr)[0];
  return {
    id: "ep14-q14", concept: "Bornhuetter-Ferguson reserve", fromEpisode: 6, format: "numeric",
    prompt: `A year has CDF ${resText(r.cdf, 4)}, premium ${premium} and an ELR of ${resText(elr, 2)}. What is its BF reserve? Give 2 decimals.`,
    answer: b.reserve, tolerance: 0.005, unit: "",
    explain: `Unpaid share = 1 − 1 ÷ ${resText(r.cdf, 4)} = ${resText(b.unpaid, 4)}. Expected ultimate = ${resText(elr, 2)} × ${premium} = ${resText(b.expected, 2)}. Reserve = ${resText(b.unpaid, 4)} × ${resText(b.expected, 2)} = ${resText(b.reserve, 2)}.`,
  };
}

/** Q15 (ep 13): an actual-versus-expected ratio. */
export function ep14Q15(rng) {
  const expected = rng.int(30, 60);
  const actual = expected + rng.int(-6, 9);
  const ratio = resFactor(actual / expected);
  return {
    id: "ep14-q15", concept: "Actual versus expected", fromEpisode: 13, format: "numeric",
    prompt: `Last year's payments were expected to be ${expected} and the actual payments were ${actual}. What is actual ÷ expected? Give 4 decimals.`,
    answer: ratio, tolerance: 0.00005, unit: "",
    explain: `${actual} ÷ ${expected} = ${resText(ratio, 4)}. ${actual > expected ? "Above 1: adverse development." : actual < expected ? "Below 1: favourable development." : "Exactly 1: as expected."}`,
  };
}
