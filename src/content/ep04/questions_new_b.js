/**
 * questions_new_b.js — episode 4's quiz generators 6–10: the right CDF, spot the error,
 * percentage developed, filling lower-triangle cells, and the order of the steps.
 */

import { resRandomTriangle, resChainLadder, resLadder, resText, resMoney } from "../shared/reserving_math.js";

const ep04qbAges = [12, 24, 36, 48];

/** Q6: which CDF for a year at 24 months. */
export function ep04Q06(rng) {
  const cl = resChainLadder(resRandomTriangle(rng));
  return {
    id: "ep04-q06", concept: "Choosing the CDF for a year's latest age", fromEpisode: 4, format: "choice",
    prompt: `The CDFs at 12, 24, 36 and 48 months are ${cl.cdf.map((c) => resText(c, 4)).join(", ")}. AY2023's latest value is at 24 months. Which CDF takes it to ultimate?`,
    answer: "c24",
    options: rng.shuffle([
      { id: "c12", text: resText(cl.cdf[0], 4), why: "Wrong: that CDF starts at 12 months and would count the 12→24 step a second time." },
      { id: "c24", text: resText(cl.cdf[1], 4), why: "Right: the CDF at the year's own latest age, 24 months." },
      { id: "c36", text: resText(cl.cdf[2], 4), why: "Wrong: that CDF starts at 36 months and skips the 24→36 step." },
      { id: "one", text: resText(cl.factors[1].f, 4), why: "Wrong: that is a single factor, not the product of all the remaining factors." },
    ]),
    explain: `A year is multiplied by the CDF at the age its latest value sits at: ${resText(cl.cdf[1], 4)} for 24 months.`,
  };
}

/** Q7: spot the error in a worked projection. */
export function ep04Q07(rng) {
  const tri = resRandomTriangle(rng);
  const cl = resChainLadder(tri);
  const r = cl.rows[2];
  const kind = rng.pick(["cdf", "reserve"]);
  const wrongUlt = resMoney(r.latest * cl.cdf[0]);
  const lines = kind === "cdf"
    ? [
      { id: "a", text: `Latest paid for AY2023: ${r.latest}, at 24 months.` },
      { id: "b", text: `CDF used: ${resText(cl.cdf[0], 4)} (the CDF at 12 months).` },
      { id: "c", text: `Ultimate = ${r.latest} × ${resText(cl.cdf[0], 4)} = ${resText(wrongUlt, 2)}.` },
      { id: "d", text: "Reserve = ultimate − latest paid." },
    ]
    : [
      { id: "a", text: `Latest paid for AY2023: ${r.latest}, at 24 months.` },
      { id: "b", text: `CDF used: ${resText(r.cdf, 4)} (the CDF at 24 months).` },
      { id: "c", text: `Ultimate = ${r.latest} × ${resText(r.cdf, 4)} = ${resText(r.ultimate, 2)}.` },
      { id: "d", text: `Reserve = ${resText(r.ultimate, 2)} − ${tri[2][0]} = ${resText(resMoney(r.ultimate - tri[2][0]), 2)}.` },
    ];
  return {
    id: "ep04-q07", concept: "Spotting an error in a chain-ladder projection", fromEpisode: 4, format: "spotError",
    prompt: "One line of this projection is wrong. Which?",
    lines, answer: kind === "cdf" ? "b" : "d",
    explain: kind === "cdf"
      ? `AY2023 sits at 24 months, so it needs the CDF at 24 months, ${resText(r.cdf, 4)}: ultimate ${resText(r.ultimate, 2)}.`
      : `The reserve subtracts the latest paid value, ${r.latest}, not the 12-month value ${tri[2][0]}: ${resText(r.ultimate, 2)} − ${r.latest} = ${resText(r.reserve, 2)}.`,
  };
}

/** Q8: percentage developed. */
export function ep04Q08(rng) {
  const cl = resChainLadder(resRandomTriangle(rng));
  const i = rng.int(1, 3);
  const r = cl.rows[i];
  const pct = resText(100 / r.cdf, 1);
  return {
    id: "ep04-q08", concept: "Percentage developed = 1 ÷ CDF", fromEpisode: 4, format: "numeric",
    prompt: `A year's latest value sits at ${ep04qbAges[r.age]} months, where the CDF is ${resText(r.cdf, 4)}. What percentage of its ultimate is already paid? Give 1 decimal.`,
    answer: Number(pct), tolerance: 0.05, unit: "%",
    explain: `Percentage developed = 1 ÷ CDF = 1 ÷ ${resText(r.cdf, 4)} = ${pct}%.`,
  };
}

/** Q9: fill two lower-triangle cells. */
export function ep04Q09(rng) {
  const tri = resRandomTriangle(rng);
  const cl = resChainLadder(tri);
  const full = resLadder(tri, cl.factors.map((f) => f.f));
  return {
    id: "ep04-q09", concept: "Filling the lower triangle step by step", fromEpisode: 4, format: "table",
    prompt: `The factors are ${cl.factors.map((f) => resText(f.f, 4)).join(", ")}. AY2024 is ${tri[3][0]} at 12 months. Fill its 24- and 36-month cells (2 decimals, each from the cell before).`,
    rows: [
      { id: "c24", label: "AY2024 at 24 months", value: null },
      { id: "c36", label: "AY2024 at 36 months", value: null },
    ],
    answer: { c24: full[3][1], c36: full[3][2] }, tolerance: 0.005,
    explain: `${tri[3][0]} × ${resText(cl.factors[0].f, 4)} = ${resText(full[3][1], 2)}; then ${resText(full[3][1], 2)} × ${resText(cl.factors[1].f, 4)} = ${resText(full[3][2], 2)}.`,
  };
}

/** Q10: the steps of the chain ladder, in order. */
export function ep04Q10(rng) {
  const items = [
    { id: "a", text: "Add each column over the years that have the next age too" },
    { id: "b", text: "Divide to get each age-to-age factor" },
    { id: "c", text: "Multiply the remaining factors into a CDF for each age" },
    { id: "d", text: "Multiply each year's latest value by the CDF at its age" },
    { id: "e", text: "Subtract the latest value to get the reserve" },
  ];
  return {
    id: "ep04-q10", concept: "The steps of the chain ladder", fromEpisode: 4, format: "order",
    prompt: "Put the chain-ladder steps in order.", items: rng.shuffle(items), answer: ["a", "b", "c", "d", "e"],
    explain: "Column sums → factors → CDFs → latest × CDF = ultimate → ultimate − latest = reserve.",
  };
}
