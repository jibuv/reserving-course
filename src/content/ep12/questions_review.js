/**
 * questions_review.js — episode 12's five review generators, on earlier episodes: the reserve's
 * parts (1), ultimate from a CDF (4), the Bornhuetter-Ferguson reserve (6), a coefficient of
 * variation (10) and what a bootstrap does (11).
 */

import { resText, resMoney, resFactor } from "../shared/reserving_math.js";

/** Q11 (ep 1): reserve = case reserves + IBNR. */
export function ep12Q11(rng) {
  const caseRes = rng.int(30, 90);
  const ibnr = rng.int(10, 60);
  return {
    id: "ep12-q11", concept: "Reserve = case reserves + IBNR", fromEpisode: 1, format: "numeric",
    prompt: `An accident year has case reserves of ${caseRes} and IBNR of ${ibnr} (AED thousands). What is its reserve?`,
    answer: caseRes + ibnr, tolerance: 0, unit: "",
    explain: `The reserve is what is still to pay for crashes that have happened: case reserves + IBNR = ${caseRes} + ${ibnr} = ${caseRes + ibnr}.`,
  };
}

/** Q12 (ep 4): ultimate from latest and CDF. */
export function ep12Q12(rng) {
  const latest = rng.int(100, 240);
  const cdf = resFactor(rng.int(10500, 17000) / 10000);
  const ult = resMoney(latest * cdf);
  return {
    id: "ep12-q12", concept: "Ultimate from latest × CDF", fromEpisode: 4, format: "numeric",
    prompt: `An accident year has paid ${latest}, and the CDF at its age is ${resText(cdf, 4)}. What is the chain-ladder reserve (ultimate − paid)? Give 2 decimals.`,
    answer: resMoney(ult - latest), tolerance: 0.005, unit: "",
    explain: `Ultimate = ${latest} × ${resText(cdf, 4)} = ${resText(ult, 2)}. Reserve = ultimate − paid = ${resText(ult, 2)} − ${latest} = ${resText(ult - latest, 2)}.`,
  };
}

/** Q13 (ep 6): a BF reserve. */
export function ep12Q13(rng) {
  const cdf = resFactor(rng.int(11000, 17000) / 10000);
  const premium = rng.int(200, 340);
  const elr = rng.pick([0.7, 0.75, 0.8, 0.85]);
  const unpaid = resFactor(1 - resFactor(1 / cdf));
  const expected = resMoney(elr * premium);
  return {
    id: "ep12-q13", concept: "Bornhuetter-Ferguson reserve", fromEpisode: 6, format: "numeric",
    prompt: `A year has CDF ${resText(cdf, 4)}, premium ${premium} and an ELR of ${Math.round(elr * 100)}%. What is its Bornhuetter-Ferguson reserve? Give 2 decimals.`,
    answer: resMoney(unpaid * expected), tolerance: 0.005, unit: "",
    explain: `Percentage developed = 1 ÷ ${resText(cdf, 4)} = ${resText(resFactor(1 / cdf), 4)}, so percentage unpaid = ${resText(unpaid, 4)}. Expected ultimate = ${elr} × ${premium} = ${resText(expected, 2)}. BF reserve = ${resText(unpaid, 4)} × ${resText(expected, 2)} = ${resText(unpaid * expected, 2)}.`,
  };
}

/** Q14 (ep 10): a coefficient of variation. */
export function ep12Q14(rng) {
  const reserve = rng.int(80, 200);
  const se = rng.int(10, 40);
  const cv = resMoney(se / reserve * 100);
  return {
    id: "ep12-q14", concept: "Coefficient of variation", fromEpisode: 10, format: "numeric",
    prompt: `A reserve is ${reserve} with a standard error of ${se} (AED thousands). What is the coefficient of variation, as a percentage? Give 2 decimals.`,
    answer: cv, tolerance: 0.005, unit: "%",
    explain: `The coefficient of variation is the standard error divided by the reserve: ${se} ÷ ${reserve} = ${resText(se / reserve, 4)}, or ${resText(cv, 2)}%.`,
  };
}

/** Q15 (ep 11): what a bootstrap does. */
export function ep12Q15(rng) {
  return {
    id: "ep12-q15", concept: "What a bootstrap does", fromEpisode: 11, format: "choice",
    prompt: "What does a bootstrap of a triangle produce?", answer: "many",
    options: rng.shuffle([
      { id: "many", text: "Many simulated outcomes, from which a distribution of reserves is read", why: "Right: it resamples the residuals to build many possible triangles and reserves." },
      { id: "one", text: "One better reserve than the chain ladder", why: "Wrong: the chain ladder's reserve remains the centre; the bootstrap shows the spread around it." },
      { id: "se", text: "A reserve with no uncertainty", why: "Wrong: it measures uncertainty rather than removing it." },
      { id: "tail", text: "A new tail factor", why: "Wrong: the tail is chosen separately; the bootstrap does not choose it." },
    ]),
    explain: "A bootstrap resamples residuals to create many simulated triangles, refits the model to each and records each reserve: a distribution of reserves with percentiles.",
  };
}
