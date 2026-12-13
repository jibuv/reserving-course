/**
 * questions_new_b.js — episode 10's quiz generators 6–10: the working of one miss, spotting a
 * misread standard error, process versus parameter error, Mack's assumptions, and the order
 * of the steps to a standard error.
 */

import { resRound, resText } from "../shared/reserving_math.js";

/** Q6: expected, miss and squared miss for one year (table). */
export function ep10Q06(rng) {
  const tenths = rng.int(12, 17);
  const c = rng.int(100, 160);
  const expected = resRound((tenths * c) / 10, 2);
  const next = Math.round(expected) + rng.pick([-1, 1]) * rng.int(3, 12);
  const miss = resRound(next - expected, 2);
  const sq = resRound(miss * miss, 2);
  return {
    id: "ep10-q06", concept: "The miss and its square, the start of σ²", fromEpisode: 10, format: "table",
    prompt: `The factor is ${resText(tenths / 10, 4)}. A year is ${c} at one age and ${next} at the next. Fill in its expected next value, its miss (actual − expected) and the miss squared.`,
    rows: [{ id: "exp", label: "expected next value", value: null }, { id: "miss", label: "miss", value: null }, { id: "sq", label: "miss squared", value: null }],
    answer: { exp: expected, miss, sq }, tolerance: 0.005,
    explain: `Expected = ${resText(tenths / 10, 4)} × ${c} = ${resText(expected, 2)}. Miss = ${next} − ${resText(expected, 2)} = ${resText(miss, 2)}. Squared = ${resText(sq, 2)}. Dividing the square by ${c} gives this year's term of σ².`,
  };
}

/** Q7: spot the misread standard error. */
export function ep10Q07(rng) {
  const reserve = rng.int(80, 200);
  const se = rng.int(15, 45);
  const cv = resText(resRound((se / reserve) * 100, 1), 1);
  const kind = rng.pick(["max", "sum"]);
  const s1 = rng.int(8, 20);
  const s2 = rng.int(8, 20);
  const lines = [
    { id: "a", text: `Reserve ${reserve}, standard error ${se}: coefficient of variation = ${se} ÷ ${reserve} = ${cv}%.` },
    { id: "b", text: `One standard error either side gives a range of ${reserve - se} to ${reserve + se}.` },
    kind === "max"
      ? { id: "c", text: `So the final cost cannot be more than ${reserve + se}.` }
      : { id: "c", text: `Two years' standard errors ${s1} and ${s2} add to a total standard error of ${s1 + s2}.` },
    { id: "d", text: "The residual plots show no pattern, so the assumptions look reasonable." },
  ];
  return {
    id: "ep10-q07", concept: "A standard error is not a maximum; standard errors do not simply add", fromEpisode: 10, format: "spotError",
    prompt: "One line of this report is wrong. Which?", lines, answer: "c",
    explain: kind === "max"
      ? `A standard error is a typical miss, not a limit. Outcomes beyond ${reserve + se} are less likely but still happen.`
      : `Standard errors do not add. Add the mean squared errors (${s1}² + ${s2}² = ${s1 * s1 + s2 * s2}) and take the root, √${s1 * s1 + s2 * s2} = ${resText(resRound(Math.sqrt(s1 * s1 + s2 * s2), 2), 2)}, plus a covariance term for years that share factors.`,
  };
}

/** Q8: process or parameter error. */
export function ep10Q08(rng) {
  const parameterCase = rng.pick([true, false]);
  const prompt = parameterCase
    ? "A factor rests on one accident year only, so a different year might have given a different factor. Which source of error does this raise?"
    : "Even with the true factors known, a year's future payments would still land above or below their expected value. Which source of error is this?";
  const right = parameterCase ? "par" : "proc";
  return {
    id: "ep10-q08", concept: "Process error versus parameter error", fromEpisode: 10, format: "choice",
    prompt, answer: right,
    options: rng.shuffle([
      { id: "proc", text: "Process error", why: parameterCase ? "Wrong: process error is the future's own randomness, which remains even with perfect factors." : "Right: the payments themselves are random, whatever the factors." },
      { id: "par", text: "Parameter error", why: parameterCase ? "Right: the factor is an estimate, and little evidence behind it means a larger parameter error." : "Wrong: parameter error comes from estimating the factors, and here they are known." },
      { id: "data", text: "A mistake in the data", why: "Wrong: both errors remain with perfect data; neither is a mistake." },
    ]),
    explain: parameterCase
      ? "Parameter error: the factors are estimated from few years, and different years would have given different factors."
      : "Process error: claims are random, so future payments wobble around their expectation even with the true factors.",
  };
}

/** Q9: Mack's three assumptions (multiple answers). */
export function ep10Q09(rng) {
  return {
    id: "ep10-q09", concept: "Mack's three assumptions", fromEpisode: 10, format: "multiSelect",
    prompt: "Select every assumption of the Mack model.", answer: ["exp", "var", "ind"],
    options: rng.shuffle([
      { id: "exp", text: "The expected next value is the factor times the current value", why: "Right: assumption one." },
      { id: "var", text: "The variance of the next value is proportional to the current value", why: "Right: assumption two, variance = σ² × current." },
      { id: "ind", text: "Accident years are independent of each other", why: "Right: assumption three; a calendar-year effect would break it." },
      { id: "norm", text: "Claim amounts follow a bell-shaped distribution", why: "Wrong: Mack's model is distribution-free; it needs only the mean and variance." },
      { id: "same", text: "Every step has the same σ²", why: "Wrong: σ² is estimated separately for each step." },
    ]),
    explain: "The three assumptions: expected next value = factor × current; variance = σ² × current; accident years independent. No particular distribution is assumed, and σ² differs by step.",
  };
}

/** Q10: the steps to a year's standard error, in order. */
export function ep10Q10(rng) {
  const items = [
    { id: "a", text: "Estimate σ² for each step, using Mack's rule for the last" },
    { id: "b", text: "Fill the lower triangle to get the year's ultimate" },
    { id: "c", text: "For each future step, take σ² ÷ f² times (1 ÷ the year's value + 1 ÷ the column sum)" },
    { id: "d", text: "Add the steps and multiply by the ultimate squared: the mean squared error" },
    { id: "e", text: "Take the square root: the standard error" },
  ];
  return {
    id: "ep10-q10", concept: "Steps to a Mack standard error", fromEpisode: 10, format: "order",
    prompt: "Put the steps to one year's standard error in order.", items: rng.shuffle(items), answer: ["a", "b", "c", "d", "e"],
    explain: "σ² per step, then the ultimate, then the weight and bracket for each future step, then ultimate squared times their sum, then the square root.",
  };
}
