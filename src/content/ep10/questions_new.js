/**
 * questions_new.js — episode 10's quiz generators 1–5: variance, standard deviation, the
 * coefficient of variation, which year is most uncertain, and σ² for one step. Each sitting
 * draws fresh numbers; answers follow the course's half-up rounding at the shown step.
 */

import { resRound, resText } from "../shared/reserving_math.js";

const ep10qYears = [2022, 2023, 2024];

/** Five whole numbers whose mean is a whole number (so a learner can do it by hand). */
export function ep10qFive(rng) {
  for (;;) {
    const four = [1, 2, 3, 4].map(() => rng.int(4, 16));
    const mean = rng.int(8, 12);
    const fifth = 5 * mean - four.reduce((s, v) => s + v, 0);
    const values = [...four, fifth];
    if (fifth >= 3 && fifth <= 17 && new Set(values).size >= 4) return { values, mean, dist: values.map((v) => v - mean), squares: values.map((v) => (v - mean) ** 2) };
  }
}

/** Q1: variance of five numbers. */
export function ep10Q01(rng) {
  const f = ep10qFive(rng);
  const sum = f.squares.reduce((s, v) => s + v, 0);
  const variance = resRound(sum / 5, 2);
  return {
    id: "ep10-q01", concept: "Variance from scratch", fromEpisode: 10, format: "numeric",
    prompt: `Five garages quote ${f.values.join(", ")} (AED thousands); their mean is ${f.mean}. Dividing by n = 5, what is the variance? Give 2 decimals.`,
    answer: variance, tolerance: 0.005, unit: "",
    picture: { kind: "table", title: "Quotes, AED thousands", header: ["1", "2", "3", "4", "5"], rows: [f.values.map(String)] },
    explain: `Distances from ${f.mean}: ${f.dist.map((d) => resText(d, 0)).join(", ")}. Squares: ${f.squares.join(", ")}, adding to ${sum}. Variance = ${sum} ÷ 5 = ${resText(variance, 2)}.`,
  };
}

/** Q2: standard deviation with n − 1. */
export function ep10Q02(rng) {
  const f = ep10qFive(rng);
  const sum = f.squares.reduce((s, v) => s + v, 0);
  const variance = sum / 4;
  const sd = resRound(Math.sqrt(variance), 2);
  return {
    id: "ep10-q02", concept: "Standard deviation, dividing by n − 1", fromEpisode: 10, format: "numeric",
    prompt: `The squared distances of five quotes from their mean are ${f.squares.join(", ")}. Divide their sum by n − 1 = 4, then take the square root. What is the standard deviation? Give 2 decimals.`,
    answer: sd, tolerance: 0.005, unit: "",
    explain: `Sum of squares = ${sum}. Variance = ${sum} ÷ 4 = ${resText(variance, 2)}. Standard deviation = √${resText(variance, 2)} = ${resText(sd, 2)}.`,
  };
}

/** Q3: coefficient of variation. */
export function ep10Q03(rng) {
  const reserve = rng.int(60, 190);
  const se = rng.int(12, 59) + rng.pick([0, 0.5]);
  const cv = resRound((se / reserve) * 100, 1);
  return {
    id: "ep10-q03", concept: "Coefficient of variation", fromEpisode: 10, format: "numeric",
    prompt: `A reserve is ${reserve} with a standard error of ${resText(se, 2)} (AED thousands). What is its coefficient of variation, as a percentage? Give 1 decimal.`,
    answer: cv, tolerance: 0.05, unit: "%",
    picture: { kind: "bars", title: "Reserve and standard error", rows: [{ label: "reserve", value: reserve, text: String(reserve), tone: "reserve" }, { label: "standard error", value: se, text: resText(se, 2), tone: "accent" }] },
    explain: `Coefficient of variation = standard error ÷ reserve = ${resText(se, 2)} ÷ ${reserve} = ${resText(cv, 1)}%.`,
  };
}

/** A three-year table of reserves and standard errors whose CVs fall as years get younger. */
function ep10qYearsTable(rng) {
  const reserves = [rng.int(8, 15), rng.int(28, 45), rng.int(90, 140)];
  const cvs = [rng.int(70, 110), rng.int(35, 55), rng.int(14, 25)];
  const ses = reserves.map((r, i) => resRound((r * cvs[i]) / 100, 2));
  return { reserves, ses, cvs: ses.map((s, i) => resRound((s / reserves[i]) * 100, 1)) };
}

/** Q4: which year is the most uncertain, by which measure. */
export function ep10Q04(rng) {
  const t = ep10qYearsTable(rng);
  const ask = rng.pick(["cv", "se"]);
  const values = ask === "cv" ? t.cvs : t.ses;
  const best = values.indexOf(Math.max(...values));
  const label = ask === "cv" ? "coefficient of variation" : "standard error";
  return {
    id: "ep10-q04", concept: "Largest standard error versus largest coefficient of variation", fromEpisode: 10, format: "choice",
    prompt: `Which year has the largest ${label}?`, answer: `y${best}`,
    options: ep10qYears.map((y, i) => ({
      id: `y${i}`, text: `AY${y}`,
      why: i === best
        ? `Right: ${ask === "cv" ? `${resText(t.ses[i], 2)} ÷ ${t.reserves[i]} = ${resText(t.cvs[i], 1)}%, the largest` : `${resText(t.ses[i], 2)} is the largest standard error`}.`
        : `Wrong: ${ask === "cv" ? `${resText(t.ses[i], 2)} ÷ ${t.reserves[i]} = ${resText(t.cvs[i], 1)}%, which is smaller` : `its standard error is ${resText(t.ses[i], 2)}, which is smaller`}.`,
    })),
    picture: { kind: "table", title: "AED thousands", header: ["AY", "reserve", "standard error"], rows: ep10qYears.map((y, i) => [`AY${y}`, String(t.reserves[i]), resText(t.ses[i], 2)]) },
    explain: `Coefficients of variation: ${ep10qYears.map((y, i) => `AY${y} ${resText(t.ses[i], 2)} ÷ ${t.reserves[i]} = ${resText(t.cvs[i], 1)}%`).join("; ")}. The standard error is largest where the reserve is largest; the coefficient of variation is largest where the reserve is smallest.`,
  };
}

/** Q5: σ² for one step from three years. */
export function ep10Q05(rng) {
  const c = [0, 1, 2].map(() => 10 * rng.int(10, 16));
  const tenths = rng.int(12, 16);
  const d1 = rng.int(-9, 9);
  const d2 = rng.int(-9, 9);
  const d = [d1, d2, -d1 - d2];
  const next = c.map((v, i) => (tenths * v) / 10 + d[i]);
  const terms = c.map((v, i) => (d[i] * d[i]) / v);
  const sigma2 = resRound(terms.reduce((s, v) => s + v, 0) / 2, 4);
  const f = resText(tenths / 10, 4);
  return {
    id: "ep10-q05", concept: "σ² for one step", fromEpisode: 10, format: "numeric",
    prompt: `The factor for one step is ${f}. Three years go from ${c.join(", ")} to ${next.join(", ")}. Each miss is actual − ${f} × current; σ² = (sum of miss² ÷ current) ÷ (n − 1). What is σ²? Give 4 decimals.`,
    answer: sigma2, tolerance: 0.00005, unit: "",
    picture: { kind: "table", title: "One step, AED thousands", header: ["year", "current", "next"], rows: c.map((v, i) => [`year ${i + 1}`, String(v), String(next[i])]) },
    explain: `Expected: ${c.map((v) => resText((tenths * v) / 10, 1)).join(", ")}. Misses: ${d.map((x) => resText(x, 0)).join(", ")} (they add to 0). Terms miss² ÷ current: ${c.map((v, i) => `${d[i] * d[i]} ÷ ${v}`).join(" + ")}. Sum ÷ 2 = ${resText(sigma2, 4)}.`,
  };
}
