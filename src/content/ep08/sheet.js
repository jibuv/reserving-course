/**
 * sheet.js — episode 8's cheat sheet: six lines and six glossary terms.
 */

/** The cheat-sheet lines. */
export const ep08CheatLines = [
  { parts: [{ text: "Case reserves = " }, { text: "incurred − paid", tone: "ember" }], note: "Only the latest diagonal is still held: a case reserve is a balance." },
  { parts: [{ text: "Paid is " }, { text: "objective but slow", tone: "teal" }, { text: "; incurred is " }, { text: "faster but judged", tone: "plum" }], note: "Case reserves are a claims handler's estimate." },
  { parts: [{ text: "Paid-to-incurred = " }, { text: "paid ÷ incurred", tone: "amber" }, { text: ", read down each column" }], note: "A whole diagonal out of line: settlement speed or case-reserve habits changed." },
  { parts: [{ text: "Strengthen the latest diagonal → " }, { text: "every incurred factor inflates", tone: "ember" }], note: "Numerators rise, denominators do not: IBNR rises when it should fall." },
  { parts: [{ text: "Berquist-Sherman: restated incurred = " }, { text: "paid + today's level × case", tone: "lime" }], note: "Put every year on today's footing before the chain ladder." },
  { parts: [{ text: "Never " }, { text: "average paid and incurred", tone: "amber" }, { text: " before asking why they differ" }], note: "Find the distorted ledger, restate it, then choose." },
];

/** The glossary terms shown on the sheet. */
export const ep08GlossaryTerms = [
  { term: "Case reserve adequacy", definition: "how well case reserves match what the claims turn out to cost." },
  { term: "Case reserve strengthening", definition: "raising case reserves on open claims, for example by a change of policy." },
  { term: "Settlement rate", definition: "how quickly claims are settled: the share settled by each age." },
  { term: "Berquist-Sherman", definition: "restating older cells to today's case-reserve adequacy or settlement rate before projecting." },
  { term: "Munich chain ladder", definition: "projects paid and incurred together, each corrected by the paid-to-incurred ratio." },
  { term: "Paid-to-incurred ratio", definition: "paid ÷ incurred: how far payments have caught up with the estimates." },
];
