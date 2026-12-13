/**
 * questions_new.js — episode 11's quiz generators 1–5: a Pearson residual, the dispersion
 * parameter, what a log link does, an expected value from its effects, a pseudo-triangle cell.
 * Fresh numbers each sitting; answers use the course's rounding rule (shared/reserving_math.js).
 */

import { resFactor, resMoney, resText } from "../shared/reserving_math.js";

/** Q1: a Pearson residual from actual and expected. */
export function ep11Q01(rng) {
  const e = rng.int(20, 200);
  let a = e + rng.int(-18, 18);
  if (a === e) a += 3;
  const s = resFactor(Math.sqrt(e));
  const r = resFactor((a - e) / s);
  return {
    id: "ep11-q01", concept: "Pearson residual", fromEpisode: 11, format: "numeric",
    prompt: `A cell was expected to hold ${e} and actually held ${a}. Take √${e} to 4 decimals, then find the Pearson residual (actual − expected) ÷ √expected. Give 4 decimals.`,
    answer: r, tolerance: 0.00005, unit: "",
    picture: { kind: "bars", title: "One cell", rows: [{ label: "actual", value: a, text: `${a}`, tone: "paid" }, { label: "expected", value: e, text: `${e}`, tone: "ultimate" }] },
    explain: `Miss = ${a} − ${e} = ${a - e}. √${e} = ${resText(s, 4)}. Residual = ${a - e} ÷ ${resText(s, 4)} = ${resText(r, 4)}.`,
  };
}

/** Q2: the dispersion parameter from the sum of squared residuals. */
export function ep11Q02(rng) {
  const m = rng.int(4, 7);
  const cells = (m * (m + 1)) / 2;
  const p = 2 * m - 1;
  const dof = cells - p;
  const sum = rng.int(300, 1500) / 100;
  const phi = resFactor(sum / dof);
  return {
    id: "ep11-q02", concept: "Dispersion parameter and degrees of freedom", fromEpisode: 11, format: "numeric",
    prompt: `A triangle with ${m} accident years and ${m} ages has ${cells} cells. The ODP model has ${m} row effects and ${m} column effects, less one spare: ${p} parameters. The squared Pearson residuals add to ${resText(sum, 2)}. What is the dispersion parameter φ? Give 4 decimals.`,
    answer: phi, tolerance: 0.00005, unit: "",
    explain: `Degrees of freedom = cells − parameters = ${cells} − ${p} = ${dof}. φ = ${resText(sum, 2)} ÷ ${dof} = ${resText(phi, 4)}.`,
  };
}

/** Q3: what the log link does to the effects. */
export function ep11Q03(rng) {
  return {
    id: "ep11-q03", concept: "Log link", fromEpisode: 11, format: "choice",
    prompt: "The ODP model says expected incremental = exp(row effect + column effect). With this log link, how do the row and column effects combine?",
    answer: "multiply",
    options: rng.shuffle([
      { id: "multiply", text: "They multiply: the size of the year times the share of its claims paid in the period", why: "Right: exp(a + b) = exp(a) × exp(b), so effects that add inside exp multiply outside it." },
      { id: "add", text: "They add: the year's amount plus the period's amount", why: "Wrong: they add inside exp, but the expected value itself is the exp of that sum, a product." },
      { id: "average", text: "They are averaged into one effect per cell", why: "Wrong: nothing is averaged; each cell has its own row effect and column effect." },
      { id: "negative", text: "They can make an expected value negative", why: "Wrong: exp of any number is positive, which is exactly why this model cannot fit a cell below zero." },
    ]),
    explain: "exp(row effect + column effect) = exp(row effect) × exp(column effect): a size for the year times a share for the period, and always positive.",
  };
}

/** Q4: an expected value from the two effects. */
export function ep11Q04(rng) {
  const row = rng.int(380, 560) / 100;
  const col = -rng.int(30, 220) / 100;
  const sum = resFactor(row + col);
  const value = resMoney(Math.exp(sum));
  return {
    id: "ep11-q04", concept: "Expected value from row and column effects", fromEpisode: 11, format: "numeric",
    prompt: `In an ODP model a cell has row effect ${resText(row, 2)} and column effect ${resText(col, 2)}. What is its expected incremental, exp(row effect + column effect)? Give 2 decimals.`,
    answer: value, tolerance: 0.01, unit: "",
    explain: `Add the effects: ${resText(row, 2)} + (${resText(col, 2)}) = ${resText(sum, 2)}. exp(${resText(sum, 2)}) = ${resText(value, 2)}.`,
  };
}

/** Q5: rebuild a cell of a pseudo-triangle. */
export function ep11Q05(rng) {
  const e = rng.int(30, 160);
  let r = rng.int(-150, 150) / 100;
  if (r === 0) r = 0.5;
  const s = resFactor(Math.sqrt(e));
  const v = resMoney(e + r * s);
  return {
    id: "ep11-q05", concept: "Rebuilding a cell from a resampled residual", fromEpisode: 11, format: "numeric",
    prompt: `A fitted cell expects ${e}. The residual drawn for it is ${resText(r, 2)}. Take √${e} to 4 decimals, then rebuild the pseudo cell: expected + residual × √expected. Give 2 decimals.`,
    answer: v, tolerance: 0.005, unit: "",
    explain: `√${e} = ${resText(s, 4)}. ${resText(r, 2)} × ${resText(s, 4)} = ${resText(r * s, 2)}. Pseudo cell = ${e} + (${resText(r * s, 2)}) = ${resText(v, 2)}.`,
  };
}
