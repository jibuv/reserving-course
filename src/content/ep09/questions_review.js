/**
 * questions_review.js — episode 9's five review generators, on ideas from episodes 1–8:
 * a paid-to-incurred reading, a link ratio, a CDF applied, the reserve, and a
 * calendar-year effect.
 */

import { resText, resMoney } from "../shared/reserving_math.js";

/** Q11 (ep 1): the reserve is ultimate minus paid. */
export function ep09Q11(rng) {
  const paid = rng.int(80, 200);
  const ult = paid + rng.int(20, 90);
  return {
    id: "ep09-q11", concept: "Reserve = ultimate − paid", fromEpisode: 1, format: "numeric",
    prompt: `An accident year's ultimate is ${ult} and its paid to date ${paid} (AED thousands). What is the reserve still to be set aside?`,
    answer: ult - paid, tolerance: 0, unit: "",
    explain: `Reserve = ultimate − paid = ${ult} − ${paid} = ${ult - paid}.`,
  };
}

/** Q12 (ep 2): incremental from cumulative. */
export function ep09Q12(rng) {
  const a = rng.int(80, 160);
  const b = a + rng.int(20, 70);
  return {
    id: "ep09-q12", concept: "Incremental from cumulative", fromEpisode: 2, format: "numeric",
    prompt: `An accident year's cumulative paid is ${a} at 12 months and ${b} at 24 months. How much was paid during the second year of development?`,
    answer: b - a, tolerance: 0, unit: "",
    explain: `Incremental = this cumulative − the one before = ${b} − ${a} = ${b - a}.`,
  };
}

/** Q13 (ep 3): a link ratio. */
export function ep09Q13(rng) {
  const a = rng.int(100, 220);
  const b = a + rng.int(10, 60);
  const r = resText(b / a, 4);
  return {
    id: "ep09-q13", concept: "A link ratio", fromEpisode: 3, format: "numeric",
    prompt: `An accident year's cumulative paid is ${a} at 12 months and ${b} at 24 months. What is its link ratio from 12 to 24 months? Give 4 decimals.`,
    answer: Number(r), tolerance: 0.00005, unit: "",
    explain: `Link ratio = later ÷ earlier = ${b} ÷ ${a} = ${r}.`,
  };
}

/** Q14 (ep 4): ultimate = latest × CDF. */
export function ep09Q14(rng) {
  const latest = rng.int(90, 220);
  const cdf = rng.int(10500, 16000) / 10000;
  const ult = resMoney(latest * cdf);
  return {
    id: "ep09-q14", concept: "Ultimate = latest × CDF", fromEpisode: 4, format: "numeric",
    prompt: `A year's latest paid is ${latest} and the CDF at its age is ${resText(cdf, 4)}. What is its chain-ladder ultimate? Give 2 decimals.`,
    answer: ult, tolerance: 0.005, unit: "",
    explain: `Ultimate = latest × CDF = ${latest} × ${resText(cdf, 4)} = ${resText(ult, 2)}.`,
  };
}

/** Q15 (ep 3): calendar-year effect versus origin-year effect. */
export function ep09Q15(rng) {
  const diag = rng.pick([2023, 2024]);
  return {
    id: "ep09-q15", concept: "Calendar-year effect versus origin-year effect", fromEpisode: 3, format: "choice",
    prompt: `Every link ratio ending in calendar year ${diag} is higher than usual, in every accident year. What is this most likely to be?`,
    answer: "cy",
    options: rng.shuffle([
      { id: "cy", text: "A calendar-year effect, such as inflation or a claims-system change", why: "Right: a whole diagonal out of line points to something that happened in that calendar year." },
      { id: "ay", text: "One unusual accident year", why: "Wrong: an unusual accident year shows as one row out of line, not one diagonal." },
      { id: "age", text: "A normal pattern of development by age", why: "Wrong: a development pattern shows down a column, the same in every calendar year." },
    ]),
    explain: `A diagonal is one calendar year. When every cell on the ${diag} diagonal is high, the cause is something in ${diag}, not in one accident year.`,
  };
}
