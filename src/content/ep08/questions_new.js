/**
 * questions_new.js — episode 8's quiz generators 1–5, `(rng) => Question`: case reserves
 * from the two ledgers, a paid-to-incurred ratio, what a higher ratio can mean, the effect of
 * a strengthening on an incurred factor, and which projection a given cause distorts. Fresh
 * figures every sitting, computed with the course's rounding rule (shared/reserving_math.js).
 */

import { resText, resFactor, resMoney } from "../shared/reserving_math.js";

const ep08qYears = [2021, 2022, 2023, 2024];
const ep08qAges = [48, 36, 24, 12];

/** Q1: open case reserves from the latest paid and incurred. */
export function ep08Q01(rng) {
  const paid = ep08qYears.map(() => rng.int(120, 280));
  const cases = ep08qYears.map((_, i) => rng.int(2 + i * 4, 12 + i * 10));
  const inc = paid.map((p, i) => p + cases[i]);
  const total = cases.reduce((s, c) => s + c, 0);
  return {
    id: "ep08-q01", concept: "Case reserves from paid and incurred", fromEpisode: 8, format: "numeric",
    prompt: "The table shows each accident year's latest paid and incurred (AED thousands) at the valuation date. How much is held in case reserves in total?",
    answer: total, tolerance: 0, unit: "",
    picture: {
      kind: "table", title: "Latest diagonal, AED thousands", header: ["AY", "Age", "Paid", "Incurred"],
      rows: ep08qYears.map((y, i) => [String(y), String(ep08qAges[i]), String(paid[i]), String(inc[i])]),
    },
    explain: `Case reserves = incurred − paid for each year: ${inc.map((v, i) => `${v} − ${paid[i]} = ${cases[i]}`).join("; ")}. Total ${cases.join(" + ")} = ${total}.`,
  };
}

/** Q2: a paid-to-incurred ratio. */
export function ep08Q02(rng) {
  const paid = rng.int(100, 260);
  const inc = paid + rng.int(6, 70);
  const ratio = resFactor(paid / inc);
  return {
    id: "ep08-q02", concept: "Paid-to-incurred ratio", fromEpisode: 8, format: "numeric",
    prompt: `An accident year has paid ${paid} and incurred ${inc} at 24 months. What is its paid-to-incurred ratio? Give 4 decimals.`,
    answer: ratio, tolerance: 0.00005, unit: "",
    explain: `Paid ÷ incurred = ${paid} ÷ ${inc} = ${resText(ratio, 4)}. The other ${resText(1 - ratio, 4)} of incurred is still held in case reserves.`,
  };
}

/** Q3: what a shift in the paid-to-incurred ratio can mean. */
export function ep08Q03(rng) {
  const up = rng.pick([true, false]);
  const options = [
    { id: "fast", text: "Claims were settled faster than before", why: up ? "Yes: more paid at each age raises paid ÷ incurred." : "No: faster settlement raises the ratio, it does not lower it." },
    { id: "weak", text: "Case reserves were set lower than before", why: up ? "Yes: less held in case reserves lowers incurred, so the ratio rises." : "No: lower case reserves raise the ratio." },
    { id: "slow", text: "Claims were settled more slowly than before", why: up ? "No: slower settlement lowers the ratio." : "Yes: less paid at each age lowers paid ÷ incurred." },
    { id: "strong", text: "Case reserves were strengthened", why: up ? "No: stronger case reserves raise incurred, so the ratio falls." : "Yes: more held in case reserves raises incurred, so the ratio falls." },
    { id: "row", text: "One accident year had a few unusually big claims", why: "No: one accident year shows in one row, not along a whole diagonal." },
  ];
  return {
    id: "ep08-q03", concept: "Reading a shift in the paid-to-incurred ratio", fromEpisode: 8, format: "multiSelect",
    prompt: `On the latest diagonal, the paid-to-incurred ratio is ${up ? "higher" : "lower"} than earlier years' at every age. Which could explain it? Choose all that could.`,
    options: rng.shuffle(options), answer: up ? ["fast", "weak"] : ["slow", "strong"],
    explain: `Paid ÷ incurred rises when more is paid or less is held in case reserves, and falls in the opposite cases. A whole diagonal points to something that changed in the latest calendar year: ${up ? "faster settlement or weaker case reserves" : "slower settlement or stronger case reserves"}.`,
  };
}

/** Q4: a strengthening inflates an incurred factor. */
export function ep08Q04(rng) {
  const at12 = [rng.int(120, 170), rng.int(130, 180), rng.int(140, 190)];
  const at24 = at12.map((v) => v + rng.int(20, 60));
  const caseRes = rng.int(12, 40);
  const pct = rng.pick([5, 10, 15, 20]);
  const after = resMoney(caseRes * (1 + pct / 100));
  const newCell = resMoney(at24[2] - caseRes + after);
  const den = at12.reduce((s, v) => s + v, 0);
  const num = resMoney(at24[0] + at24[1] + newCell);
  const f = resFactor(num / den);
  return {
    id: "ep08-q04", concept: "The effect of a case-reserve strengthening on a factor", fromEpisode: 8, format: "numeric",
    prompt: `Incurred at 12 months for AY2021–AY2023 is ${at12.join(", ")}; at 24 months ${at24.join(", ")}. AY2023's 24-month cell, on the latest diagonal, holds ${caseRes} of case reserves. They are raised by ${pct}%. What is the new 12→24 factor? Give 4 decimals.`,
    answer: f, tolerance: 0.00005, unit: "",
    explain: `Case ${caseRes} × ${resText(1 + pct / 100, 2)} = ${resText(after, 2)}, so AY2023 at 24 months becomes ${at24[2]} − ${caseRes} + ${resText(after, 2)} = ${resText(newCell, 2)}. Top: ${at24[0]} + ${at24[1]} + ${resText(newCell, 2)} = ${resText(num, 2)}; bottom unchanged, ${den}. Factor ${resText(num, 2)} ÷ ${den} = ${resText(f, 4)}, up from ${resText(resFactor((at24[0] + at24[1] + at24[2]) / den), 4)}.`,
  };
}

/** Q5: which projection a cause distorts. */
export function ep08Q05(rng) {
  const causes = [
    { id: "fast", text: "claims began to be settled faster", answer: "paidHigh" },
    { id: "slow", text: "claims began to be settled more slowly", answer: "paidLow" },
    { id: "weak", text: "case reserves began to be set lower", answer: "incLow" },
    { id: "strong", text: "case reserves were strengthened", answer: "incHigh" },
  ];
  const cause = rng.pick(causes);
  const why = {
    paidHigh: "Old, slower paid factors applied to paid that is further along: the paid projection overshoots.",
    paidLow: "Old, faster paid factors applied to paid that lags: the paid projection falls short.",
    incHigh: "Higher latest incurred times factors inflated by the same change: the incurred projection overshoots.",
    incLow: "Lower latest incurred times factors learned when reserves were fuller: the incurred projection falls short.",
  };
  const text = { paidHigh: "The paid projection is too high", paidLow: "The paid projection is too low", incHigh: "The incurred projection is too high", incLow: "The incurred projection is too low" };
  const options = Object.keys(text).map((id) => ({ id, text: text[id], why: id === cause.answer ? `Right. ${why[id]}` : `Not for this cause. ${why[id]}` }));
  return {
    id: "ep08-q05", concept: "Which projection a change distorts", fromEpisode: 8, format: "choice",
    prompt: `In the latest calendar year ${cause.text}; the claims themselves did not change. Which chain-ladder projection is most distorted, and which way?`,
    answer: cause.answer, options: rng.shuffle(options),
    explain: `Settlement speed distorts the paid ledger; case-reserve habits distort the incurred ledger. Here: ${why[cause.answer]}`,
  };
}
