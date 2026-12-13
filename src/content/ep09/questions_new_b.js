/**
 * questions_new_b.js — episode 9's quiz generators 6–10: diagnosing a rise in cost per
 * claim, which payments share a diagonal, the order of the deflate-project-re-inflate route,
 * deflating two payments by payment year, and spotting the accident-year slip.
 */

import { resText, resFactor, resMoney } from "../shared/reserving_math.js";

/** Q6: frequency, severity or inflation? */
export function ep09Q06(rng) {
  const rate = rng.int(3, 7);
  const kind = rng.pick(["infl", "sev", "freq"]);
  const sev0 = resMoney(rng.int(550, 900) / 100);
  const exp0 = rng.int(4, 8) * 100;
  const f0 = rng.int(8, 14) / 100;
  const n0 = resMoney(exp0 * f0);
  const g = resFactor((1 + rate / 100) ** 3);
  let sev1 = resMoney(sev0 * g);
  let f1 = f0;
  if (kind === "sev") sev1 = resMoney(sev0 * g * 1.15);
  if (kind === "freq") f1 = resFactor(f0 * 1.3);
  const exp1 = exp0;
  const n1 = resMoney(exp1 * f1);
  if (kind === "freq") sev1 = sev0;
  const answers = {
    infl: { id: "infl", text: "Inflation alone: prices rose and nothing else changed" },
    sev: { id: "sev", text: "Severity beyond inflation: claims inflation above general prices" },
    freq: { id: "freq", text: "Frequency: more claims per vehicle-year" },
  };
  const whys = {
    infl: `Right: frequency is unchanged and severity grew by about the inflation factor, ${resText(g, 4)}.`,
    sev: `Right: frequency is unchanged, but severity grew by more than the inflation factor, ${resText(g, 4)}. That extra is superimposed inflation.`,
    freq: "Right: severity is unchanged but claims per vehicle-year rose.",
  };
  const wrongWhy = {
    infl: `Wrong: severity went from ${resText(sev0, 2)} to ${resText(sev1, 2)}, but inflation alone would give ${resText(resMoney(sev0 * g), 2)}.`,
    sev: kind === "freq" ? `Wrong: severity stayed at ${resText(sev0, 2)}; the change is in how many claims arrive.` : `Wrong: ${resText(sev0, 2)} × ${resText(g, 4)} = ${resText(resMoney(sev0 * g), 2)}, which is the new severity: prices explain all of it.`,
    freq: `Wrong: frequency went from ${resText(f0, 4)} to ${resText(f1, 4)}, so the chance of a claim per vehicle-year did not change.`,
  };
  const options = ["infl", "sev", "freq"].map((k) => ({
    id: k, text: answers[k].text,
    why: k === kind ? whys[k] : wrongWhy[k],
  }));
  return {
    id: "ep09-q06", concept: "Is the rise frequency, severity or inflation?", fromEpisode: 9, format: "choice",
    prompt: `Three years apart, an accident year's claims per vehicle-year went from ${resText(f0, 4)} to ${resText(f1, 4)} and its severity from ${resText(sev0, 2)} to ${resText(sev1, 2)}. General inflation is ${rate}% a year, so three years is a factor of ${resText(g, 4)}. What explains the rise in cost?`,
    answer: kind, options: rng.shuffle(options),
    picture: { kind: "bars", title: "Severity, AED thousands a claim", rows: [{ label: "Then", value: sev0, text: resText(sev0, 2), tone: "ultimate" }, { label: "Now", value: sev1, text: resText(sev1, 2), tone: "ultimate" }, { label: "Then × inflation", value: resMoney(sev0 * g), text: resText(resMoney(sev0 * g), 2), tone: "accent" }] },
    explain: `Compare each lever with what inflation alone would do. Severity then × ${resText(g, 4)} = ${resText(resMoney(sev0 * g), 2)}. Counts: ${resText(n0, 2)} then, ${resText(n1, 2)} now on the same exposure.`,
  };
}

/** Q7: which payments lie on one calendar-year diagonal. */
export function ep09Q07(rng) {
  const cy = rng.pick([2022, 2023, 2024]);
  const cells = [];
  for (const ay of [2021, 2022, 2023, 2024]) for (const age of [12, 24, 36, 48]) if (ay + age / 12 - 1 <= 2024) cells.push({ ay, age });
  const on = cells.filter((c) => c.ay + c.age / 12 - 1 === cy);
  const off = cells.filter((c) => c.ay + c.age / 12 - 1 !== cy);
  const picked = rng.shuffle([...rng.shuffle(on).slice(0, 2), ...rng.shuffle(off).slice(0, 2)]);
  const options = picked.map((c) => {
    const y = c.ay + c.age / 12 - 1;
    return { id: `c${c.ay}_${c.age}`, text: `AY${c.ay}, paid between ${c.age - 12} and ${c.age} months`, why: `${c.ay} + ${c.age / 12} − 1 = ${y}${y === cy ? ": paid in " + cy + ", so it takes the " + cy + " factor." : ", not " + cy + ", so it takes a different factor."}` };
  });
  return {
    id: "ep09-q07", concept: "Payments paid in the same calendar year", fromEpisode: 9, format: "multiSelect",
    prompt: `Which of these payments are deflated with the same factor, because they were all paid in ${cy}? Choose all that are.`,
    options, answer: picked.filter((c) => c.ay + c.age / 12 - 1 === cy).map((c) => `c${c.ay}_${c.age}`),
    explain: `Inflation runs on the calendar, not on the accident year. A payment's year is accident year + age in years − 1; those that give ${cy} share one factor.`,
  };
}

/** Q8: the order of the deflate, project, re-inflate route. */
export function ep09Q08(rng) {
  const items = [
    { id: "a", text: "Multiply each incremental payment by the factor for its payment year" },
    { id: "b", text: "Re-cumulate the deflated incrementals" },
    { id: "c", text: "Run the chain ladder and fill the lower triangle" },
    { id: "d", text: "Take each new cell minus the one before: the future payments" },
    { id: "e", text: "Re-inflate each future payment by its own payment year" },
  ];
  return {
    id: "ep09-q08", concept: "The steps of deflate, project, re-inflate", fromEpisode: 9, format: "order",
    prompt: "Put the steps of the inflation-adjusted chain ladder in order.", items: rng.shuffle(items), answer: ["a", "b", "c", "d", "e"],
    explain: "Deflate → re-cumulate → chain ladder → future steps → re-inflate. The inflation is taken out before the factors are measured and put back after.",
  };
}

/** Q9: deflate two payments by payment year. */
export function ep09Q09(rng) {
  const rate = rng.int(3, 8);
  const ay = rng.pick([2021, 2022]);
  const a1 = rng.int(40, 140);
  const a2 = rng.int(20, 90);
  const cy1 = ay;
  const cy2 = ay + 1;
  const f1 = resFactor((1 + rate / 100) ** (2024 - cy1));
  const f2 = resFactor((1 + rate / 100) ** (2024 - cy2));
  return {
    id: "ep09-q09", concept: "Deflating payments to 2024 money by payment year", fromEpisode: 9, format: "table",
    prompt: `Claims inflation is ${rate}% a year. AY${ay} paid ${a1} in its first year of development and ${a2} in its second (AED thousands). Restate both in 2024 money: round each factor to 4 decimals, then each amount to 2.`,
    rows: [
      { id: "p1", label: `First-year payment, paid in ${cy1}`, value: null },
      { id: "p2", label: `Second-year payment, paid in ${cy2}`, value: null },
    ],
    answer: { p1: resMoney(a1 * f1), p2: resMoney(a2 * f2) }, tolerance: 0.005,
    explain: `The first payment was made in ${cy1}: ${2024 - cy1} years of inflation, ${resText(f1, 4)}, so ${a1} × ${resText(f1, 4)} = ${resText(resMoney(a1 * f1), 2)}. The second was made in ${cy2}: ${2024 - cy2} years, ${resText(f2, 4)}, so ${a2} × ${resText(f2, 4)} = ${resText(resMoney(a2 * f2), 2)}.`,
  };
}

/** Q10: spot the slip in a worked deflation. */
export function ep09Q10(rng) {
  const rate = rng.int(3, 8);
  const ay = rng.pick([2021, 2022]);
  const amount = rng.int(40, 140);
  const cy = ay + 1;
  const right = resFactor((1 + rate / 100) ** (2024 - cy));
  const wrong = resFactor((1 + rate / 100) ** (2024 - ay));
  const kind = rng.pick(["ay", "div"]);
  const used = kind === "ay" ? wrong : right;
  const result = kind === "ay" ? resMoney(amount * wrong) : resMoney(amount / right);
  const lines = [
    { id: "a", text: `A payment of ${amount} was made in the second year of development of AY${ay}, at ${rate}% claims inflation.` },
    { id: "b", text: kind === "ay" ? `Years of inflation: 2024 − ${ay} = ${2024 - ay}, from the accident year.` : `Payment year ${cy}, so ${2024 - cy} years of inflation.` },
    { id: "c", text: `Factor = ${resText(1 + rate / 100, 2)} to the power ${kind === "ay" ? 2024 - ay : 2024 - cy} = ${resText(used, 4)}.` },
    { id: "d", text: kind === "ay" ? `In 2024 money: ${amount} × ${resText(used, 4)} = ${resText(result, 2)}.` : `In 2024 money: ${amount} ÷ ${resText(used, 4)} = ${resText(result, 2)}.` },
  ];
  return {
    id: "ep09-q10", concept: "Slips in deflating: accident year or the wrong direction", fromEpisode: 9, format: "spotError",
    prompt: "One line of this working is wrong. Which?", lines, answer: kind === "ay" ? "b" : "d",
    explain: kind === "ay"
      ? `Inflation follows the payment year, ${cy}, not the accident year ${ay}: ${2024 - cy} years, factor ${resText(right, 4)}, giving ${resText(resMoney(amount * right), 2)}.`
      : `To bring a ${cy} payment up to 2024 money, multiply: ${amount} × ${resText(right, 4)} = ${resText(resMoney(amount * right), 2)}. Dividing takes it back in time.`,
  };
}
