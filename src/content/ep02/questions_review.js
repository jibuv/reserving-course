/**
 * questions_review.js — episode 2's five review generators, on ideas from episode 1:
 * ultimate from its parts, incurred, where an amount belongs, short- against long-tail
 * claims, and a reporting delay.
 */

import { ep02qDate } from "./questions_new.js";

/** Q11 (ep 1): ultimate = paid + case reserves + IBNR. */
export function ep02Q11(rng) {
  const paid = rng.int(60, 220);
  const caseRes = rng.int(10, 70);
  const ibnr = rng.int(5, 60);
  return {
    id: "ep02-q11", concept: "Ultimate from paid, case reserves and IBNR", fromEpisode: 1, format: "numeric",
    prompt: `An accident year has paid ${paid}, case reserves ${caseRes} and IBNR ${ibnr} (AED thousands). What is its ultimate?`,
    answer: paid + caseRes + ibnr, tolerance: 0, unit: "",
    explain: `Ultimate = paid + case reserves + IBNR = ${paid} + ${caseRes} + ${ibnr} = ${paid + caseRes + ibnr}.`,
  };
}

/** Q12 (ep 1): incurred leaves IBNR out. */
export function ep02Q12(rng) {
  const paid = rng.int(60, 220);
  const caseRes = rng.int(10, 70);
  const ibnr = rng.int(5, 60);
  return {
    id: "ep02-q12", concept: "Incurred = paid + case reserves", fromEpisode: 1, format: "numeric",
    prompt: `Paid to date is ${paid}, case reserves are ${caseRes} and IBNR is ${ibnr} (AED thousands). What is incurred?`,
    answer: paid + caseRes, tolerance: 0, unit: "",
    explain: `Incurred = paid + case reserves = ${paid} + ${caseRes} = ${paid + caseRes}. IBNR is not in incurred: that is why incurred is not the ultimate.`,
  };
}

const ep02qrAmounts = [
  { text: "The claims handler expects a further amount to be paid on a claim already reported", answer: "case" },
  { text: "Accidents that have happened but that nobody has told the insurer about yet", answer: "ibnr" },
  { text: "Money already sent to a garage for a repair", answer: "paid" },
];

/** Q13 (ep 1): where does an amount belong? */
export function ep02Q13(rng) {
  const s = rng.pick(ep02qrAmounts);
  const why = {
    paid: "paid: money that has already left the insurer.",
    case: "case reserve: the handler's estimate of what is still to pay on a known claim.",
    ibnr: "IBNR: an estimate for claims not yet reported, or not yet fully reported.",
  };
  const options = [["paid", "Paid"], ["case", "Case reserve"], ["ibnr", "IBNR"]].map(([id, text]) => (
    { id, text, why: `${id === s.answer ? "Right" : "Wrong"}: ${why[id]}` }
  ));
  return {
    id: "ep02-q13", concept: "Paid, case reserve or IBNR", fromEpisode: 1, format: "choice",
    prompt: `Where does this belong in the insurer's view? "${s.text}"`,
    answer: s.answer, options: rng.shuffle(options),
    explain: "Paid has left the insurer; a case reserve is an estimate on a known claim; IBNR covers claims not yet reported or not yet fully reported.",
  };
}

/** Q14 (ep 1): short-tail against long-tail. */
export function ep02Q14(rng) {
  const askLong = rng.next() < 0.5;
  return {
    id: "ep02-q14", concept: "Short-tail and long-tail claims", fromEpisode: 1, format: "choice",
    prompt: `Which motor claim is typically ${askLong ? "long-tail (years to settle)" : "short-tail (settled within months)"}?`,
    answer: askLong ? "tp" : "od",
    options: rng.shuffle([
      { id: "od", text: "Own-damage repair to the policyholder's car", why: askLong ? "Wrong: a repair is usually settled within months: short-tail." : "Right: a repair is usually paid within months." },
      { id: "tp", text: "Third-party bodily injury that goes to court", why: askLong ? "Right: injury claims can take years, through treatment and court." : "Wrong: injury claims can run for years: long-tail." },
    ]),
    explain: "Own damage settles in months (short-tail); third-party bodily injury can run for years (long-tail).",
  };
}

/** Q15 (ep 1): a reporting delay in days. */
export function ep02Q15(rng) {
  const y = rng.int(2021, 2024);
  const m = rng.int(1, 10);
  const d = rng.int(1, 20);
  const delay = rng.int(2, 60);
  const acc = Date.UTC(y, m - 1, d);
  const rep = new Date(acc + delay * 86400000);
  const words = (t) => { const x = new Date(t); return ep02qDate(x.getUTCFullYear(), x.getUTCMonth() + 1, x.getUTCDate()); };
  return {
    id: "ep02-q15", concept: "Reporting delay", fromEpisode: 1, format: "numeric",
    prompt: `An accident happened on ${words(acc)} and was reported to the insurer on ${words(rep.getTime())}. What was the reporting delay, in days?`,
    answer: delay, tolerance: 0, unit: "days",
    explain: `The reporting delay is the time from the accident to the report: ${delay} days.`,
  };
}
