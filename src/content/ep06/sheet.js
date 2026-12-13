/**
 * sheet.js — episode 6's cheat sheet: six lines and six glossary terms.
 */

/** The cheat-sheet lines. */
export const ep06CheatLines = [
  { parts: [{ text: "ELR method: ultimate = " }, { text: "ELR × premium", tone: "amber" }], note: "Ignores the year's own data: a finished year still gets a reserve." },
  { parts: [{ text: "Percentage unpaid = " }, { text: "1 − 1 ÷ CDF", tone: "plum" }], note: "With incurred CDFs it is the percentage unreported." },
  { parts: [{ text: "BF reserve = " }, { text: "(1 − 1 ÷ CDF) × ELR × premium", tone: "ember" }], note: "BF ultimate = paid + BF reserve: keep what has been paid." },
  { parts: [{ text: "BF = " }, { text: "Z × chain ladder + (1 − Z) × ELR ultimate", tone: "teal" }], note: "Credibility Z = 1 ÷ CDF, from the development pattern." },
  { parts: [{ text: "Benktander: " }, { text: "BF again, with the BF ultimate as prior", tone: "lime" }], note: "Lies between BF and the chain ladder." },
  { parts: [{ text: "Young year: " }, { text: "BF", tone: "amber" }, { text: " · mature year: " }, { text: "chain ladder", tone: "teal" }], note: "Take the ELR from outside the data, say where from, show what another would do." },
];

/** The glossary terms shown on the sheet. */
export const ep06GlossaryTerms = [
  { term: "ELR", definition: "expected loss ratio: the share of premium claims are expected to cost." },
  { term: "A priori", definition: "chosen before looking at the year's own claims: pricing, plans, older years, benchmarks." },
  { term: "Bornhuetter-Ferguson", definition: "paid to date plus the unpaid share of the ELR ultimate." },
  { term: "Percentage unpaid", definition: "the share of the ultimate still to be paid: 1 − 1 ÷ CDF." },
  { term: "Credibility", definition: "the weight Z given to a year's own data against the prior; in BF, Z = 1 ÷ CDF." },
  { term: "Benktander", definition: "Bornhuetter-Ferguson applied twice, the second time with the BF ultimate as prior." },
];
