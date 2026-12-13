/**
 * forum.js — The Forum: the case bank, in case files of rising difficulty, and
 * the capstone. A case file is an episode with no scenes, only a quiz whose
 * questions quote a real source (`question.source = { label, url }`); the
 * explanation is the model answer. The capstone is a playable episode.
 * Each carries `kicker`, `blurb` and `quizHeading`; case files may set
 * `quizLine` (the opening card's line, e.g. "Real pages, quoted. Pass mark: 80%.").
 *
 * Cases must be real: quote only text read on the page, short, with a link.
 */

import { forumQ01, forumQ02, forumQ03, forumQ04, forumQ05, forumQ06, forumQ07, forumQ08 } from "./cases_a.js";
import { capstoneEpisode } from "./capstone.js";
import { forumQ09, forumQ10, forumQ11, forumQ12, forumQ13, forumQ14, forumQ15, forumQ16, forumQ17, forumQ18, forumQ19, forumQ20 } from "./cases_b.js";

/** One case file: an episode with no scenes, only sourced questions. */
function forumFile(n, title, blurb, quiz) {
  return {
    id: `case${n}`, number: 18 + n, title, kicker: `Case file ${n}`, blurb, quiz, scenes: [], world: "ep12", background: "#3A2A14",
    quizHeading: "The case file", quizLine: "Real pages, quoted. Pass mark: 80%.", sheet: { lines: [], terms: [] },
  };
}

/** The case files, easiest first. */
export const forumCaseFiles = [
  forumFile(1, "Reading the paperwork", "A motor guide, a short claims table, a transition relief and five confidence levels.", [forumQ01, forumQ02, forumQ03, forumQ04]),
  forumFile(2, "Run-off in the accounts", "Releases, sign conventions and the regulator's own check, from UAE insurers' reports.", [forumQ05, forumQ06, forumQ07, forumQ08]),
  forumFile(3, "Reading critically", "A table that does not add up, a year paid past its estimate, negative IBNR and the 2024 floods.", [forumQ09, forumQ10, forumQ11, forumQ12]),
  forumFile(4, "Published answers", "Mack's classic results on RAA and Taylor-Ashe, and a release of 63%.", [forumQ13, forumQ14, forumQ15, forumQ16]),
  forumFile(5, "Judgement calls", "Percentiles of what, one outcome against a model, a misprint and a change of method.", [forumQ17, forumQ18, forumQ19, forumQ20]),
];

/** The capstone episode, or null until it is built. */
export const forumCapstone = capstoneEpisode;
