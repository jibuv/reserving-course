/**
 * cases_a.js — The Forum, case files 1 and 2: reading real UAE disclosures and their run-off.
 * Every quote and figure is copied from the source named in `source` (read 2026-12-13).
 */

import { forumSrc } from "./forum_sources.js";

/** Build a choice question with shuffled options. */
function forumChoice(rng, base, options) {
  return { ...base, format: "choice", options: rng.shuffle(options) };
}

/** F31: what a motor third-party claim contains. */
export function forumQ01(rng) {
  return forumChoice(rng, {
    id: "case1-q01", concept: "What a motor third-party liability claim contains", fromEpisode: 1,
    prompt: "The CBUAE's motor guide says: \"Compensation for property damages for one accident is limited to AED (2) million.\" Bodily injury has no such cap. Which part of a third-party reserve is long-tailed?",
    answer: "bi", source: forumSrc.cbuaeMotor,
    explain: "Property damage is capped and settles quickly once the repair is done. Bodily injury runs through doctors and courts for years and has no fixed cap, so it is the long-tailed part of the reserve (episode 1).",
  }, [
    { id: "bi", text: "Bodily injury", why: "Right: injury claims run for years through doctors and courts." },
    { id: "pd", text: "Property damage", why: "Wrong: property damage is capped and settles quickly." },
    { id: "both", text: "Both equally", why: "Wrong: the cap and the repair process make property damage short-tailed." },
  ]);
}

/** F06: Orient's one-year development. */
export function forumQ02() {
  return {
    id: "case1-q02", concept: "One-year development from a claims development table", fromEpisode: 13, format: "numeric",
    prompt: "Orient Insurance, gross, AED thousands: accident year 2022 stood at 3,175,785 at the end of 2022 and 3,053,482 one year later. What was its one-year development (later minus earlier)?",
    answer: -122303, tolerance: 0, unit: "AED thousands", source: forumSrc.orient,
    explain: "3,053,482 − 3,175,785 = −122,303. The estimate fell: favourable development of about AED 122 million on that accident year in its first year of run-off.",
  };
}

/** F07: why the table is short. */
export function forumQ03(rng) {
  return forumChoice(rng, {
    id: "case1-q03", concept: "Why a claims development table can be short", fromEpisode: 12,
    prompt: "Oman Insurance's 2023 table starts at 2021. The report says: \"The Group has not disclosed previously unpublished information about claims development that occurred earlier than five years before the end of the annual reporting period in which it first applies IFRS 17.\" Why is it short?",
    answer: "relief", source: forumSrc.sukoon,
    explain: "IFRS 17 asks for up to ten years of claims development, but a transition relief lets an insurer leave out years before the five years ending with its first IFRS 17 period. The table will grow by one accident year each year.",
  }, [
    { id: "relief", text: "A transition relief when IFRS 17 was first applied", why: "Right: the quote is the relief, used in the first years of IFRS 17." },
    { id: "short", text: "Motor claims settle within three years", why: "Wrong: the quote gives the reason, and injury claims run longer." },
    { id: "error", text: "The older years were lost", why: "Wrong: the report says it chose not to disclose them." },
  ]);
}

/** F14–F18: confidence levels. */
export function forumQ04(rng) {
  return forumChoice(rng, {
    id: "case1-q04", concept: "Risk adjustment confidence levels", fromEpisode: 12,
    prompt: "Dubai Insurance discloses a risk adjustment \"at the 80th percentile\"; Al Ain Ahlia the 75th; Al Dhafra the 70th. With the same best estimate and the same uncertainty, which holds the largest risk adjustment?",
    answer: "dic", source: forumSrc.dicRa,
    explain: "A higher percentile sits further above the best estimate, so the 80th percentile needs the largest margin. Real companies differ in uncertainty too, so the disclosed amounts are not directly comparable without it.",
  }, [
    { id: "dic", text: "The 80th percentile", why: "Right: the higher the percentile, the bigger the margin above the best estimate." },
    { id: "adic", text: "The 70th percentile", why: "Wrong: a lower percentile needs a smaller margin." },
    { id: "same", text: "All the same: percentiles do not change the margin", why: "Wrong: the margin is exactly what the percentile sets." },
  ]);
}

/** F10: the sign of changes in LIC. */
export function forumQ05(rng) {
  return forumChoice(rng, {
    id: "case2-q01", concept: "Reading the sign of a change in incurred claims", fromEpisode: 13,
    prompt: "Orient's note shows \"Incurred claims and other directly attributable expense (6,951,544)\" as a negative expense and \"Changes in the liability for incurred claims 378,452\" as positive, for 2024. Is the LIC change favourable or adverse?",
    answer: "fav", source: forumSrc.orientNote24,
    explain: "In this table expenses are negative, so a positive line reduces the expense: past years' claims were re-estimated down. That is favourable development. Always read a report's sign convention before judging a number.",
  }, [
    { id: "fav", text: "Favourable: it reduces the expense", why: "Right: expenses are negative here, so a positive entry is a release." },
    { id: "adv", text: "Adverse: it is a positive number", why: "Wrong: the sign only means something against the table's own convention." },
    { id: "none", text: "It cannot be read from this table", why: "Wrong: the expense line shows the convention." },
  ]);
}

/** F09: Dubai Insurance releases. */
export function forumQ06() {
  return {
    id: "case2-q02", concept: "Prior-year releases across two years", fromEpisode: 13, format: "numeric",
    prompt: "Dubai Insurance, General and Motor, AED thousands: changes to liabilities for incurred claims were (179,937) in 2025 and (134,466) in 2024 (negative = release). By how much did the release grow?",
    answer: 45471, tolerance: 0, unit: "AED thousands", source: forumSrc.dicNote3,
    explain: "179,937 − 134,466 = 45,471. Two years of releases suggest earlier estimates were cautious; the claims development table shows which accident years released (for example AY2024 fell from 759,525 to 688,582).",
  };
}

/** F02: Al Ain Ahlia run-off. */
export function forumQ07() {
  return {
    id: "case2-q03", concept: "Run-off of one accident year", fromEpisode: 13, format: "numeric",
    prompt: "Al Ain Ahlia, gross, AED thousands: accident year 2023 was estimated at 541,437 at the end of 2023 and 408,512 one year later. What was its one-year development?",
    answer: -132925, tolerance: 0, unit: "AED thousands", source: forumSrc.aaaic,
    explain: "408,512 − 541,437 = −132,925: a release of about a quarter of the first estimate. The same report blames the April 2024 rains for higher 2024 claims, so the 2024 accident year is the one to watch.",
  };
}

/** F25: the regulator's own A vs E test. */
export function forumQ08(rng) {
  return forumChoice(rng, {
    id: "case2-q04", concept: "The UAE regulation's credibility test", fromEpisode: 13,
    prompt: "The UAE financial regulations say: \"An essential check on the credibility of the estimation exercise is to see how the claims developed during the preceding twelve months as compared to the projection and estimation made last year.\" Which course method is this?",
    answer: "ave", source: forumSrc.iaFr,
    explain: "It is actual versus expected: last year's projection of the next twelve months against what happened (episode 13).",
  }, [
    { id: "ave", text: "Actual versus expected", why: "Right: last year's projection against this year's experience." },
    { id: "bf", text: "Bornhuetter-Ferguson", why: "Wrong: BF is a projection method, not a check." },
    { id: "boot", text: "The bootstrap", why: "Wrong: the bootstrap measures uncertainty, not last year's accuracy." },
  ]);
}
