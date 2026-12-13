/**
 * sheet.js — episode 13's cheat sheet: six lines and six glossary terms.
 */

/** The cheat-sheet lines. */
export const ep13CheatLines = [
  { parts: [{ text: "Expected next year = " }, { text: "latest × (next factor − 1)", tone: "amber" }], note: "One step along the pattern, not the whole way to ultimate." },
  { parts: [{ text: "A − E = " }, { text: "actual − expected", tone: "teal" }, { text: "; as a share, ÷ expected." }], note: "Positive: more was paid than the pattern said." },
  { parts: [{ text: "Run-off = " }, { text: "opening reserve − (paid + closing reserve)", tone: "ember" }], note: "Negative is adverse development; positive is favourable." },
  { parts: [{ text: "Judge a gap against a " }, { text: "yardstick", tone: "plum" }, { text: ", not alone." }], note: "Mack's standard error is for the whole reserve: a rough guide for one year." },
  { parts: [{ text: "Compare with the " }, { text: "pattern in force at the start", tone: "lime" }], note: "A pattern changed afterwards has already absorbed the surprise." },
  { parts: [{ text: "Back-test: " }, { text: "project from an old date, then mark it", tone: "amber" }], note: "Never let later data into the projection." },
];

/** The glossary terms shown on the sheet. */
export const ep13GlossaryTerms = [
  { term: "Actual versus expected (A vs E)", definition: "the payments that arrived in a period, set beside what the selected pattern expected." },
  { term: "Roll-forward", definition: "updating a reserve between full reviews by holding the ultimates and taking off what was paid." },
  { term: "Run-off", definition: "how a reserve plays out: the opening reserve against what was paid and what is still needed." },
  { term: "Favourable development", definition: "claims cost less than estimated: the reserve was more than enough." },
  { term: "Adverse development", definition: "claims cost more than estimated: the reserve fell short." },
  { term: "Back-testing", definition: "projecting from an old valuation and comparing with the known outcome." },
];
