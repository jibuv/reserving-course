/**
 * questions_new_b.js — episode 1's quiz generators 9–15: spot the error (incurred read as
 * ultimate), a claim file on a valuation date, too high or too low, which payments count by
 * the valuation date, the reserve from its parts, incurred against ultimate, and case reserves
 * from the small motor book.
 */

import { bibleFigures } from "../bible/figures.js";
import { resMoney, resText } from "../shared/reserving_math.js";
import { ep01qAed, ep01qDay } from "./questions_new.js";

/** An amount in AED thousands with 2 dp. */
function ep01qbK(rng, lo, hi) { return resMoney(rng.int(lo * 100, hi * 100) / 100); }

/** Q9: spot the error. */
export function ep01Q09(rng) {
  const paid = ep01qbK(rng, 80, 200);
  const caseRes = ep01qbK(rng, 10, 40);
  const ibnr = ep01qbK(rng, 10, 60);
  const inc = resMoney(paid + caseRes);
  const ult = resMoney(inc + ibnr);
  const kind = rng.pick(["incurredAsUltimate", "caseLeftOut"]);
  const lines = kind === "incurredAsUltimate"
    ? [
      { id: "a", text: `Paid so far: ${resText(paid, 2)}; case reserves: ${resText(caseRes, 2)}.` },
      { id: "b", text: `Incurred = ${resText(paid, 2)} + ${resText(caseRes, 2)} = ${resText(inc, 2)}.` },
      { id: "c", text: `IBNR is estimated at ${resText(ibnr, 2)}.` },
      { id: "d", text: `Ultimate = incurred = ${resText(inc, 2)}.` },
    ]
    : [
      { id: "a", text: `Paid so far: ${resText(paid, 2)}; case reserves: ${resText(caseRes, 2)}.` },
      { id: "b", text: `IBNR is estimated at ${resText(ibnr, 2)}.` },
      { id: "c", text: `Ultimate = paid + IBNR = ${resText(resMoney(paid + ibnr), 2)}.` },
      { id: "d", text: `Reserve = ultimate − paid = ${resText(ibnr, 2)}.` },
    ];
  return {
    id: "ep01-q09", concept: "Ultimate = paid + case reserves + IBNR (spot the error)", fromEpisode: 1, format: "spotError",
    prompt: "A colleague works out a year's ultimate (AED thousands). Which line is the first wrong one?",
    lines, answer: kind === "incurredAsUltimate" ? "d" : "c",
    explain: kind === "incurredAsUltimate"
      ? `Incurred is not ultimate: IBNR must be added. Ultimate = ${resText(inc, 2)} + ${resText(ibnr, 2)} = ${resText(ult, 2)}.`
      : `The case reserves were left out. Ultimate = paid + case reserves + IBNR = ${resText(paid, 2)} + ${resText(caseRes, 2)} + ${resText(ibnr, 2)} = ${resText(ult, 2)}.`,
  };
}

/** Q10: a claim file on a valuation date. */
export function ep01Q10(rng) {
  const est = rng.int(30, 80) * 1000;
  const p1 = rng.int(5, Math.floor(est / 1000) - 10) * 1000;
  const raised = est + rng.int(5, 40) * 1000;
  const after = rng.pick([1, 2]);
  const paid = p1;
  const caseRes = after === 1 ? est - p1 : raised - p1;
  const lines = [
    `June 2024: reported; first estimate AED ${ep01qAed(est)}.`,
    `September 2024: AED ${ep01qAed(p1)} paid.`,
    `${after === 2 ? "November" : "March"} ${after === 2 ? 2024 : 2025}: estimate raised to AED ${ep01qAed(raised)} in all.`,
  ];
  return {
    id: "ep01-q10", concept: "Paid and case reserve at a valuation date", fromEpisode: 1, format: "table",
    prompt: `An injury claim's file: ${lines.join(" ")} On the valuation date, 31 December 2024, what are its paid so far and its case reserve, in AED?`,
    rows: [
      { id: "paid", label: "Paid so far", value: null },
      { id: "case", label: "Case reserve", value: null },
    ],
    answer: { paid, case: caseRes }, tolerance: 0.5,
    explain: after === 2
      ? `Everything up to 31 December 2024 counts. Paid = ${ep01qAed(p1)}. The estimate was raised to ${ep01qAed(raised)} in all, so case reserve = ${ep01qAed(raised)} − ${ep01qAed(p1)} = ${ep01qAed(caseRes)}.`
      : `The raise comes after the valuation date, so it does not count yet. Paid = ${ep01qAed(p1)}; case reserve = ${ep01qAed(est)} − ${ep01qAed(p1)} = ${ep01qAed(caseRes)}.`,
  };
}

/** Q11: too low or too high. */
export function ep01Q11(rng) {
  const low = rng.pick([true, false]);
  const options = [
    { id: "lowEffect", text: "Profit looks too good and money may be paid out that will be needed for claims", low: true },
    { id: "highEffect", text: "Premiums are set too dear and customers go to other insurers", low: false },
    { id: "none", text: "No harm, as long as the claims are eventually paid", low: null },
  ];
  return {
    id: "ep01-q11", concept: "Why reserves too high or too low both harm", fromEpisode: 1, format: "choice",
    prompt: `An insurer's reserves are set too ${low ? "low" : "high"}. Which is the most likely harm?`,
    answer: low ? "lowEffect" : "highEffect",
    options: rng.shuffle(options.map((o) => ({
      id: o.id, text: o.text,
      why: o.low === null ? "Wrong: a wrong reserve misleads the accounts, the regulator and pricing long before the claims are paid."
        : o.low === low ? "Right: that is what a reserve on this side does." : `Wrong: that is the harm of a reserve set too ${o.low ? "low" : "high"}.`,
    }))),
    explain: low
      ? "Too low: profit is overstated, dividends and cheap premiums drain money still owed, and claims may not all be paid."
      : "Too high: premiums and costs look higher than they are, customers leave, profit is hidden and capital sits idle.",
  };
}

/** Q12: which payments are in paid so far on the valuation date. */
export function ep01Q12(rng) {
  const day = 86400000;
  const val = Date.UTC(2024, 11, 31);
  const offsets = rng.shuffle([-300, -120, -20, -1, 1, 15, 60, 200]).slice(0, 5);
  if (!offsets.some((o) => o < 0)) offsets[0] = -40;
  if (!offsets.some((o) => o > 0)) offsets[1] = 40;
  const pays = offsets.map((o, i) => ({ id: `p${i}`, when: val + o * day, amount: rng.int(2, 40) * 500 }));
  return {
    id: "ep01-q12", concept: "The valuation date: what counts as paid", fromEpisode: 1, format: "multiSelect",
    prompt: "The valuation date is 31 December 2024. Which of these payments are in paid so far? Select all that apply.",
    answer: pays.filter((p) => p.when <= val).map((p) => p.id),
    options: pays.map((p) => ({
      id: p.id, text: `AED ${ep01qAed(p.amount)} paid on ${ep01qDay(p.when)}`,
      why: p.when <= val ? "Counted: paid on or before the valuation date." : "Not counted: paid after the valuation date, so still part of the reserve on that day.",
    })),
    explain: "Every figure is as at the valuation date: only payments made on or before 31 December 2024 are in paid so far. Later payments are still owed on that day.",
  };
}

/** Q13: the reserve from its parts (bars picture). */
export function ep01Q13(rng) {
  const paid = ep01qbK(rng, 60, 200);
  const caseRes = ep01qbK(rng, 8, 50);
  const ibner = ep01qbK(rng, 2, 20);
  const pure = ep01qbK(rng, 5, 40);
  const reserve = resMoney(caseRes + ibner + pure);
  return {
    id: "ep01-q13", concept: "Reserve = case reserves + IBNER + pure IBNR", fromEpisode: 1, format: "numeric",
    prompt: "The bars show a year's position on the valuation date (AED thousands). What is its reserve, the total still to pay? Give 2 decimals.",
    answer: reserve, tolerance: 0.005, unit: "",
    picture: {
      kind: "bars", title: "AED thousands",
      rows: [
        { label: "Paid", value: paid, tone: "paid" }, { label: "Case reserves", value: caseRes, tone: "case" },
        { label: "IBNER", value: ibner, tone: "ibnr" }, { label: "Pure IBNR", value: pure, tone: "ibnr" },
      ],
    },
    explain: `The reserve leaves out what is already paid: case reserves + IBNER + pure IBNR = ${resText(caseRes, 2)} + ${resText(ibner, 2)} + ${resText(pure, 2)} = ${resText(reserve, 2)}.`,
  };
}

/** Q14: incurred against ultimate. */
export function ep01Q14(rng) {
  const inc = ep01qbK(rng, 100, 260);
  return {
    id: "ep01-q14", concept: "Incurred is not ultimate", fromEpisode: 1, format: "choice",
    prompt: `On the valuation date a year's incurred is ${resText(inc, 2)} (AED thousands). Which statement is true?`,
    answer: "plus",
    options: rng.shuffle([
      { id: "plus", text: `Its ultimate is ${resText(inc, 2)} plus IBNR`, why: "Right: incurred is paid + case reserves; the ultimate adds IBNR." },
      { id: "equal", text: `Its ultimate is exactly ${resText(inc, 2)}`, why: "Wrong: that forgets IBNR, the unreported claims and the growth of known ones." },
      { id: "reserve", text: `Its reserve is ${resText(inc, 2)}`, why: "Wrong: incurred includes amounts already paid; the reserve is case reserves + IBNR." },
      { id: "paid", text: `Its paid so far is ${resText(inc, 2)}`, why: "Wrong: incurred also includes the case reserves." },
    ]),
    explain: "Incurred = paid + case reserves. Ultimate = incurred + IBNR. Only once every claim is settled does incurred equal ultimate.",
  };
}

const ep01qbT = bibleFigures.tiny;

/** Q15: case reserves from the small motor book (table picture). */
export function ep01Q15(rng) {
  const year = rng.pick(ep01qbT.years);
  const last = (kind) => { const row = ep01qbT.data[kind][`${year}`]; return row[row.length - 1]; };
  const caseRes = resMoney(last("incurred") - last("paid"));
  return {
    id: "ep01-q15", concept: "Case reserves = incurred − paid", fromEpisode: 1, format: "numeric",
    prompt: `The table shows the small motor book on 31 December 2024 (AED thousands). What are the case reserves of the ${year} claims? Give 2 decimals.`,
    answer: caseRes, tolerance: 0.005, unit: "",
    picture: {
      kind: "table", title: "Paid and incurred so far",
      header: ["Year", "Paid", "Incurred"],
      rows: ep01qbT.years.map((y) => [String(y), resText(ep01qbT.data.paid[`${y}`].slice(-1)[0], 2), resText(ep01qbT.data.incurred[`${y}`].slice(-1)[0], 2)]),
    },
    explain: `Incurred = paid + case reserves, so case reserves = incurred − paid = ${resText(last("incurred"), 2)} − ${resText(last("paid"), 2)} = ${resText(caseRes, 2)}.`,
  };
}
