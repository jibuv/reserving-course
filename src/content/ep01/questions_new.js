/**
 * questions_new.js — episode 1's quiz generators 1–8, `(rng) => Question`: ultimate from its
 * parts, incurred, IBNR as the gap, classifying an amount, what the reserve holds, the claim
 * lifecycle in order, short-tail or long-tail, and a reporting delay in days. Fresh figures
 * every sitting; amounts follow the course's rounding rule (shared/reserving_math.js).
 */

import { resMoney, resText } from "../shared/reserving_math.js";

/** An amount in AED thousands with 2 dp, between lo and hi. */
function ep01qK(rng, lo, hi) { return resMoney(rng.int(lo * 100, hi * 100) / 100); }

/** Whole dirhams with commas. */
export function ep01qAed(v) { return String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ","); }

const ep01qMonths = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
/** A UTC day number as "3 March 2023". */
export function ep01qDay(ms) {
  const d = new Date(ms);
  return `${d.getUTCDate()} ${ep01qMonths[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

/** Q1: ultimate = paid + case reserves + IBNR. */
export function ep01Q01(rng) {
  const paid = ep01qK(rng, 60, 200);
  const caseRes = ep01qK(rng, 5, 60);
  const ibnr = ep01qK(rng, 5, 80);
  const ult = resMoney(paid + caseRes + ibnr);
  return {
    id: "ep01-q01", concept: "Ultimate = paid + case reserves + IBNR", fromEpisode: 1, format: "numeric",
    prompt: "For one year of a motor book (AED thousands) the bars show paid so far, case reserves and IBNR on the valuation date. What is the year's ultimate? Give 2 decimals.",
    answer: ult, tolerance: 0.005, unit: "",
    picture: {
      kind: "bars", title: "AED thousands",
      rows: [{ label: "Paid", value: paid, tone: "paid" }, { label: "Case reserves", value: caseRes, tone: "case" }, { label: "IBNR", value: ibnr, tone: "ibnr" }],
    },
    explain: `Ultimate = paid + case reserves + IBNR = ${resText(paid, 2)} + ${resText(caseRes, 2)} + ${resText(ibnr, 2)} = ${resText(ult, 2)}.`,
  };
}

/** Q2: incurred = paid + case reserve, on one claim in dirhams. */
export function ep01Q02(rng) {
  const estimate = rng.int(20, 90) * 1000;
  const paid = rng.int(2, Math.floor(estimate / 1000) - 5) * 1000;
  const left = estimate - paid;
  return {
    id: "ep01-q02", concept: "Incurred = paid + case reserve", fromEpisode: 1, format: "numeric",
    prompt: `An injury claim has had AED ${ep01qAed(paid)} paid, and the handler's case reserve for what is still to pay is AED ${ep01qAed(left)}. What is the claim's incurred, in AED?`,
    answer: estimate, tolerance: 0.5, unit: "AED",
    explain: `Incurred = paid + case reserve = ${ep01qAed(paid)} + ${ep01qAed(left)} = ${ep01qAed(estimate)}. It is not the ultimate: any IBNER, cost beyond the handler's estimate, is still missing.`,
  };
}

/** Q3: IBNR is the gap between ultimate and incurred. */
export function ep01Q03(rng) {
  const paid = ep01qK(rng, 80, 220);
  const caseRes = ep01qK(rng, 10, 50);
  const incurred = resMoney(paid + caseRes);
  const ult = resMoney(incurred + ep01qK(rng, 8, 90));
  const ibnr = resMoney(ult - incurred);
  return {
    id: "ep01-q03", concept: "IBNR = ultimate − incurred", fromEpisode: 1, format: "numeric",
    prompt: `A year has paid ${resText(paid, 2)} and case reserves ${resText(caseRes, 2)} (AED thousands). Its ultimate is estimated at ${resText(ult, 2)}. How much IBNR does that imply? Give 2 decimals.`,
    answer: ibnr, tolerance: 0.005, unit: "",
    explain: `Incurred = ${resText(paid, 2)} + ${resText(caseRes, 2)} = ${resText(incurred, 2)}. IBNR = ultimate − incurred = ${resText(ult, 2)} − ${resText(incurred, 2)} = ${resText(ibnr, 2)}.`,
  };
}

const ep01qKinds = {
  paid: { text: "Paid", def: "money already handed over" },
  case: { text: "Case reserve", def: "a handler's estimate of what is still to pay on a reported claim" },
  ibner: { text: "IBNER", def: "extra cost still to come on a claim that has been reported" },
  pure: { text: "Pure IBNR", def: "cost of a claim that happened but has not been reported" },
};
const ep01qScenes = [
  { kind: "paid", text: "The garage's repair bill, settled by bank transfer before the valuation date.", why: "the money has already left the insurer" },
  { kind: "case", text: "A handler's written estimate of the hospital costs still to pay on an injury claim reported last month.", why: "it is a handler's estimate on a known claim" },
  { kind: "ibner", text: "The amount by which a reported injury claim will finally exceed its paid plus case reserve.", why: "the claim is known, but not enough of its cost is in the file" },
  { kind: "pure", text: "A crash in December whose claim the insurer will first hear of in February, after the valuation date of 31 December.", why: "the crash has happened but nobody has reported it" },
  { kind: "case", text: "The estimate a handler sets on the day a theft is reported, before any payment.", why: "it is the handler's estimate on a reported claim" },
  { kind: "pure", text: "Injuries from crashes before the valuation date that lawyers have not yet written about.", why: "nobody has reported them yet, though the crashes have happened" },
];

/** Q4: where does this amount belong? */
export function ep01Q04(rng) {
  const s = rng.pick(ep01qScenes);
  return {
    id: "ep01-q04", concept: "Classifying an amount: paid, case reserve, IBNER or pure IBNR", fromEpisode: 1, format: "choice",
    prompt: `On the valuation date, where does this amount belong? ${s.text}`,
    answer: s.kind,
    options: rng.shuffle(Object.entries(ep01qKinds).map(([id, k]) => ({
      id, text: k.text,
      why: id === s.kind ? `Right: ${s.why}.` : `Wrong: ${k.text} means ${k.def}.`,
    }))),
    explain: `It is ${ep01qKinds[s.kind].text.toLowerCase()}: ${s.why}. Paid is handed over; a case reserve is a handler's estimate on a reported claim; IBNER is more to come on reported claims; pure IBNR is for claims not yet reported.`,
  };
}

const ep01qReserveItems = [
  { text: "Case reserves on reported claims", inReserve: true, why: "still to pay, so part of the reserve" },
  { text: "IBNER: growth still to come on reported claims", inReserve: true, why: "still to pay, so part of the reserve" },
  { text: "Pure IBNR: claims not yet reported", inReserve: true, why: "owed for past crashes, so part of the reserve" },
  { text: "Payments made before the valuation date", inReserve: false, why: "already paid, so no longer owed" },
  { text: "Premium received for the year", inReserve: false, why: "income, not a debt for claims" },
  { text: "Crashes that will happen after the valuation date", inReserve: false, why: "not yet happened, so not owed for past crashes" },
];

/** Q5: what the reserve holds. */
export function ep01Q05(rng) {
  const yes = rng.shuffle(ep01qReserveItems.filter((i) => i.inReserve)).slice(0, rng.int(2, 3));
  const no = rng.shuffle(ep01qReserveItems.filter((i) => !i.inReserve)).slice(0, 2);
  const options = rng.shuffle([...yes, ...no].map((it) => ({
    id: `r${ep01qReserveItems.indexOf(it)}`, text: it.text, why: `${it.inReserve ? "In the reserve" : "Not in the reserve"}: ${it.why}.`,
  })));
  return {
    id: "ep01-q05", concept: "What the reserve is made of", fromEpisode: 1, format: "multiSelect",
    prompt: "Which of these are part of the insurer's reserve on the valuation date? Select all that apply.",
    answer: yes.map((it) => `r${ep01qReserveItems.indexOf(it)}`), options,
    explain: "The reserve is everything still to pay for crashes that have already happened: case reserves + IBNR (IBNER + pure IBNR). Amounts already paid, premium, and future crashes are not part of it.",
  };
}

/** Q6: the claim lifecycle, in order. */
export function ep01Q06(rng) {
  const items = [
    { id: "a", text: "The crash happens (occurrence)" },
    { id: "b", text: "The insurer is told of the claim (reporting)" },
    { id: "c", text: "A handler sets the first case estimate" },
    { id: "d", text: "Payments are made" },
    { id: "e", text: "The last payment is made and the claim closes (settlement)" },
  ];
  return {
    id: "ep01-q06", concept: "The claim lifecycle", fromEpisode: 1, format: "order",
    prompt: "Put the stages of a claim's life in order.", items: rng.shuffle(items), answer: ["a", "b", "c", "d", "e"],
    explain: "Occurrence → reporting → first case estimate → payments → settlement. The gap from occurrence to reporting is the reporting delay; from reporting to settlement, the settlement delay. A closed claim can still be reopened.",
  };
}

const ep01qTails = [
  { text: "replacing a cracked windscreen", tail: "short", why: "it is reported and paid within days" },
  { text: "repairing the policyholder's own car after a crash", tail: "short", why: "it is quoted, repaired and paid within weeks" },
  { text: "a stolen car", tail: "short", why: "it is settled within months once the car is not found" },
  { text: "a passenger's injury taken to court", tail: "long", why: "recovery, lawyers and the court can take years" },
  { text: "blood money (diya) after a fatal crash", tail: "long", why: "it often waits for a court decision, which can take years" },
  { text: "lifelong care for a badly injured driver", tail: "long", why: "payments run for many years" },
];

/** Q7: short-tail or long-tail. */
export function ep01Q07(rng) {
  const c = rng.pick(ep01qTails);
  return {
    id: "ep01-q07", concept: "Short-tail versus long-tail", fromEpisode: 1, format: "choice",
    prompt: `Inside a motor book, is a claim for ${c.text} typically short-tail or long-tail?`,
    answer: c.tail,
    options: rng.shuffle([
      { id: "short", text: "Short-tail: settled in months", why: c.tail === "short" ? `Right: ${c.why}.` : `Wrong: ${c.why}, so it is long-tail.` },
      { id: "long", text: "Long-tail: can stay open for years", why: c.tail === "long" ? `Right: ${c.why}.` : `Wrong: ${c.why}, so it is short-tail.` },
    ]),
    explain: `${c.tail === "short" ? "Short-tail" : "Long-tail"}: ${c.why}. In motor, own damage, glass and theft are short-tail; bodily injury is long-tail.`,
  };
}

/** Q8: a reporting delay (or settlement delay) in days. */
export function ep01Q08(rng) {
  const day = 86400000;
  const crash = Date.UTC(2023, 0, 1) + rng.int(0, 300) * day;
  const report = crash + rng.int(1, 150) * day;
  const settle = report + rng.int(20, 400) * day;
  const which = rng.pick(["reporting", "settlement"]);
  const ans = which === "reporting" ? (report - crash) / day : (settle - report) / day;
  return {
    id: "ep01-q08", concept: "Reporting delay and settlement delay", fromEpisode: 1, format: "numeric",
    prompt: `A crash happens on ${ep01qDay(crash)}. The claim is reported on ${ep01qDay(report)} and settled on ${ep01qDay(settle)}. What is its ${which} delay, in days?`,
    answer: ans, tolerance: 0.5, unit: "days",
    explain: which === "reporting"
      ? `Reporting delay = days from the crash to the report: ${ep01qDay(crash)} to ${ep01qDay(report)} is ${ans} days.`
      : `Settlement delay = days from the report to settlement: ${ep01qDay(report)} to ${ep01qDay(settle)} is ${ans} days.`,
  };
}
