/**
 * questions_new.js — episode 12's first five new quiz generators, `(rng) => Question`: cash flows
 * from factors, calendar years, present values and the effect of the rate. Fresh numbers every
 * sitting; answers use the course's rounding (each present value to the cent).
 */

import { resText, resMoney, resFactor } from "../shared/reserving_math.js";

/** A present value, to the cent: flow ÷ (1 + r)^t. @param {number} flow @param {number} r @param {number} t @returns {number} */
export function ep12qPv(flow, r, t) { return resMoney(flow / (1 + r) ** t); }

/** Q1: a payment from factors. */
export function ep12Q01(rng) {
  const latest = rng.int(100, 220);
  const f2 = resFactor(rng.int(10500, 11500) / 10000);
  const f3 = resFactor(rng.int(10100, 10600) / 10000);
  const p36 = resMoney(latest * f2);
  const p48 = resMoney(p36 * f3);
  return {
    id: "ep12-q01", concept: "A future payment from the factors", fromEpisode: 12, format: "numeric",
    prompt: `An accident year has paid ${latest} at 24 months. The factors are ${resText(f2, 4)} (24→36) and ${resText(f3, 4)} (36→48), with no tail. How much is expected to be paid between 36 and 48 months? Give 2 decimals.`,
    answer: resMoney(p48 - p36), tolerance: 0.005, unit: "",
    picture: { kind: "table", title: "Projected cumulative paid", header: ["24", "36", "48"], rows: [[String(latest), "?", "?"]] },
    explain: `Project each age: ${latest} × ${resText(f2, 4)} = ${resText(p36, 2)} at 36 months; ${resText(p36, 2)} × ${resText(f3, 4)} = ${resText(p48, 2)} at 48. A payment is the difference between two ages: ${resText(p48, 2)} − ${resText(p36, 2)} = ${resText(p48 - p36, 2)}.`,
  };
}

/** Q2: the calendar year of a payment. */
export function ep12Q02(rng) {
  const ay = rng.pick([2022, 2023, 2024]);
  const ages = [24, 36, 48].filter((a) => ay + a / 12 - 1 >= 2025);
  const age = rng.pick(ages);
  const cy = ay + age / 12 - 1;
  return {
    id: "ep12-q02", concept: "Calendar year of a payment", fromEpisode: 12, format: "numeric",
    prompt: `The valuation date is 31 December 2024. Accident year ${ay} is expected to pay an amount between ${age - 12} and ${age} months. In which calendar year is it paid?`,
    answer: cy, tolerance: 0, unit: "",
    explain: `Calendar year = accident year + age ÷ 12 − 1 = ${ay} + ${age} ÷ 12 − 1 = ${ay} + ${age / 12} − 1 = ${cy}. Leaving out the − 1 would put it in ${cy + 1}, a year late.`,
  };
}

/** Q3: the present value of one payment. */
export function ep12Q03(rng) {
  const flow = rng.int(20, 150) + rng.int(0, 99) / 100;
  const rate = rng.int(2, 6) / 100;
  const t = rng.int(2, 4);
  const f = (1 + rate) ** t;
  return {
    id: "ep12-q03", concept: "Present value of one payment", fromEpisode: 12, format: "numeric",
    prompt: `A payment of ${resText(flow, 2)} is due in ${t} years. The discount rate is ${Math.round(rate * 100)}% a year, the same every year. What is its present value? Give 2 decimals.`,
    answer: ep12qPv(flow, rate, t), tolerance: 0.005, unit: "",
    explain: `Divide by (1 + r)^t: (1 + ${rate})^${t} = ${resText(f, 4)}. ${resText(flow, 2)} ÷ ${resText(f, 4)} = ${resText(ep12qPv(flow, rate, t), 2)}. Using the unrounded factor, as here, gives the same cent.`,
  };
}

/** Q4: the present value of three payments. */
export function ep12Q04(rng) {
  const flows = [rng.int(90, 130), rng.int(25, 50), rng.int(8, 20)].map((v) => v + rng.int(0, 99) / 100);
  const rate = rng.pick([0.02, 0.03, 0.04, 0.05]);
  const pvs = flows.map((v, i) => ep12qPv(v, rate, i + 1));
  const total = resMoney(pvs.reduce((s, v) => s + v, 0));
  return {
    id: "ep12-q04", concept: "Present value of a cash-flow pattern", fromEpisode: 12, format: "numeric",
    prompt: `Payments of ${flows.map((v) => resText(v, 2)).join(", ")} are due at the end of years 1, 2 and 3. The rate is ${Math.round(rate * 100)}%. Round each present value to 2 decimals, then add. What is the total present value?`,
    answer: total, tolerance: 0.005, unit: "",
    explain: `${flows.map((v, i) => `${resText(v, 2)} ÷ (1 + ${rate})^${i + 1} = ${resText(pvs[i], 2)}`).join("; ")}. Sum = ${resText(total, 2)}. The discount is ${resText(flows.reduce((s, v) => s + v, 0) - total, 2)} less than the undiscounted total.`,
  };
}

/** Q5: what a higher rate does. */
export function ep12Q05(rng) {
  const flows = [rng.int(90, 130), rng.int(25, 50), rng.int(8, 20)];
  const rates = [0.02, 0.04, 0.06];
  const totals = rates.map((r) => resMoney(flows.reduce((s, v, i) => s + ep12qPv(v, r, i + 1), 0)));
  return {
    id: "ep12-q05", concept: "Rate and present value", fromEpisode: 12, format: "choice",
    prompt: `The bars show the present value of payments ${flows.join(", ")} (years 1, 2, 3) at three discount rates. What does a higher rate do?`,
    answer: "smaller",
    picture: { kind: "bars", title: "Present value", rows: rates.map((r, i) => ({ label: `${Math.round(r * 100)}%`, value: totals[i], text: resText(totals[i], 2), tone: "reserve" })) },
    options: rng.shuffle([
      { id: "smaller", text: "It lowers the present value, and the later payments lose most", why: "Right: each payment is divided by a bigger factor, and the factor grows with the years." },
      { id: "larger", text: "It raises the present value", why: "Wrong: a higher rate means money grows faster, so less is needed today to meet a future payment." },
      { id: "same", text: "It leaves the present value unchanged", why: "Wrong: the bars differ; the rate sits in every discount factor." },
      { id: "first", text: "It lowers only the first year's payment", why: "Wrong: every payment is discounted, and the later ones by more years." },
    ]),
    explain: `Total present values: ${rates.map((r, i) => `${Math.round(r * 100)}%: ${resText(totals[i], 2)}`).join("; ")}. A higher rate gives a smaller present value.`,
  };
}
