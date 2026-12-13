/**
 * sheet.js — episode 3's cheat sheet: six lines and six glossary terms.
 */

import { bibleFigures } from "../bible/figures.js";
import { resText } from "../shared/reserving_math.js";

const ep03sPaid = bibleFigures.tiny.data.paid["2021"];

/** The cheat-sheet lines. */
export const ep03CheatLines = [
  { parts: [{ text: "Row = " }, { text: "accident year", tone: "teal" }, { text: " · column = age · diagonal = " }, { text: "calendar year", tone: "amber" }], note: "Calendar year = accident year + age in years − 1." },
  { parts: [{ text: "Link ratio = " }, { text: "later cell ÷ earlier cell", tone: "amber" }, { text: ", same row" }], note: `AY2021 24→36: ${ep03sPaid[2]} ÷ ${ep03sPaid[1]} = ${resText(bibleFigures.tiny.link_ratios["2021_24"], 4)}.` },
  { parts: [{ text: "A " }, { text: "stable column", tone: "lime" }, { text: " means the years develop alike at that age." }], note: "Ratios fall towards 1 as years settle." },
  { parts: [{ text: "Diagonal out of line → " }, { text: "calendar-year effect", tone: "ember" }], note: "Inflation, a court ruling, a new claims system. Not a trend in ages." },
  { parts: [{ text: "Row out of line → " }, { text: "origin-year effect", tone: "plum" }, { text: " · one cell → ask, don't over-react" }], note: "One very big claim or a different mix of claims." },
  { parts: [{ text: "Paid-to-incurred = " }, { text: "paid ÷ incurred", tone: "teal" }], note: "A picture of settlement: near 1 for old years." },
];

/** The glossary terms shown on the sheet. */
export const ep03GlossaryTerms = [
  { term: "Link ratio", definition: "one accident year's cumulative value at one age divided by its value at the age before." },
  { term: "Age-to-age ratio", definition: "another name for a link ratio." },
  { term: "Development curve", definition: "one accident year's cumulative values plotted against age." },
  { term: "Calendar-year effect", definition: "a change in one calendar year that moves a whole diagonal of the triangle." },
  { term: "Heatmap", definition: "a grid of numbers shaded by size, so patterns show at a glance." },
  { term: "Paid-to-incurred ratio", definition: "paid divided by incurred: how much of what is known has been paid." },
];
