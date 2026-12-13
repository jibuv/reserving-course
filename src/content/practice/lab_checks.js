/**
 * lab_checks.js — "The check" for Lab exercises 1 and 2: building the triangle from the
 * 30 transactions (episode 2's ledger) and the chain ladder by hand. Fresh figures every
 * sitting: a different transaction, a random triangle.
 */

import { bibleFigures } from "../bible/figures.js";
import { resChainLadder, resRandomTriangle, resText } from "../shared/reserving_math.js";

const labT = bibleFigures.tiny;
const labLedger = bibleFigures.ep02.transactions;
const labIncluded = labLedger.filter((t) => t.included);

/** Lab 1: which age column. */
export function labQ101(rng) {
  const t = rng.pick(labIncluded);
  return {
    id: "lab1-q01", concept: "Development age from the payment date", fromEpisode: 2, format: "choice",
    prompt: `Transaction ${t.id}: accident ${t.accident}, paid on ${t.paid_on}. Which age column does it go in?`,
    answer: `a${t.age}`,
    options: [12, 24, 36, 48].map((a) => ({ id: `a${a}`, text: `${a} months`, why: a === t.age ? `Right: paid in calendar year ${t.cy}, which is year ${t.age / 12} of accident year ${t.ay}.` : `Wrong: count years from the start of accident year ${t.ay}; the payment falls in its year ${t.age / 12}.` })),
    explain: `Age = 12 × (payment year − accident year + 1) = 12 × (${t.cy} − ${t.ay} + 1) = ${t.age} months.`,
  };
}

/** Lab 1: a cumulative cell from the ledger. */
export function labQ102(rng) {
  const ay = rng.pick([2021, 2022, 2023]);
  const j = rng.int(1, labT.data.paid[`${ay}`].length - 1);
  const rows = labIncluded.filter((t) => t.ay === ay && t.age <= 12 * (j + 1));
  const total = rows.reduce((s, t) => s + t.paid, 0);
  return {
    id: "lab1-q02", concept: "Cumulative paid from transactions", fromEpisode: 2, format: "numeric",
    prompt: `From the ledger, what is accident year ${ay}'s cumulative paid at ${12 * (j + 1)} months (AED thousands)?`,
    answer: total, tolerance: 0, unit: "",
    explain: `Add every payment of accident year ${ay} made by age ${12 * (j + 1)}: ${rows.map((t) => t.paid).join(" + ")} = ${total}. The Tiny Triangle shows ${labT.data.paid[`${ay}`][j]}.`,
  };
}

/** Lab 1: the transaction after the valuation date. */
export function labQ103(rng) {
  const trap = labLedger.find((t) => !t.included);
  return {
    id: "lab1-q03", concept: "Transactions after the valuation date", fromEpisode: 2, format: "choice",
    prompt: `Transaction ${trap.id} was paid on ${trap.paid_on}. The valuation date is 31 Dec 2024. Where does it go?`,
    answer: "out",
    options: rng.shuffle([
      { id: "out", text: "Leave it out of this valuation", why: "Right: the triangle shows what was known at the valuation date." },
      { id: "in", text: "In the 2024 diagonal", why: "Wrong: it was paid after the valuation date." },
      { id: "next", text: "In a new 2025 column", why: "Wrong: a valuation at 31 Dec 2024 has no 2025 payments." },
    ]),
    explain: "Only transactions on or before the valuation date belong in the triangle.",
  };
}

/** Lab 1: an incremental cell. */
export function labQ104(rng) {
  const ay = rng.pick(["2021", "2022"]);
  const j = rng.int(1, labT.data.paid[ay].length - 1);
  const inc = labT.incremental_paid[ay][j];
  return {
    id: "lab1-q04", concept: "Incremental from cumulative", fromEpisode: 2, format: "numeric",
    prompt: `Accident year ${ay}'s cumulative paid is ${labT.data.paid[ay].join(", ")}. What was paid between ${12 * j} and ${12 * (j + 1)} months?`,
    answer: inc, tolerance: 0, unit: "",
    explain: `Incremental = later cumulative − earlier: ${labT.data.paid[ay][j]} − ${labT.data.paid[ay][j - 1]} = ${inc}.`,
  };
}

/** Lab 2: a factor on a fresh triangle. */
export function labQ201(rng) {
  const tri = resRandomTriangle(rng);
  const cl = resChainLadder(tri);
  const j = rng.int(0, 2);
  return {
    id: "lab2-q01", concept: "Volume-weighted factor", fromEpisode: 4, format: "numeric",
    prompt: `Triangle rows: ${tri.map((r) => r.join(", ")).join(" | ")}. What is the factor from ${12 * (j + 1)} to ${12 * (j + 2)} months? 4 decimals.`,
    answer: cl.factors[j].f, tolerance: 0.00005, unit: "",
    explain: `${cl.factors[j].num} ÷ ${cl.factors[j].den} = ${resText(cl.factors[j].f, 4)}.`,
  };
}

/** Lab 2: the Tiny Triangle's CDFs and ultimates. */
export function labQ202(rng) {
  const i = rng.int(1, 3);
  const r = labT.paid_cl.rows[i];
  return {
    id: "lab2-q02", concept: "Ultimate from latest × CDF", fromEpisode: 4, format: "numeric",
    prompt: `Tiny Triangle, paid: what is AY${r.year}'s chain-ladder ultimate? 2 decimals.`,
    answer: r.ultimate, tolerance: 0.005, unit: "",
    explain: `Latest ${r.latest} at ${r.age} months × CDF ${resText(r.cdf, 4)} = ${resText(r.ultimate, 2)}.`,
  };
}

/** Lab 2: total reserve on a fresh triangle. */
export function labQ203(rng) {
  const tri = resRandomTriangle(rng);
  const cl = resChainLadder(tri);
  return {
    id: "lab2-q03", concept: "Total chain-ladder reserve", fromEpisode: 4, format: "numeric",
    prompt: `Triangle rows: ${tri.map((r) => r.join(", ")).join(" | ")}. What is the total chain-ladder reserve? 2 decimals.`,
    answer: cl.totalReserve, tolerance: 0.005, unit: "",
    explain: `Factors ${cl.factors.map((f) => resText(f.f, 4)).join(", ")}; CDFs ${cl.cdf.map((c) => resText(c, 4)).join(", ")}; reserves ${cl.rows.map((x) => resText(x.reserve, 2)).join(" + ")} = ${resText(cl.totalReserve, 2)}.`,
  };
}

/** Lab 2: fill the Tiny CDFs. */
export function labQ204() {
  return {
    id: "lab2-q04", concept: "CDFs from factors", fromEpisode: 4, format: "table",
    prompt: "Tiny Triangle, paid: fill the CDFs at 12 and 24 months (4 decimals).",
    rows: [{ id: "c12", label: "CDF at 12 months", value: null }, { id: "c24", label: "CDF at 24 months", value: null }],
    answer: { c12: labT.paid_cl.cdf["12"], c24: labT.paid_cl.cdf["24"] }, tolerance: 0.00005,
    explain: `CDF(24) = 1.1000 × 1.0500 = ${resText(labT.paid_cl.cdf["24"], 4)}; CDF(12) = 1.5000 × ${resText(labT.paid_cl.cdf["24"], 4)} = ${resText(labT.paid_cl.cdf["12"], 4)}.`,
  };
}
