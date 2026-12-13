/**
 * sheet.js — episode 12's cheat sheet: six lines and six glossary terms.
 */

/** The cheat-sheet lines. */
export const ep12CheatLines = [
  { parts: [{ text: "Calendar year = " }, { text: "accident year + age ÷ 12 − 1", tone: "amber" }], note: "Forget the − 1 and every payment lands a year late." },
  { parts: [{ text: "Present value = " }, { text: "Σ payment ÷ (1 + r)ᵗ", tone: "teal" }], note: "One division per payment; t counts years from the valuation date." },
  { parts: [{ text: "Duration = " }, { text: "Σ t × PV ÷ Σ PV", tone: "lime" }], note: "The longer it is, the more a rate change moves the liability." },
  { parts: [{ text: "ULAE = " }, { text: "paid-to-paid ratio × future payments", tone: "plum" }], note: "Add expenses to the cash flows before discounting." },
  { parts: [{ text: "IFRS 17 liability = " }, { text: "discounted best estimate + risk adjustment", tone: "ember" }], note: "State the confidence level used." },
  { parts: [{ text: "Claims development table: " }, { text: "undiscounted", tone: "amber" }], note: "Always name the basis: undiscounted, discounted, or with margin." },
];

/** The glossary terms shown on the sheet. */
export const ep12GlossaryTerms = [
  { term: "Cash-flow pattern", definition: "when the reserve is expected to be paid, by calendar year." },
  { term: "Present value", definition: "what future payments are worth today, each divided by (1 + r)ᵗ." },
  { term: "Duration", definition: "the average time to payment, weighted by present value." },
  { term: "ULAE", definition: "unallocated claims expenses, spread by the paid-to-paid ratio." },
  { term: "Risk adjustment", definition: "IFRS 17's compensation for non-financial risk, with a stated confidence level." },
  { term: "Technical provisions", definition: "what an insurer holds for its obligations: in Solvency II, best estimate + risk margin." },
];
