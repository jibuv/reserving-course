/**
 * questions_new.js — episode 14's new quiz generators 1–5, `(rng) => Question`: how far the
 * reserve moves for a changed factor, how far BF moves for a changed ELR, a diagnosis from a
 * symptom, the data checks that belong before reserving, and a net recovery. Every sitting
 * draws fresh figures; answers use the course's rounding rule (shared/reserving_math.js).
 */

import { resRandomTriangle, resChainLadder, resCdfs, resBf, resText, resMoney } from "../shared/reserving_math.js";

/** Total chain-ladder reserve for a triangle with chosen factors. */
function ep14qTotal(tri, f) {
  const cdf = resCdfs(f);
  return resMoney(tri.reduce((s, row) => s + resMoney(resMoney(row[row.length - 1] * cdf[row.length - 1]) - row[row.length - 1]), 0));
}

/** Q1: the reserve's move when one factor changes. */
export function ep14Q01(rng) {
  const tri = resRandomTriangle(rng);
  const cl = resChainLadder(tri);
  const f = cl.factors.map((x) => x.f);
  const step = rng.pick([-0.05, -0.03, 0.03, 0.05]);
  const alt = f.map((v, i) => (i === 0 ? resMoney(v + step) : v));
  alt[0] = Math.round((f[0] + step) * 10000) / 10000;
  const before = ep14qTotal(tri, f);
  const after = ep14qTotal(tri, alt);
  const move = resMoney(after - before);
  return {
    id: "ep14-q01", concept: "Sensitivity test: change one factor", fromEpisode: 14, format: "numeric",
    prompt: `A chain ladder uses factors ${f.map((x) => resText(x, 4)).join(", ")}, with a total reserve of ${resText(before, 2)}. Change only the 12→24 factor to ${resText(alt[0], 4)}. By how much does the total reserve move? Give 2 decimals (negative if it falls).`,
    answer: move, tolerance: 0.005, unit: "",
    explain: `Only the 12→24 factor changes, so every CDF at 12 months changes and no other age's does. Recomputing latest × CDF − latest for each year gives a total of ${resText(after, 2)}. The move is ${resText(after, 2)} − ${resText(before, 2)} = ${resText(move, 2)}.`,
  };
}

/** Q2: the BF reserve's move when the ELR changes. */
export function ep14Q02(rng) {
  const cl = resChainLadder(resRandomTriangle(rng));
  const r = cl.rows[rng.int(1, 3)];
  const premium = rng.int(20, 40) * 10;
  const elr = rng.pick([0.7, 0.75, 0.8]);
  const next = Math.round((elr + rng.pick([0.05, 0.1])) * 100) / 100;
  const a = resBf([r.cdf], [premium], elr)[0];
  const b = resBf([r.cdf], [premium], next)[0];
  const move = resMoney(b.reserve - a.reserve);
  return {
    id: "ep14-q02", concept: "Sensitivity test: change the ELR in BF", fromEpisode: 14, format: "numeric",
    prompt: `A year has CDF ${resText(r.cdf, 4)} and premium ${premium}. Its BF reserve is worked out at an ELR of ${resText(elr, 2)}, then again at ${resText(next, 2)}. How much does the reserve rise? Give 2 decimals.`,
    answer: move, tolerance: 0.005, unit: "",
    explain: `BF reserve = (1 − 1 ÷ CDF) × ELR × premium. At ${resText(elr, 2)}: ${resText(a.unpaid, 4)} × ${resText(a.expected, 2)} = ${resText(a.reserve, 2)}. At ${resText(next, 2)}: ${resText(b.unpaid, 4)} × ${resText(b.expected, 2)} = ${resText(b.reserve, 2)}. The rise is ${resText(move, 2)}.`,
  };
}

const ep14qCases = [
  { id: "large", symptom: "One cell in a single accident year jumps well above its neighbours. The claims file shows one injury claim about five times the average.", cause: "A large loss: take it out and reserve it separately" },
  { id: "mix", symptom: "The 12→24 link ratios rise year after year while a new line of business grows in the book.", cause: "A change in business mix: reserve the lines separately" },
  { id: "cal", symptom: "Every cell on the latest diagonal jumps together, and operations moved to a new claims system this year.", cause: "A calendar-year effect: adjust or drop that diagonal" },
  { id: "recov", symptom: "A cumulative paid total falls, and the transactions show salvage and subrogation money received.", cause: "Recoveries: model gross and recoveries separately" },
  { id: "dup", symptom: "The triangle's total exceeds the ledger by exactly one payment, and one transaction id appears twice.", cause: "A data error: remove the duplicate and reconcile" },
];

/** Q3: a diagnosis from a symptom. */
export function ep14Q03(rng) {
  const right = rng.pick(ep14qCases);
  const others = rng.shuffle(ep14qCases.filter((c) => c.id !== right.id)).slice(0, 3);
  const options = rng.shuffle([right, ...others]).map((c) => ({
    id: c.id, text: c.cause,
    why: c.id === right.id ? "Right: this is the cause the evidence points to." : "Wrong: the evidence in the symptom does not point to this cause.",
  }));
  return {
    id: "ep14-q03", concept: "Diagnosis from symptoms", fromEpisode: 14, format: "choice",
    prompt: `Diagnose this repair ticket. ${right.symptom}`, answer: right.id, options,
    explain: `${right.symptom} That points to: ${right.cause}. Name a cause only when the evidence shows it, then measure its effect on the reserve.`,
  };
}

const ep14qChecks = {
  good: [
    { id: "a", text: "No transaction id appears twice", why: "True: a duplicated id usually means a payment counted twice." },
    { id: "b", text: "No payment is dated after the valuation date", why: "True: a future date cannot have happened." },
    { id: "c", text: "Claim counts never fall as a year ages", why: "True: a fall means a data error or a wrongly deleted reopened claim." },
    { id: "d", text: "The triangle's total reconciles to the ledger", why: "True: totals that disagree are the first sign of bad data." },
  ],
  bad: [
    { id: "e", text: "Every link ratio is above 1.0000", why: "False: salvage and subrogation can make a real negative incremental." },
    { id: "f", text: "The selected factors equal the simple average", why: "False: factors are judgements; they need not equal any average." },
    { id: "g", text: "The reserve equals the business plan", why: "False: a reserve that merely equals the plan is a warning, not a check." },
  ],
};

/** Q4: which are data-validation checks. */
export function ep14Q04(rng) {
  const good = rng.shuffle(ep14qChecks.good).slice(0, 3);
  const bad = rng.shuffle(ep14qChecks.bad).slice(0, 2);
  return {
    id: "ep14-q04", concept: "Data-validation checks", fromEpisode: 14, format: "multiSelect",
    prompt: "Which of these are data-validation checks that must pass before reserving? Choose all that apply.",
    options: rng.shuffle([...good, ...bad]), answer: good.map((o) => o.id).sort(),
    explain: "The four validation checks are reconciling totals, no future dates, counts that never fall and no duplicate ids. Link ratios below 1, factors off an average and a reserve equal to the plan are not data checks.",
  };
}

/** Q5: a net recovery. */
export function ep14Q05(rng) {
  const gross = rng.int(6, 12);
  const salvage = rng.int(3, 9);
  const subro = rng.int(2, 8);
  const net = gross - salvage - subro;
  return {
    id: "ep14-q05", concept: "Negative incremental: salvage and subrogation", fromEpisode: 14, format: "numeric",
    prompt: `In one year a motor claim year pays ${gross}, receives ${salvage} from selling written-off cars (salvage) and recovers ${subro} from an at-fault driver's insurer (subrogation). What is the net incremental? Negative if it is below zero.`,
    answer: net, tolerance: 0.005, unit: "",
    picture: {
      kind: "bars", title: "AED thousands, this year",
      rows: [
        { label: "Paid", value: gross, text: String(gross), tone: "paid" },
        { label: "Salvage", value: salvage, text: `−${salvage}`, tone: "premium" },
        { label: "Subrogation", value: subro, text: `−${subro}`, tone: "incurred" },
      ],
    },
    explain: `Net incremental = paid − salvage − subrogation = ${gross} − ${salvage} − ${subro} = ${net}. ${net < 0 ? "It is negative: the cumulative paid total falls." : "It is not negative, but recoveries still reduce what is paid."}`,
  };
}
