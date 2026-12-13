/**
 * sheet.js — episode 5's cheat sheet: six lines and six glossary terms.
 */

/** The cheat-sheet lines. */
export const ep05CheatLines = [
  { parts: [{ text: "Averages: " }, { text: "all years · latest n · without high and low", tone: "amber" }], note: "Latest years when the pattern has changed; all years when nothing has." },
  { parts: [{ text: "Leave a point out only " }, { text: "for a cause you can name", tone: "ember" }], note: "A large claim, a one-off event, a data error. Never because it costs money." },
  { parts: [{ text: "Selected factor + " }, { text: "a record of every choice", tone: "teal" }], note: "Years used, years left out, and why." },
  { parts: [{ text: "Exponential decay: " }, { text: "ln(f − 1) = a + b·k", tone: "amber" }], note: "Logarithms turn the curve into a straight line; fit it by least squares." },
  { parts: [{ text: "Least squares: " }, { text: "b = Σ(k − k̄)(y − ȳ) ÷ Σ(k − k̄)², a = ȳ − b·k̄", tone: "plum" }], note: "The line with the smallest total of squared misses." },
  { parts: [{ text: "Tail = " }, { text: "product of the fitted factors past the last age", tone: "lime" }], note: "Multiply every CDF by it. Never fit a tail to two points." },
];

/** The glossary terms shown on the sheet. */
export const ep05GlossaryTerms = [
  { term: "Selected factor", definition: "the factor you choose to use at a step, with the reason recorded." },
  { term: "Outlier", definition: "a link ratio far from the others, often from a one-off cause." },
  { term: "Tail factor", definition: "development from the triangle's last age to ultimate." },
  { term: "Logarithm", definition: "ln(x) is the power of e (about 2.7183) that gives x." },
  { term: "Exponential decay", definition: "shrinking by the same fraction every step; a straight line on a log scale." },
  { term: "Least squares", definition: "fitting the line with the smallest total of squared misses." },
];
