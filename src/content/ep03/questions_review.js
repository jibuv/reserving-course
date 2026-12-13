/**
 * questions_review.js — episode 3's five review generators, on ideas from episodes 1 and 2:
 * ultimate from its parts, what incurred means, cumulative from incrementals, an incremental
 * from cumulatives, and the accident year a payment belongs to.
 */

/** Q11 (ep 1): ultimate = paid + case reserves + IBNR. */
export function ep03Q11(rng) {
  const paid = rng.int(80, 200);
  const caseRes = rng.int(10, 60);
  const ibnr = rng.int(5, 50);
  return {
    id: "ep03-q11", concept: "Ultimate from paid, case reserves and IBNR", fromEpisode: 1, format: "numeric",
    prompt: `An accident year has paid ${paid}, case reserves ${caseRes} and IBNR ${ibnr} (AED thousands). What is its ultimate?`,
    answer: paid + caseRes + ibnr, tolerance: 0, unit: "",
    explain: `Ultimate = paid + case reserves + IBNR = ${paid} + ${caseRes} + ${ibnr} = ${paid + caseRes + ibnr}.`,
  };
}

/** Q12 (ep 1): what incurred means. */
export function ep03Q12(rng) {
  return {
    id: "ep03-q12", concept: "Incurred = paid + case reserves", fromEpisode: 1, format: "choice",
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
export function ep03Q13(rng) {
  const inc = [rng.int(80, 160), rng.int(30, 70), rng.int(5, 30)];
  const cum = inc[0] + inc[1] + inc[2];
  return {
    id: "ep03-q13", concept: "Cumulative from incremental", fromEpisode: 2, format: "numeric",
    prompt: `An accident year's incremental paid amounts at 12, 24 and 36 months are ${inc.join(", ")}. What is its cumulative paid at 36 months?`,
    answer: cum, tolerance: 0, unit: "",
    explain: `Cumulative is the running sum: ${inc.join(" + ")} = ${cum}.`,
  };
}

/** Q14 (ep 2): an incremental value from cumulatives. */
export function ep03Q14(rng) {
  const a = rng.int(120, 200);
  const b = a + rng.int(10, 60);
  return {
    id: "ep03-q14", concept: "Incremental from cumulative", fromEpisode: 2, format: "numeric",
    prompt: `An accident year's cumulative paid is ${a} at 12 months and ${b} at 24 months. How much was paid between 12 and 24 months?`,
    answer: b - a, tolerance: 0, unit: "",
    explain: `Incremental = later cumulative − earlier cumulative = ${b} − ${a} = ${b - a}.`,
  };
}

/** Q15 (ep 2): which accident year a payment belongs to. */
export function ep03Q15(rng) {
  const ay = rng.int(2021, 2023);
  const later = ay + rng.int(1, 2);
  return {
    id: "ep03-q15", concept: "Accident year of a payment", fromEpisode: 2, format: "choice",
    prompt: `A car crash happens on 3 March ${ay}. A payment on that claim is made on 10 May ${later}. Which accident year does the payment belong to?`,
    answer: "ay",
    options: rng.shuffle([
      { id: "ay", text: `${ay}`, why: "Right: the accident year is the year of the accident, whenever the payment is made." },
      { id: "pay", text: `${later}`, why: "Wrong: that is the calendar year of the payment, not the year of the accident." },
      { id: "next", text: `${ay - 1}`, why: "Wrong: the accident happened after that year had ended." },
    ]),
    explain: `Accident year ${ay}. The payment sits in that row, at an age of ${(later - ay + 1) * 12} months, on the calendar-year ${later} diagonal.`,
  };
}
