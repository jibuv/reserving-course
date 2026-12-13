/**
 * capstone.js — the capstone: a playable episode with the eight-step reserve review of a real
 * motor book and its held-back outcome.
 */

import { capScene1, capScene2, capScene3, capScene4, capScene6, capScene8, capScene9 } from "./capstone_scenes.js";
import { capDecision1, capDecision2 } from "./capstone_decisions.js";
import { capQuiz } from "./capstone_quiz.js";

export const capstoneEpisode = {
  id: "capstone", number: 24, title: "A real reserve review", kicker: "Capstone", quizHeading: "The check",
  blurb: "Value a real motor book at 1997 with every method, write the memo, then see what the claims actually cost.",
  world: "ep13", background: "#0E3A46",
  scenes: [capScene1, capScene2, capScene3, capScene4, capDecision1, capDecision2, capScene6, capScene8, capScene9],
  quiz: capQuiz,
  sheet: { lines: [], terms: [] },
};
