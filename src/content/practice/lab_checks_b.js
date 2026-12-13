/**
 * lab_checks_b.js — "The check" for Lab exercises 3 and 4: Bornhuetter-Ferguson and Cape Cod
 * by hand, then cash flows, discounting and one actual-versus-expected.
 */

import { bibleFigures } from "../bible/figures.js";
import { resBf, resMoney, resText } from "../shared/reserving_math.js";

const labbT = bibleFigures.tiny;
const labbYears = ["2021", "2022", "2023", "2024"];
const labbCdf = labbT.paid_cl.rows.map((r) => r.cdf);
const labbPrem = labbYears.map((y) => labbT.data.premium[y]);
const labbLatest = labbT.paid_cl.rows.map((r) => r.latest);

/** Lab 3: BF reserve for a year at a chosen ELR. */
export function labQ301(rng) {
  const elr = rng.pick([0.7, 0.75, 0.8, 0.85, 0.9]);
  const i = rng.int(1, 3);
  const bf = resBf(labbCdf, labbPrem, elr)[i];
  return {
    id: "lab3-q01", concept: "Bornhuetter-Ferguson reserve", fromEpisode: 6, format: "numeric",
    prompt: `Tiny Triangle, prior loss ratio ${Math.round(elr * 100)}%: what is AY${labbYears[i]}'s BF reserve? 2 decimals.`,
    answer: bf.reserve, tolerance: 0.005, unit: "",
    explain: `Percentage unpaid = 1 − 1/${resText(labbCdf[i], 4)} = ${resText(bf.unpaid, 4)}; expected = ${resText(elr, 2)} × ${labbPrem[i]} = ${resText(bf.expected, 2)}; reserve = ${resText(bf.unpaid, 4)} × ${resText(bf.expected, 2)} = ${resText(bf.reserve, 2)}.`,
  };
}

/** Lab 3: a used-up premium. */
export function labQ302(rng) {
  const i = rng.int(1, 3);
  const used = resMoney(labbPrem[i] / labbCdf[i]);
  return {
    id: "lab3-q02", concept: "Used-up premium", fromEpisode: 7, format: "numeric",
    prompt: `AY${labbYears[i]} earned ${labbPrem[i]} of premium and its CDF is ${resText(labbCdf[i], 4)}. What is its used-up premium? 2 decimals.`,
    answer: used, tolerance: 0.005, unit: "",
    explain: `Used-up premium = premium ÷ CDF = ${labbPrem[i]} ÷ ${resText(labbCdf[i], 4)} = ${resText(used, 2)}.`,
  };
}

/** Lab 3: the Cape Cod ELR. */
export function labQ303() {
  const cc = labbT.cape_cod;
  return {
    id: "lab3-q03", concept: "The Cape Cod loss ratio", fromEpisode: 7, format: "numeric",
    prompt: "Tiny Triangle: what is the Cape Cod loss ratio, as a decimal to 4 places?",
    answer: cc.elr, tolerance: 0.00005, unit: "",
    explain: `Total paid ${cc.total_paid} ÷ total used-up premium ${resText(cc.total_used, 2)} = ${resText(cc.elr, 4)}.`,
  };
}

/** Lab 4: one cash flow. */
export function labQ401(rng) {
  const which = rng.pick(["2025", "2026"]);
  const v = labbT.cash_flows.flows[which];
  return {
    id: "lab4-q01", concept: "Expected payments by calendar year", fromEpisode: 12, format: "numeric",
    prompt: `Tiny Triangle, paid chain ladder: how much is expected to be paid in calendar year ${which}? 2 decimals.`,
    answer: v, tolerance: 0.005, unit: "",
    explain: `Add each year's projected step that falls in ${which}: ${Object.entries(labbT.cash_flows.by_accident_year[which]).map(([y, a]) => `AY${y} ${resText(a, 2)}`).join(" + ")} = ${resText(v, 2)}.`,
  };
}

/** Lab 4: present value at a chosen rate. */
export function labQ402(rng) {
  const rate = rng.pick([0.02, 0.03, 0.04, 0.05]);
  const f = labbT.cash_flows.flows;
  const terms = ["2025", "2026", "2027"].map((y, t) => resMoney(f[y] / (1 + rate) ** (t + 1)));
  const pv = resMoney(terms.reduce((s, x) => s + x, 0));
  return {
    id: "lab4-q02", concept: "Present value of the cash flows", fromEpisode: 12, format: "numeric",
    prompt: `Discount the Tiny Triangle's cash flows (2025: ${resText(f["2025"], 2)}, 2026: ${resText(f["2026"], 2)}, 2027: ${resText(f["2027"], 2)}) at ${Math.round(rate * 100)}% a year, paid at year ends. Present value? 2 decimals.`,
    answer: pv, tolerance: 0.02, unit: "",
    explain: `${terms.map((x, t) => `${resText(f[["2025", "2026", "2027"][t]], 2)} ÷ ${resText(1 + rate, 2)}^${t + 1} = ${resText(x, 2)}`).join("; ")}. Total ${resText(pv, 2)}.`,
  };
}

/** Lab 4: actual versus expected. */
export function labQ403(rng) {
  const actual = rng.int(95, 130);
  const e = labbT.ave.expected;
  const diff = resMoney(actual - e);
  return {
    id: "lab4-q03", concept: "Actual minus expected", fromEpisode: 13, format: "numeric",
    prompt: `${resText(e, 2)} was expected to be paid in 2025 and ${actual} arrived. What is A − E? 2 decimals (negative if favourable).`,
    answer: diff, tolerance: 0.005, unit: "",
    explain: `A − E = ${actual} − ${resText(e, 2)} = ${resText(diff, 2)}: ${diff > 0 ? "more paid than expected (adverse)" : "less paid than expected (favourable)"}.`,
  };
}

