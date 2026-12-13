/**
 * questions_review.js — episode 4's five review generators, on ideas from episodes 1–3:
 * ultimate from its parts, incurred, cumulative from incrementals, a link ratio, and a
 * calendar-year effect against an origin-year effect.
 */

import { resText } from "../shared/reserving_math.js";

/** Q11 (ep 1): ultimate = paid + case reserves + IBNR. */
export function ep04Q11(rng) {
  const paid = rng.int(80, 200);
  const caseRes = rng.int(10, 60);
  const ibnr = rng.int(5, 50);
  return {
    id: "ep04-q11", concept: "Ultimate from paid, case reserves and IBNR", fromEpisode: 1, format: "numeric",
    prompt: `An accident year has paid ${paid}, case reserves ${caseRes} and IBNR ${ibnr} (AED thousands). What is its ultimate?`,
    answer: paid + caseRes + ibnr, tolerance: 0, unit: "",
    explain: `Ultimate = paid + case reserves + IBNR = ${paid} + ${caseRes} + ${ibnr} = ${paid + caseRes + ibnr}.`,
  };
}

/** Q12 (ep 1): what incurred means. */
export function ep04Q12(rng) {
  return {
    id: "ep04-q12", concept: "Incurred = paid + case reserves", fromEpisode: 1, format: "choice",
    prompt: "What does incurred mean for an accident year?", answer: "pc",
    options: rng.shuffle([
      { id: "pc", text: "Paid to date plus case reserves", why: "Right: incurred adds the claims handlers' estimates on known claims to what has been paid." },
      { id: "ult", text: "The ultimate cost of the year", why: "Wrong: incurred leaves out IBNR, so it is usually below the ultimate." },
      { id: "paid", text: "Paid to date only", why: "Wrong: that is paid; incurred also includes case reserves." },
      { id: "ibnr", text: "Paid plus IBNR", why: "Wrong: incurred includes case reserves, not IBNR." },
    ]),
    explain: "Incurred = paid + case reserves. Ultimate = incurred + IBNR.",
  };
}

/** Q13 (ep 2): a cumulative value from incrementals. */
export function ep04Q13(rng) {
  const inc = [rng.int(80, 160), rng.int(30, 70), rng.int(5, 30)];
  const cum = inc[0] + inc[1] + inc[2];
  return {
    id: "ep04-q13", concept: "Cumulative from incremental", fromEpisode: 2, format: "numeric",
    prompt: `An accident year's incremental paid amounts at 12, 24 and 36 months are ${inc.join(", ")}. What is its cumulative paid at 36 months?`,
    answer: cum, tolerance: 0, unit: "",
    explain: `Cumulative is the running sum: ${inc.join(" + ")} = ${cum}.`,
  };
}

/** Q14 (ep 3): a link ratio. */
export function ep04Q14(rng) {
  const a = rng.int(100, 220);
  const b = a + rng.int(5, 40);
  const r = resText(b / a, 4);
  return {
    id: "ep04-q14", concept: "A link ratio", fromEpisode: 3, format: "numeric",
    prompt: `An accident year's cumulative paid is ${a} at 24 months and ${b} at 36 months. What is its link ratio from 24 to 36 months? Give 4 decimals.`,
    answer: Number(r), tolerance: 0.00005, unit: "",
    explain: `Link ratio = later ÷ earlier = ${b} ÷ ${a} = ${r}.`,
  };
}

/** Q15 (ep 3): calendar-year or origin-year effect. */
export function ep04Q15(rng) {
  const diag = rng.pick([2023, 2024]);
  return {
    id: "ep04-q15", concept: "Calendar-year effect versus origin-year effect", fromEpisode: 3, format: "choice",
    prompt: `Every link ratio ending in calendar year ${diag} is higher than usual, in every accident year. What is this most likely to be?`,
    answer: "cy",
    options: rng.shuffle([
      { id: "cy", text: "A calendar-year effect, such as inflation or a claims-system change", why: "Right: a whole diagonal out of line points to something that happened in that calendar year." },
      { id: "ay", text: "One unusual accident year", why: "Wrong: an unusual accident year shows as one row out of line, not one diagonal." },
      { id: "age", text: "A normal pattern of development by age", why: "Wrong: a development pattern shows down a column, the same in every calendar year." },
    ]),
    explain: `A diagonal is one calendar year. When every cell on the ${diag} diagonal is high, the cause is something in ${diag}, not in one accident year.`,
  };
}
