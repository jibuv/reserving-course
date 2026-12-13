/**
 * questions_new.js — episode 13's first five new quiz generators, `(rng) => Question`. Fresh
 * figures every sitting; answers use the course's rounding rule (factors 4 dp, amounts 2 dp,
 * percentages 1 dp) so a learner with a calculator gets exactly the marked answer.
 */

import { resMoney, resText, resFactor, resRound } from "../shared/reserving_math.js";

/** An amount with two decimals from whole cents. @param {number} cents @returns {number} */
function ep13qAmount(cents) { return cents / 100; }

/** Q1: expected payments in the coming year = latest × (next factor − 1). */
export function ep13Q01(rng) {
  const age = rng.pick([12, 24, 36]);
  const latest = rng.int(90, 300);
  const range = { 12: [14000, 18500], 24: [10600, 12500], 36: [10100, 10800] }[age];
  const f = resFactor(rng.int(range[0], range[1]) / 10000);
  const answer = resMoney(latest * (f - 1));
  return {
    id: "ep13-q01", concept: "Expected payments for the next period", fromEpisode: 13, format: "numeric",
    prompt: `An accident year is at ${age} months with ${latest} paid (AED thousands). The next age-to-age factor is ${resText(f, 4)}. How much is it expected to pay in the coming year? Give 2 decimals.`,
    answer, tolerance: 0.005, unit: "",
    explain: `One step only: latest × (factor − 1) = ${latest} × (${resText(f, 4)} − 1) = ${resText(answer, 2)}. The CDF would take it all the way to ultimate, which is more than one year's check needs.`,
  };
}

/** Q2: A − E. */
export function ep13Q02(rng) {
  const e = ep13qAmount(rng.int(8000, 16000));
  const a = ep13qAmount(Math.round(e * 100) + rng.pick([-1, 1]) * rng.int(300, 2400));
  const diff = resMoney(a - e);
  return {
    id: "ep13-q02", concept: "Actual versus expected (A − E)", fromEpisode: 13, format: "numeric",
    prompt: `The pattern expected ${resText(e, 2)} of payments this year; ${resText(a, 2)} arrived. What is A − E? Give 2 decimals, with a minus sign if it is negative.`,
    answer: diff, tolerance: 0.005, unit: "",
    explain: `A − E = actual − expected = ${resText(a, 2)} − ${resText(e, 2)} = ${resText(diff, 2)}. ${diff > 0 ? "More was paid than expected." : "Less was paid than expected."}`,
  };
}

/** Q3: A − E as a percentage of expected. */
export function ep13Q03(rng) {
  const e = rng.int(80, 200);
  const d = rng.pick([-1, 1]) * rng.int(4, 40);
  const a = e + d;
  const pct = resRound((d / e) * 100, 1);
  return {
    id: "ep13-q03", concept: "A − E as a percentage of expected", fromEpisode: 13, format: "numeric",
    prompt: `Expected payments were ${e} and actual payments ${a}. What is A − E as a percentage of expected? Give 1 decimal.`,
    answer: pct, tolerance: 0.05, unit: "%",
    picture: { kind: "bars", title: "Payments, AED thousands", rows: [{ label: "Expected", value: e, text: String(e), tone: "reserve" }, { label: "Actual", value: a, text: String(a), tone: "paid" }], max: Math.max(e, a) },
    explain: `A − E = ${a} − ${e} = ${resText(d, 0)}. As a share of expected: ${resText(d, 0)} ÷ ${e} = ${resText(pct, 1)}%. The base is the expected figure, not the actual one.`,
  };
}

/** Q4: favourable or adverse from two ultimates. */
export function ep13Q04(rng) {
  const before = rng.int(180, 320);
  const move = rng.pick([-1, 1]) * rng.int(3, 18);
  const after = before + move;
  const adverse = move > 0;
  return {
    id: "ep13-q04", concept: "Favourable and adverse development", fromEpisode: 13, format: "choice",
    prompt: `A year's estimated ultimate was ${before} at the last year end and is ${after} now (AED thousands). What kind of development is this?`,
    answer: adverse ? "adv" : "fav",
    options: rng.shuffle([
      { id: "adv", text: "Adverse development", why: adverse ? "Right: the claims now look more expensive than the last estimate, so the reserve fell short." : "Wrong: adverse development is a rising estimate; here the estimate fell, so the claims look cheaper." },
      { id: "fav", text: "Favourable development", why: adverse ? "Wrong: a rising ultimate means the earlier reserve was too low, which is adverse." : "Right: the claims now look cheaper than the last estimate, so the reserve was more than enough." },
      { id: "none", text: "Neither: only paid claims can develop", why: "Wrong: development describes the change in the estimate of the ultimate, whatever data it comes from." },
    ]),
    explain: `The estimate moved from ${before} to ${after}, a change of ${move > 0 ? "+" : "−"}${Math.abs(move)}. A rising ultimate is adverse development; a falling one is favourable.`,
  };
}

/** Q5: the run-off result. */
export function ep13Q05(rng) {
  const opening = rng.int(60, 200);
  const paid = Math.round(opening * rng.int(35, 70) / 100);
  const closing = Math.round((opening - paid) * rng.int(75, 125) / 100);
  const result = opening - (paid + closing);
  return {
    id: "ep13-q05", concept: "Run-off result", fromEpisode: 13, format: "numeric",
    prompt: `A reserve of ${opening} was held at the start of the year. ${paid} was paid during the year and ${closing} is still needed at the end. What is the run-off result? Give a whole number, negative if adverse.`,
    answer: result, tolerance: 0.5, unit: "",
    picture: { kind: "table", title: "AED thousands", header: ["Item", "Amount"], rows: [["Opening reserve", String(opening)], ["Paid in the year", String(paid)], ["Closing reserve", String(closing)]] },
    explain: `Run-off result = opening − (paid + closing) = ${opening} − (${paid} + ${closing}) = ${result}. ${result === 0 ? "Exactly enough." : result > 0 ? "Positive: favourable development." : "Negative: adverse development."}`,
  };
}
