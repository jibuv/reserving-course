/**
 * questions_new_b.js — episode 5's quiz generators 6–10: a fitted factor beyond the last age,
 * the least-squares line through three points, the tail as a product, the effect of a tail on
 * an ultimate and reserve, and spotting the error in a tail calculation.
 */

import { resFactor, resMoney, resText } from "../shared/reserving_math.js";

/** Text with a true minus sign for a 4 dp value given in ten-thousandths. */
function ep05qbT(units) { return resText(units / 10000, 4); }

/** Q6: a fitted factor past the last age. */
export function ep05Q06(rng) {
  const a = rng.int(1000, 5000);
  const b = -rng.int(8000, 14000);
  const k = rng.pick([4, 5]);
  const power = (a + b * k) / 10000;
  const answer = resFactor(1 + Math.exp(power));
  return {
    id: "ep05-q06", concept: "Reading a fitted curve beyond the triangle", fromEpisode: 5, format: "numeric",
    prompt: `A line fitted to ln(f − 1) has a = ${ep05qbT(a)} and b = ${ep05qbT(b)}. What is the fitted factor at step k = ${k}, f = 1 + e to the (a + b·k)? Give 4 decimals.`,
    answer, tolerance: 0.00005, unit: "",
    explain: `a + b·k = ${ep05qbT(a)} + (${ep05qbT(b)}) × ${k} = ${resText(power, 4)}. e to that is ${resText(Math.exp(power), 6)}, so f = ${resText(answer, 4)}.`,
  };
}

/** Q7: the least-squares line through ln(f − 1) at k = 1, 2, 3. */
export function ep05Q07(rng) {
  const y1 = -rng.int(3000, 9000);
  const y3 = y1 - 2 * rng.int(8000, 14000);
  const mid = (y1 + y3) / 2 + rng.int(-1500, 1500);
  const y2 = mid - (((y1 + mid + y3) % 3) + 3) % 3;
  const b = (y3 - y1) / 2;
  const mean = (y1 + y2 + y3) / 3;
  const a = mean - 2 * b;
  return {
    id: "ep05-q07", concept: "Least squares through three points", fromEpisode: 5, format: "table",
    prompt: `The values of ln(f − 1) are ${ep05qbT(y1)}, ${ep05qbT(y2)} and ${ep05qbT(y3)} at k = 1, 2 and 3. Fit ln(f − 1) = a + b·k by least squares: for these k the slope is b = (y₃ − y₁) ÷ 2 and the line passes through (2, average y). Give 4 decimals.`,
    rows: [{ id: "b", label: "slope b", value: null }, { id: "a", label: "height a", value: null }],
    answer: { b: b / 10000, a: a / 10000 }, tolerance: 0.00005,
    explain: `b = (${ep05qbT(y3)} − (${ep05qbT(y1)})) ÷ 2 = ${ep05qbT(b)}. Average y = (${[y1, y2, y3].map(ep05qbT).join(" + ")}) ÷ 3 = ${ep05qbT(mean)}. a = ${ep05qbT(mean)} − 2 × (${ep05qbT(b)}) = ${ep05qbT(a)}.`,
  };
}

/** Q8: the tail factor as a product. */
export function ep05Q08(rng) {
  let excess = rng.int(150, 400);
  const decay = rng.int(25, 45) / 100;
  const fs = [];
  for (let i = 0; i < 4; i += 1) {
    fs.push(1 + Math.max(1, Math.round(excess)) / 10000);
    excess *= decay;
  }
  const answer = resFactor(fs.reduce((p, f) => p * f, 1));
  return {
    id: "ep05-q08", concept: "The tail factor is the product of the fitted factors", fromEpisode: 5, format: "numeric",
    prompt: "These are the fitted factors past the triangle's last age; every later one is 1.0000. What is the tail factor? Give 4 decimals.",
    answer, tolerance: 0.00005, unit: "",
    picture: { kind: "vector", title: "Fitted factors past the last age", values: fs, labels: ["1st", "2nd", "3rd", "4th"], places: 4 },
    explain: `Each factor takes paid one more step, so they multiply: ${fs.map((f) => resText(f, 4)).join(" × ")} = ${resText(answer, 4)}.`,
  };
}

/** Q9: the effect of a tail on one year. */
export function ep05Q09(rng) {
  const cdf = resFactor(rng.int(11000, 13000) / 10000);
  const tail = resFactor(rng.int(10100, 10600) / 10000);
  const latest = rng.int(150, 400);
  const withTail = resFactor(cdf * tail);
  const ult = resMoney(latest * withTail);
  return {
    id: "ep05-q09", concept: "The effect of a tail on the ultimate and reserve", fromEpisode: 5, format: "table",
    prompt: `An accident year has paid ${latest} at 24 months, where the CDF is ${resText(cdf, 4)}. A tail of ${resText(tail, 4)} is added. Round the CDF with the tail to 4 decimals, then give the new ultimate and reserve (2 decimals).`,
    rows: [{ id: "ult", label: "Ultimate with tail", value: null }, { id: "res", label: "Reserve with tail", value: null }],
    answer: { ult, res: resMoney(ult - latest) }, tolerance: 0.005,
    explain: `CDF with tail = ${resText(cdf, 4)} × ${resText(tail, 4)} = ${resText(withTail, 4)}. Ultimate = ${latest} × ${resText(withTail, 4)} = ${resText(ult, 2)}. Reserve = ${resText(ult, 2)} − ${latest} = ${resText(ult - latest, 2)}.`,
  };
}

/** Q10: spot the error in a tail calculation. */
export function ep05Q10(rng) {
  const f = resFactor(rng.int(13000, 16000) / 10000);
  const ln = resFactor(Math.log(f - 1));
  const fs = [rng.int(100, 180), rng.int(30, 60), rng.int(10, 20)].map((u) => 1 + u / 10000);
  const tail = resFactor(fs.reduce((p, x) => p * x, 1));
  const cdf = resFactor(rng.int(11000, 13000) / 10000);
  const kind = rng.pick(["log", "sum", "cdf"]);
  const lines = [
    { id: "a", text: `Excess at 12→24 months: f − 1 = ${resText(f, 4)} − 1 = ${resText(f - 1, 4)}.` },
    { id: "b", text: kind === "log" ? `Its logarithm: ln(${resText(f, 4)}) = ${resText(Math.log(f), 4)}.` : `Its logarithm: ln(${resText(f - 1, 4)}) = ${resText(ln, 4)}.` },
    { id: "c", text: `Fitted factors past 48 months: ${fs.map((x) => resText(x, 4)).join(", ")}; later ones are 1.0000.` },
    { id: "d", text: kind === "sum" ? `Tail = ${fs.map((x) => resText(x, 4)).join(" + ")} = ${resText(fs.reduce((s, x) => s + x, 0), 4)}.` : `Tail = ${fs.map((x) => resText(x, 4)).join(" × ")} = ${resText(tail, 4)}.` },
    { id: "e", text: kind === "cdf" ? `CDF at 24 months with the tail: ${resText(cdf, 4)}, unchanged; the tail only applies to the oldest year.` : `CDF at 24 months with the tail: ${resText(cdf, 4)} × ${resText(tail, 4)} = ${resText(cdf * tail, 4)}.` },
  ];
  const fix = {
    log: ["b", `The fit uses the logarithm of the excess, f − 1, not of f: ln(${resText(f - 1, 4)}) = ${resText(ln, 4)}.`],
    sum: ["d", `The fitted factors multiply, as factors do: ${fs.map((x) => resText(x, 4)).join(" × ")} = ${resText(tail, 4)}.`],
    cdf: ["e", `Every year still has to pass from 48 months to ultimate, so every CDF is multiplied by the tail: ${resText(cdf, 4)} × ${resText(tail, 4)} = ${resText(cdf * tail, 4)}.`],
  }[kind];
  return {
    id: "ep05-q10", concept: "Spotting an error in a tail calculation", fromEpisode: 5, format: "spotError",
    prompt: "One line of this tail calculation is wrong. Which?", lines, answer: fix[0], explain: fix[1],
  };
}
