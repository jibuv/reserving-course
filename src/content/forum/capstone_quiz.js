/**
 * capstone_quiz.js — the capstone's check: eight questions on the real review. The figures
 * are the review's own (fixed: it is one real book); the option order varies.
 */

import { capE, capK, capF } from "./capstone_world.js";
import { resText } from "../shared/reserving_math.js";

const capqR97 = capE.paid_cl.rows.find((r) => r.year === 1997);
const capqB97 = capE.bf.rows.find((r) => r.year === 1997);

export function capQ01() {
  return { id: "capstone-q01", concept: "Chain-ladder reserve for one year", fromEpisode: 4, format: "numeric",
    prompt: `1997 paid is ${capK(capqR97.latest)} at 12 months and its CDF ${capF(capqR97.cdf)}. What is its chain-ladder reserve, in whole US$ thousands?`,
    answer: capqR97.reserve, tolerance: 0.5, unit: "",
    explain: `${capK(capqR97.latest)} × ${capF(capqR97.cdf)} = ${capK(capqR97.ultimate)}; minus ${capK(capqR97.latest)} = ${capK(capqR97.reserve)}.` };
}
export function capQ02() {
  return { id: "capstone-q02", concept: "BF reserve for one year", fromEpisode: 6, format: "numeric",
    prompt: `For 1997, percentage unpaid is ${capF(capqB97.unpaid)} and the expected ultimate (prior × premium) ${capK(capqB97.expected)}. BF reserve, whole thousands?`,
    answer: capqB97.reserve, tolerance: 0.5, unit: "",
    explain: `${capF(capqB97.unpaid)} × ${capK(capqB97.expected)} = ${capK(capqB97.reserve)}.` };
}
export function capQ03(rng) {
  return { id: "capstone-q03", concept: "Reading a negative incurred IBNR", fromEpisode: 8, format: "choice",
    prompt: `Case reserves total ${capK(capE.case_total)} and the incurred chain ladder gives IBNR of ${capK(capE.incurred_cl.total)}. What does that suggest?`, answer: "adequate",
    options: rng.shuffle([
      { id: "adequate", text: "Case reserves are more than adequate", why: "Right: incurred is expected to fall as claims settle below their estimates." },
      { id: "short", text: "Case reserves are too low", why: "Wrong: too-low case reserves make incurred rise, giving a large positive IBNR." },
      { id: "nothing", text: "Nothing: IBNR is always negative for old books", why: "Wrong: a negative IBNR is a signal to investigate." },
    ]),
    explain: "Incurred falling over time means case estimates were cautious; the outcome confirmed it." };
}
export function capQ04() {
  return { id: "capstone-q04", concept: "The Cape Cod loss ratio", fromEpisode: 7, format: "numeric",
    prompt: "What loss ratio did Cape Cod estimate for this book, as a percentage to 1 decimal?",
    answer: Number(resText(capE.cape_cod.elr * 100, 1)), tolerance: 0.05, unit: "%",
    explain: `Total paid over total used-up premium = ${capF(capE.cape_cod.elr)}, so ${resText(capE.cape_cod.elr * 100, 1)}%.` };
}
export function capQ05() {
  return { id: "capstone-q05", concept: "Discounting the first year's payments", fromEpisode: 12, format: "numeric",
    prompt: `${capK(capE.cash_flows["1998"])} is expected to be paid in 1998. Its present value at 3%, paid at the end of 1998, in whole thousands?`,
    answer: Math.round(capE.cash_flows["1998"] / 1.03), tolerance: 1, unit: "",
    explain: `${capK(capE.cash_flows["1998"])} ÷ 1.03 = ${capK(capE.cash_flows["1998"] / 1.03)}.` };
}
export function capQ06() {
  return { id: "capstone-q06", concept: "Actual minus expected on the outcome", fromEpisode: 13, format: "numeric",
    prompt: `The chain ladder expected ${capK(capE.paid_cl.total)} to be paid; ${capK(capE.actual.future_paid)} was. What is A − E (negative if favourable)?`,
    answer: capE.actual.error_cl, tolerance: 0.5, unit: "",
    explain: `${capK(capE.actual.future_paid)} − ${capK(capE.paid_cl.total)} = ${capK(capE.actual.error_cl)}: favourable.` };
}
export function capQ07(rng) {
  return { id: "capstone-q07", concept: "Judging one outcome against a range", fromEpisode: 10, format: "choice",
    prompt: `The outcome was ${capK(-capE.actual.error_cl)} below the chain ladder, whose standard error is ${capK(capE.mack_total_se)}. What does that say?`, answer: "noise",
    options: rng.shuffle([
      { id: "noise", text: "Within one standard error: ordinary noise", why: "Right: about half a standard error away." },
      { id: "broken", text: "The chain ladder failed", why: "Wrong: one outcome inside the range is not evidence of failure." },
      { id: "exact", text: "The reserve should have been exact", why: "Wrong: a reserve is an estimate of an uncertain future." },
    ]),
    explain: "Judge a method on many outcomes; one result inside the range is what the model predicts." };
}
export function capQ08(rng) {
  return { id: "capstone-q08", concept: "What a reserve memo must contain", fromEpisode: 14, format: "multiSelect",
    prompt: "Which belong in the one-page reserve memo?", answer: ["rec", "range", "judge"],
    options: rng.shuffle([
      { id: "rec", text: "The recommended reserve and how it was chosen", why: "Right." },
      { id: "range", text: "A range and what it means", why: "Right: never one number alone." },
      { id: "judge", text: "The key judgements and their effect", why: "Right: the reader must see what moves the answer." },
      { id: "code", text: "Every line of the Python code", why: "Wrong: the code belongs in the working papers." },
    ]),
    explain: "Recommendation, range, key judgements and sensitivities: the reader can then challenge each one." };
}

export const capQuiz = [capQ01, capQ02, capQ03, capQ04, capQ05, capQ06, capQ07, capQ08];
