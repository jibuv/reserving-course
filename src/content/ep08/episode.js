/**
 * episode.js — episode 8, The Two Ledgers: paid versus incurred. Scenes in play order, the
 * finale quiz (ten new questions, five from earlier episodes) and the cheat sheet.
 */

import { ep08Scene1, ep08Scene2 } from "./scenes_ledgers.js";
import { ep08Scene3, ep08Scene4 } from "./scenes_projections.js";
import { ep08Scene5 } from "./scenes_policy.js";
import { ep08Scene6, ep08Scene7 } from "./scenes_restate.js";
import { ep08Scene8 } from "./scenes_code.js";
import { ep08Decision1, ep08Decision2, ep08Decision3 } from "./decisions.js";
import { ep08Q01, ep08Q02, ep08Q03, ep08Q04, ep08Q05 } from "./questions_new.js";
import { ep08Q06, ep08Q07, ep08Q08, ep08Q09, ep08Q10 } from "./questions_new_b.js";
import { ep08Q11, ep08Q12, ep08Q13, ep08Q14, ep08Q15 } from "./questions_review.js";
import { ep08CheatLines, ep08GlossaryTerms } from "./sheet.js";

/** Episode 8. */
export const ep08Episode = {
  id: "ep08",
  number: 8,
  title: "Paid versus incurred",
  world: "ep08",
  background: "#3D1A24",
  scenes: [ep08Scene1, ep08Scene2, ep08Decision1, ep08Scene3, ep08Scene4, ep08Decision2, ep08Decision3, ep08Scene5, ep08Scene6, ep08Scene7, ep08Scene8],
  quiz: [ep08Q01, ep08Q02, ep08Q03, ep08Q04, ep08Q05, ep08Q06, ep08Q07, ep08Q08, ep08Q09, ep08Q10, ep08Q11, ep08Q12, ep08Q13, ep08Q14, ep08Q15],
  sheet: { lines: ep08CheatLines, terms: ep08GlossaryTerms },
};
