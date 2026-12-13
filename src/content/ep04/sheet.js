/**
 * sheet.js — episode 4's cheat sheet: six lines and six glossary terms.
 */

/** The cheat-sheet lines. */
export const ep04CheatLines = [
  { parts: [{ text: "Age-to-age factor = " }, { text: "Σ later column ÷ Σ earlier column", tone: "amber" }], note: "Only the years that have both ages." },
  { parts: [{ text: "It is a " }, { text: "volume-weighted", tone: "teal" }, { text: " average of the link ratios." }], note: "Bigger years count for more than in a simple average." },
  { parts: [{ text: "CDF = " }, { text: "product of the remaining factors", tone: "amber" }], note: "Build it from the oldest age down." },
  { parts: [{ text: "Ultimate = latest × " }, { text: "CDF at its own latest age", tone: "plum" }], note: "The commonest slip is the CDF one age off." },
  { parts: [{ text: "Reserve = " }, { text: "ultimate − latest", tone: "ember" }], note: "On incurred data the reserve is IBNR." },
  { parts: [{ text: "Percentage developed = " }, { text: "1 ÷ CDF", tone: "lime" }], note: "A young year rests on one cell times a big factor." },
];

/** The glossary terms shown on the sheet. */
export const ep04GlossaryTerms = [
  { term: "Chain ladder", definition: "projects each year to ultimate with factors taken from the older years' development." },
  { term: "Age-to-age factor", definition: "how much a column grows from one age to the next, from column sums." },
  { term: "Volume-weighted average", definition: "an average where each year counts in proportion to its size." },
  { term: "CDF", definition: "cumulative development factor: the factor from an age all the way to ultimate." },
  { term: "Percentage developed", definition: "the share of the ultimate already in the data: 1 ÷ CDF." },
  { term: "Projection", definition: "filling the lower triangle with estimates." },
];
