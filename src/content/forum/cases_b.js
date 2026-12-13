/**
 * cases_b.js — The Forum, case files 3 to 5: reading critically, published answers, and
 * judgement. Every quote and figure is copied from the source named in `source`.
 */

import { forumSrc } from "./forum_sources.js";

/** Build a choice question with shuffled options. */
function forumbChoice(rng, base, options) {
  return { ...base, format: "choice", options: rng.shuffle(options) };
}

/** F01: casting check. */
export function forumQ09() {
  return {
    id: "case3-q01", concept: "Checking that a published table adds up", fromEpisode: 14, format: "numeric",
    prompt: "Dubai Insurance's \"Estimate of cumulative claims\" row (AED thousands) reads 387,057; 139,768; 309,783; 179,001; 214,645; 300,146; 688,582; 814,015, with a printed total of 3,033,086. By how much does the printed total exceed the sum of the eight figures?",
    answer: 89, tolerance: 0, unit: "AED thousands", source: forumSrc.dic,
    explain: "The eight figures add up to 3,032,997; 3,033,086 − 3,032,997 = 89. Small, but a data check should always re-add a published table before using it (episode 14).",
  };
}

/** F01: payments above the estimate. */
export function forumQ10() {
  return {
    id: "case3-q02", concept: "An accident year paid beyond its estimate", fromEpisode: 8, format: "numeric",
    prompt: "Dubai Insurance, AED thousands: accident year 2024's estimate of cumulative claims is 688,582 and its cumulative payments to date 704,269. What undiscounted liability does that leave (estimate minus payments)?",
    answer: -15687, tolerance: 0, unit: "AED thousands", source: forumSrc.dic,
    explain: "688,582 − 704,269 = −15,687, the figure the report prints. Payments already exceed the estimate: the estimate for that year is too low, or recoveries such as salvage and subrogation are still to come.",
  };
}

/** F26: negative IBNR. */
export function forumQ11(rng) {
  return forumbChoice(rng, {
    id: "case3-q03", concept: "What the UAE regulation says about negative IBNR", fromEpisode: 14,
    prompt: "The UAE financial regulations say: \"It is generally inappropriate to accept any negative values for the IBNR provision in total.\" An actuary's total IBNR comes out negative. What should they do?",
    answer: "investigate", source: forumSrc.iaFr,
    explain: "A negative total IBNR says the case reserves already exceed the expected ultimate. The regulation treats it as generally inappropriate, so the actuary investigates case-reserve adequacy and recoveries rather than booking it.",
  }, [
    { id: "investigate", text: "Investigate case reserves and recoveries before accepting it", why: "Right: the regulation calls a negative total generally inappropriate." },
    { id: "book", text: "Book it: it reduces the liability", why: "Wrong: the regulation advises against accepting it." },
    { id: "zero", text: "Set every year's IBNR to zero", why: "Wrong: the provision is estimated year by year; investigate the cause." },
  ]);
}

/** F13: floods as a calendar-year effect. */
export function forumQ12(rng) {
  return forumbChoice(rng, {
    id: "case3-q04", concept: "A catastrophe as a calendar-year effect", fromEpisode: 14,
    prompt: "Al Dhafra reports: \"During the first quarter of 2024, UAE witnessed unprecedented heavy rainfall causing widespread disruption across the country which led to a significant increase in insurance claims.\" Left in the triangle, what would this do to the chain ladder?",
    answer: "inflate", source: forumSrc.adicRain,
    explain: "A one-off event loads one accident year and one diagonal. Its high link ratios inflate the factors applied to every other year. Treat the event separately, then reserve the rest without it.",
  }, [
    { id: "inflate", text: "Inflate the factors applied to every other year", why: "Right: one diagonal's spike spreads through the averages." },
    { id: "none", text: "Nothing: it is in one year only", why: "Wrong: factors pool every year's link ratios." },
    { id: "lower", text: "Lower the factors", why: "Wrong: more claims make the link ratios higher, not lower." },
  ]);
}

/** F20: RAA overall CV. */
export function forumQ13() {
  return {
    id: "case4-q01", concept: "Coefficient of variation from published Mack output", fromEpisode: 10, format: "numeric",
    prompt: "For the RAA triangle Mack's published total IBNR is 52,135 and its standard error 26,909 ($ thousands). What is the coefficient of variation, as a percentage to 1 decimal?",
    answer: 51.6, tolerance: 0.05, unit: "%", source: forumSrc.raa,
    explain: "26,909 ÷ 52,135 = 0.5161, so 51.6%. Mack's 1994 paper prints 52%.",
  };
}

/** F20: why AY1990's CV is high. */
export function forumQ14(rng) {
  return forumbChoice(rng, {
    id: "case4-q02", concept: "Why the youngest year's uncertainty is so large", fromEpisode: 10,
    prompt: "In the RAA results, accident year 1990 has latest 2,063, IBNR 16,339 and a Mack standard error of 24,566 (CV 1.503). Why so large?",
    answer: "cdf", source: forumSrc.raa,
    explain: "AY1990 has one cell. Its ultimate is 2,063 times a CDF of about nine, so every bit of noise in that cell and every factor's uncertainty is multiplied up.",
  }, [
    { id: "cdf", text: "One small cell is multiplied by a very large CDF", why: "Right: the youngest year carries every factor's uncertainty." },
    { id: "big", text: "1990 had unusually large claims", why: "Wrong: its latest value, 2,063, is small." },
    { id: "error", text: "A data error in the triangle", why: "Wrong: the pattern is what the model predicts for a young year." },
  ]);
}

/** F19: Mack's explanation for AY2. */
export function forumQ15(rng) {
  return forumbChoice(rng, {
    id: "case4-q03", concept: "A large percentage error on a small reserve", fromEpisode: 10,
    prompt: "In Mack (1993), on the Taylor-Ashe data, accident year 2 has a standard error of 80% of its reserve, the highest of all. Mack explains: \"The reason for the comparatively high chain ladder standard error of 80 % for accident year 2 is the fact that the reserve [R_2] itself is very low in comparison to the other reserves\". What does this illustrate?",
    answer: "relative", source: forumSrc.mack93,
    explain: "A small reserve can carry a large percentage error even when its absolute error is small: absolute versus relative uncertainty, as on the Tiny Triangle (AY2022: s.e. 9.96, CV 98.1%).",
  }, [
    { id: "relative", text: "Relative error can be large on a small reserve", why: "Right: the same point the Tiny Triangle's AY2022 makes." },
    { id: "worst", text: "Accident year 2 is the most uncertain in money", why: "Wrong: its absolute error is small; only the percentage is large." },
    { id: "wrong", text: "The chain ladder fails for old years", why: "Wrong: Mack gives the reason, the small reserve." },
  ]);
}

/** F08: a large release. */
export function forumQ16() {
  return {
    id: "case4-q04", concept: "Share of a best estimate released in a year", fromEpisode: 13, format: "numeric",
    prompt: "Al Ain Ahlia, AED thousands: the opening estimate of the present value of future cash flows for incurred claims was 688,992, and changes for past service were (435,168). What percentage of the opening estimate was released? 1 decimal.",
    answer: 63.2, tolerance: 0.05, unit: "%", source: forumSrc.aaaicRoll,
    explain: "435,168 ÷ 688,992 = 0.6316, so 63.2%. A release that large in motor invites questions: was the opening reserve deliberately cautious, did reinsurance or recoveries change, or did claims settle faster than assumed?",
  };
}

/** F28: which percentile. */
export function forumQ17(rng) {
  return {
    id: "case5-q01", concept: "What \"held at the 75th percentile\" can mean", fromEpisode: 11, format: "multiSelect",
    prompt: "The PRA wrote: \"Firms are expressing their reserve margin as a percentile within reports but some are failing to say whether this relates to the coming year only or the ultimate settlement of claims.\" Which two readings of \"reserves at the 75th percentile\" does it mean?",
    answer: ["year", "ult"], source: forumSrc.pra2019,
    options: rng.shuffle([
      { id: "year", text: "Enough for the coming year's changes 75% of the time", why: "Right: a one-year view." },
      { id: "ult", text: "Enough for the ultimate settlement 75% of the time", why: "Right: an ultimate view, usually a wider distribution." },
      { id: "claims", text: "75% of claims are already paid", why: "Wrong: that is a percentage developed, not a percentile." },
    ]),
    explain: "A percentile needs its horizon: one year or ultimate. The ultimate distribution is wider, so the same percentile means a bigger margin.",
  };
}

/** F23: one outcome at the 86th percentile. */
export function forumQ18(rng) {
  return forumbChoice(rng, {
    id: "case5-q02", concept: "Judging a model from one outcome", fromEpisode: 13,
    prompt: "Meyers back-tested Mack on one commercial auto triangle: estimate 38,914, standard deviation 1,057, actual outcome 40,061, the 86.03rd percentile. Is this one outcome evidence against the model?",
    answer: "no", source: forumSrc.meyers,
    explain: "One outcome at the 86th percentile is unremarkable: one in seven outcomes lands that high. Meyers judged the model on 200 triangles and found its predicted distribution \"too light in the tails\". Judge a model on many outcomes, not one.",
  }, [
    { id: "no", text: "No: one outcome cannot test a distribution", why: "Right: Meyers needed many triangles to conclude anything." },
    { id: "yes", text: "Yes: the outcome is above the estimate", why: "Wrong: outcomes above the mean happen about half the time." },
    { id: "exact", text: "Yes: a good model predicts the outcome exactly", why: "Wrong: a reserve model predicts a distribution, not one number." },
  ]);
}

/** F23: the misprint. */
export function forumQ19() {
  return {
    id: "case5-q03", concept: "Spotting an impossible value in cumulative data", fromEpisode: 14, format: "spotError",
    prompt: "Meyers' Table 2.2 prints accident year 1995's cumulative paid as below. One value cannot be right. Which?",
    lines: [
      { id: "a", text: "Lag 4: 3080" }, { id: "b", text: "Lag 5: 3678" },
      { id: "c", text: "Lag 6: 2004" }, { id: "d", text: "Lag 7: 4117" },
    ],
    answer: "c", source: forumSrc.meyers,
    explain: "Cumulative paid cannot fall from 3,678 to 2,004 and rise to 4,117. The \"2004\" looks like a misprint (the incurred table gives 2004 as a source year). Data checks catch exactly this before a factor is computed.",
  };
}

/** F12: method change. */
export function forumQ20(rng) {
  return forumbChoice(rng, {
    id: "case5-q04", concept: "A change of method versus a change of estimate", fromEpisode: 14,
    prompt: "Al Dhafra: \"in 2024, after reviewing the approach with the appointed actuary, management chose to exclude large losses from determining the period-end insurance contract liability\"; this \"reduced the gross loss component from AED 80.58 million (as at 31 December 2023) to AED 36.44 million\". What should a reader do?",
    answer: "separate", source: forumSrc.adic,
    explain: "Separate the effect of the method change (about AED 44 million) from genuine experience before judging the year. A reserve review should change one assumption at a time and show each one's effect.",
  }, [
    { id: "separate", text: "Separate the method change's effect from the experience", why: "Right: otherwise a method change looks like better claims." },
    { id: "accept", text: "Treat the fall as better claims experience", why: "Wrong: the report says the approach changed." },
    { id: "ignore", text: "Ignore it: loss components do not matter", why: "Wrong: it moved the liability by about AED 44 million." },
  ]);
}
