/**
 * sheet.js — episode 2's cheat sheet: six lines and six glossary terms.
 */

import { bibleFigures } from "../bible/figures.js";

const ep02shInc = bibleFigures.tiny.incremental_paid["2022"];
const ep02shCum = bibleFigures.tiny.data.paid["2022"];

/** The cheat-sheet lines. */
export const ep02CheatLines = [
  { parts: [{ text: "One row per transaction → " }, { text: "add up by origin period and age", tone: "teal" }], note: "Every triangle is built from the ledger, never typed in." },
  { parts: [{ text: "Row = " }, { text: "accident year", tone: "amber" }, { text: " (the accident date)" }], note: "Underwriting year: policy written. Report year: claim reported." },
  { parts: [{ text: "Age = " }, { text: "12 × (payment year − accident year + 1)", tone: "amber" }], note: "Counted from 1 January of the accident year, not from the accident." },
  { parts: [{ text: "Cumulative = " }, { text: "running sum of incrementals", tone: "teal" }], note: `AY2022: ${ep02shInc.join(", ")} → ${ep02shCum.join(", ")}.` },
  { parts: [{ text: "Incremental = " }, { text: "cumulative − the one before", tone: "plum" }], note: "Subtract within the same row; never add running totals." },
  { parts: [{ text: "Calendar year = " }, { text: "accident year + age ÷ 12 − 1", tone: "lime" }], note: "One diagonal; leave out anything after the valuation date." },
];

/** The glossary terms shown on the sheet. */
export const ep02GlossaryTerms = [
  { term: "Origin period", definition: "the year a claim belongs to: accident, underwriting or report year." },
  { term: "Accident year", definition: "all claims whose accident happened in that year." },
  { term: "Underwriting year", definition: "all claims on policies written in that year." },
  { term: "Development age", definition: "months from the start of the origin period to the end of a development period." },
  { term: "Incremental", definition: "paid (or incurred) within one development period; cumulative is the total so far." },
  { term: "Diagonal", definition: "cells sharing one calendar year; the latest diagonal is the valuation date's view." },
];
