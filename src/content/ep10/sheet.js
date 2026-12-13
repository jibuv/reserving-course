/**
 * sheet.js — episode 10's cheat sheet: six lines and six glossary terms.
 */

/** The cheat-sheet lines. */
export const ep10CheatLines = [
  { parts: [{ text: "Variance = " }, { text: "average squared distance from the mean", tone: "amber" }], note: "Standard deviation is its square root, back in dirhams." },
  { parts: [{ text: "Coefficient of variation = " }, { text: "standard error ÷ reserve", tone: "teal" }], note: "Largest standard error and largest CV are usually different years." },
  { parts: [{ text: "Mack: " }, { text: "expected = f × current; variance = σ² × current; years independent", tone: "plum" }], note: "Test them with residual plots before quoting a standard error." },
  { parts: [{ text: "σ² = " }, { text: "Σ (miss² ÷ current) ÷ (n − 1)", tone: "amber" }], note: "The last step uses Mack's rule: the smallest of three." },
  { parts: [{ text: "Mean squared error = " }, { text: "process part + parameter part", tone: "ember" }], note: "Add the squares, then take the root; never add standard errors." },
  { parts: [{ text: "Range = reserve ± " }, { text: "standard error", tone: "lime" }], note: "A typical miss, not a maximum: bigger ones happen." },
];

/** The glossary terms shown on the sheet. */
export const ep10GlossaryTerms = [
  { term: "Standard error", definition: "the standard deviation of an estimate: how far it typically lands from the truth." },
  { term: "Coefficient of variation", definition: "standard error divided by the estimate: uncertainty relative to size." },
  { term: "Mack model", definition: "the chain ladder with three assumptions, giving each year's standard error." },
  { term: "Process error", definition: "the randomness of the future payments themselves." },
  { term: "Parameter error", definition: "the error from estimating the factors from few years." },
  { term: "Residual", definition: "a miss divided by its expected standard deviation, plotted to test the assumptions." },
];
