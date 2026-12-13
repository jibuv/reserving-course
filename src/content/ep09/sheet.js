/**
 * sheet.js — episode 9's cheat sheet: six lines and six glossary terms.
 */

/** The cheat-sheet lines. */
export const ep09CheatLines = [
  { parts: [{ text: "Ultimate count = " }, { text: "latest count × count CDF", tone: "amber" }], note: "Counts are reported early, so their CDFs are small." },
  { parts: [{ text: "Severity = " }, { text: "ultimate cost ÷ ultimate count", tone: "teal" }], note: "The average cost per claim." },
  { parts: [{ text: "Frequency = " }, { text: "claims ÷ exposure", tone: "lime" }], note: "Cost = exposure × frequency × severity." },
  { parts: [{ text: "Frequency-severity: " }, { text: "ultimate count × selected severity", tone: "plum" }], note: "Trend older years' severities to the young year's prices." },
  { parts: [{ text: "Inflate: × (1 + r)ⁿ; " }, { text: "deflate: ÷ (1 + r)ⁿ", tone: "lime" }], note: "n = years between the payment and the target year." },
  { parts: [{ text: "Deflate by " }, { text: "payment year", tone: "ember" }, { text: ", project, re-inflate" }], note: "Never add inflation to the plain chain ladder: it is already in the factors." },
];

/** The glossary terms shown on the sheet. */
export const ep09GlossaryTerms = [
  { term: "Severity", definition: "the average cost per claim: ultimate cost ÷ ultimate claim count." },
  { term: "Frequency", definition: "claims per unit of exposure, such as per vehicle-year." },
  { term: "Frequency-severity method", definition: "ultimate = ultimate claim count × ultimate average cost." },
  { term: "Claims inflation", definition: "the rise in what claims cost to settle, which can differ from general prices." },
  { term: "Superimposed inflation", definition: "claims inflation above general price inflation." },
  { term: "Deflate", definition: "restate amounts in one year's money by taking inflation out, payment year by payment year." },
];
