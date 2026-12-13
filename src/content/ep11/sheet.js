/**
 * sheet.js — episode 11's cheat sheet: six lines and six glossary terms.
 */

/** The cheat-sheet lines. */
export const ep11CheatLines = [
  { parts: [{ text: "Expected incremental = " }, { text: "exp(row effect + column effect)", tone: "amber" }], note: "The log link: effects multiply, and the value is never negative." },
  { parts: [{ text: "Pearson residual = " }, { text: "(actual − expected) ÷ √expected", tone: "teal" }], note: "Every cell on one scale, so residuals can be swapped between cells." },
  { parts: [{ text: "Dispersion φ = " }, { text: "Σ r² ÷ (cells − parameters)", tone: "plum" }], note: "Divide by the degrees of freedom, not the number of cells." },
  { parts: [{ text: "One simulation: " }, { text: "resample, rebuild, refit, add process variance", tone: "ember" }], note: "Repeat thousands of times; the totals are the distribution." },
  { parts: [{ text: "Percentile = " }, { text: "value that share of simulations fall below", tone: "lime" }], note: "99.5% means 199 futures in 200, and needs many simulations." },
  { parts: [{ text: "The mean is " }, { text: "a middle, not a safe figure", tone: "amber" }], note: "About half the futures cost more than it." },
];

/** The glossary terms shown on the sheet. */
export const ep11GlossaryTerms = [
  { term: "Bootstrap", definition: "resampling the model's own residuals to build many pseudo-triangles and their reserves." },
  { term: "Over-dispersed Poisson (ODP)", definition: "each incremental cell has variance φ times its expected value; it reproduces the chain ladder." },
  { term: "GLM and log link", definition: "expected = exp of a sum of effects, so the effects multiply." },
  { term: "Pearson residual", definition: "(actual − expected) ÷ √expected: a miss put on a common scale." },
  { term: "Dispersion parameter", definition: "φ, the spread of a cell relative to its expected value." },
  { term: "Percentile", definition: "the value below which a given share of the simulations fall." },
];
