/**
 * questions_new_b.js — episode 13's second five new quiz generators: which expectation to use,
 * what to do about one quarter's noise, quarterly expected payments, the steps of a back-test
 * and a spot-the-error on an A vs E working.
 */

import { resMoney, resText } from "../shared/reserving_math.js";

/** Q6: compare with the pattern in force when the expectation was set. */
export function ep13Q06(rng) {
  const f0 = rng.int(13500, 16500) / 10000;
  const f1 = f0 + rng.int(300, 900) / 10000;
  return {
    id: "ep13-q06", concept: "Comparing against a pattern that has since changed", fromEpisode: 13, format: "choice",
    prompt: `The reserve was set at the end of last year with a 12→24 factor of ${resText(f0, 4)}. A review in the autumn raised it to ${resText(f1, 4)}. Which factor gives the expected payments for last year's A vs E?`,
    answer: "old",
    options: rng.shuffle([
      { id: "old", text: `${resText(f0, 4)}, the factor in force when the expectation was set`, why: "Right: A vs E tests the forecast that was made. The new factor is the expectation for the next period." },
      { id: "new", text: `${resText(f1, 4)}, the latest factor`, why: "Wrong: the new factor has already absorbed what happened, so the gap looks smaller without the forecast being any better." },
      { id: "avg", text: `The average of the two, ${resText((f0 + f1) / 2, 4)}`, why: "Wrong: a blend is not the pattern anyone used, so it tests nothing." },
    ]),
    explain: "Keep a dated record of every pattern. Judge each period against the expectation set at its start; the revised pattern becomes the expectation for the period after.",
  };
}

/** Q7: what to do about one quarter's gap. */
export function ep13Q07(rng) {
  const pct = rng.int(6, 14);
  const options = [
    { id: "a", text: "Note the gap and ask what caused it", why: "True: a gap needs a recorded explanation, such as a few large payments or faster settlement." },
    { id: "b", text: "Look at the running total over several quarters", why: "True: a real change tends to push every quarter the same way; noise does not." },
    { id: "c", text: "Compare the gap with a yardstick from Mack's standard error", why: "True: it shows how big a gap is before it counts as unusual. The yardstick is rough, since Mack's figure is for the whole reserve." },
    { id: "d", text: `Raise every factor by ${pct}% at once`, why: "False: that moves the whole pattern, and every future year's reserve, on one quarter's evidence." },
    { id: "e", text: "Release reserve whenever a quarter comes in low", why: "False: that is the same mistake in the other direction." },
  ];
  return {
    id: "ep13-q07", concept: "Noise against signal in one quarter", fromEpisode: 13, format: "multiSelect",
    prompt: `One quarter's payments are ${pct}% above expected. Which responses are sensible? Choose all that apply.`,
    options: rng.shuffle(options), answer: ["a", "b", "c"],
    explain: "One quarter is a short sample. Record the gap, watch the running total, and judge it against a yardstick; act when it grows or persists, not on a single reading.",
  };
}

/** Q8: quarterly expected payments from a stated pattern. */
export function ep13Q08(rng) {
  const annual = rng.int(60, 200) + rng.pick([0, 0.25, 0.5, 0.75]);
  const shares = rng.pick([[30, 26, 24, 20], [28, 26, 24, 22], [32, 28, 22, 18]]);
  const q = shares.map((s) => resMoney((annual * s) / 100));
  return {
    id: "ep13-q08", concept: "Quarterly expected payments from a pattern", fromEpisode: 13, format: "table",
    prompt: `The year's expected payments are ${resText(annual, 2)}, spread over the four quarters as ${shares.map((s) => `${s}%`).join(", ")}. Fill the first two quarters (2 decimals).`,
    rows: [{ id: "q1", label: "Quarter 1 expected", value: null }, { id: "q2", label: "Quarter 2 expected", value: null }],
    answer: { q1: q[0], q2: q[1] }, tolerance: 0.005,
    explain: `Quarter 1: ${shares[0]}% × ${resText(annual, 2)} = ${resText(q[0], 2)}. Quarter 2: ${shares[1]}% × ${resText(annual, 2)} = ${resText(q[1], 2)}.`,
  };
}

/** Q9: the steps of a back-test. */
export function ep13Q09(rng) {
  const items = [
    { id: "a", text: "Take the triangle as it stood at the old valuation date" },
    { id: "b", text: "Project it with the chain ladder and work out the expected payments" },
    { id: "c", text: "Find the actual payments on the later, held-back diagonal" },
    { id: "d", text: "Subtract expected from actual, year by year" },
    { id: "e", text: "Compare the projected ultimates with the later outcome" },
  ];
  return {
    id: "ep13-q09", concept: "The steps of a back-test", fromEpisode: 13, format: "order",
    prompt: "Put the steps of a back-test in order.", items: rng.shuffle(items), answer: ["a", "b", "c", "d", "e"],
    explain: "Freeze the old data, project, bring in what really happened, take A − E, then judge the ultimates. Using any later data before projecting would spoil the test.",
  };
}

/** Q10: spot the error in an A vs E working. */
export function ep13Q10(rng) {
  const e = rng.int(90, 160);
  const d = rng.int(6, 24);
  const a = e + d;
  const pct = resText((d / e) * 100, 1);
  const wrong = rng.pick(["sign", "base"]);
  const wrongPct = resText((d / a) * 100, 1);
  const lines = [
    { id: "a", text: `Expected payments: ${e}. Actual payments: ${a}.` },
    wrong === "sign"
      ? { id: "b", text: `A − E = ${e} − ${a} = ${e - a}.` }
      : { id: "b", text: `A − E = ${a} − ${e} = ${d}.` },
    wrong === "sign"
      ? { id: "c", text: `As a share of expected: ${e - a} ÷ ${e} = ${resText(((e - a) / e) * 100, 1)}%.` }
      : { id: "c", text: `As a share of expected: ${d} ÷ ${a} = ${wrongPct}%.` },
    { id: "d", text: `More was paid than expected, so a first check is whether the gap is noise.` },
  ];
  return {
    id: "ep13-q10", concept: "Spotting an error in an A vs E working", fromEpisode: 13, format: "spotError",
    prompt: "One line of this check is wrong. Which?", lines,
    answer: wrong === "sign" ? "b" : "c",
    explain: wrong === "sign"
      ? `A − E is actual minus expected: ${a} − ${e} = ${d}. Subtracting the other way reverses the sign and would call an excess a shortfall.`
      : `The percentage is of expected, not actual: ${d} ÷ ${e} = ${pct}%, not ${d} ÷ ${a}.`,
  };
}
