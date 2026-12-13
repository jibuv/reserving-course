/**
 * sheet.js — episode 1's cheat sheet: six lines and six glossary terms.
 */

/** The cheat-sheet lines. */
export const ep01CheatLines = [
  { parts: [{ text: "Ultimate = " }, { text: "paid + case reserve + IBNR", tone: "plum" }], note: "The final cost, known for sure only at settlement." },
  { parts: [{ text: "Incurred = " }, { text: "paid + case reserve", tone: "ember" }], note: "Incurred is not ultimate: it leaves out IBNR." },
  { parts: [{ text: "IBNR = " }, { text: "IBNER + pure IBNR", tone: "amber" }], note: "More to come on known claims, plus claims not yet reported." },
  { parts: [{ text: "Reserve = " }, { text: "case reserve + IBNR", tone: "teal" }], note: "Everything still to pay for crashes that have happened." },
  { parts: [{ text: "Lifecycle: " }, { text: "occur → report → estimate → pay → settle", tone: "lime" }], note: "Reporting delay, then settlement delay; a closed claim can reopen." },
  { parts: [{ text: "Own damage " }, { text: "short-tail", tone: "teal" }, { text: "; injury " }, { text: "long-tail", tone: "ember" }], note: "Every figure is as at one valuation date." },
];

/** The glossary terms shown on the sheet. */
export const ep01GlossaryTerms = [
  { term: "Reserve", definition: "what the insurer must still pay for crashes that have already happened." },
  { term: "Case reserve", definition: "a claims handler's estimate of what is still to pay on one reported claim." },
  { term: "IBNR", definition: "incurred but not reported: IBNER (more on known claims) plus pure IBNR (unreported claims)." },
  { term: "Incurred", definition: "paid so far plus case reserves." },
  { term: "Ultimate", definition: "the total a claim or year will cost once every claim is settled." },
  { term: "Valuation date", definition: "the day the figures are taken as at; later events are not in them." },
];
