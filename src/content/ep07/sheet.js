/**
 * sheet.js — episode 7's cheat sheet: six lines and six glossary terms.
 */

/** The cheat-sheet lines. */
export const ep07CheatLines = [
  { parts: [{ text: "Used-up premium = " }, { text: "premium ÷ CDF", tone: "amber" }], note: "The same as premium × percentage developed." },
  { parts: [{ text: "Cape Cod ELR = " }, { text: "Σ paid ÷ Σ used-up premium", tone: "amber" }], note: "Paid to date over the premium whose claims have emerged." },
  { parts: [{ text: "It is a " }, { text: "weighted average", tone: "teal" }, { text: " of the year ratios paid ÷ used-up" }], note: "Weights = used-up ÷ total used-up: mature years count more." },
  { parts: [{ text: "Then BF: reserve = " }, { text: "% unpaid × ELR × premium", tone: "ember" }], note: "Same percentage unpaid as BF; only the ELR changes." },
  { parts: [{ text: "Pool at " }, { text: "one price and cost level", tone: "lime" }], note: "On-level premium for rate changes; older claims to today's cost level." },
  { parts: [{ text: "Decay factor D: a year k away counts " }, { text: "D to the power k", tone: "plum" }], note: "D = 1 is the Cape Cod; D = 0 gives back the chain ladder." },
];

/** The glossary terms shown on the sheet. */
export const ep07GlossaryTerms = [
  { term: "Cape Cod", definition: "BF with one ELR for all years, measured from the triangle's paid and used-up premium." },
  { term: "Stanard-Bühlmann", definition: "another name for the Cape Cod method." },
  { term: "Used-up premium", definition: "the share of a year's premium whose claims have emerged: premium ÷ CDF." },
  { term: "Cape Cod ELR", definition: "total paid ÷ total used-up premium; a weighted average of the years' ratios." },
  { term: "On-level premium", definition: "premium restated at today's rate level, so years can be pooled." },
  { term: "Decay factor", definition: "makes distant years count less when estimating one year's ELR (generalised Cape Cod)." },
];
