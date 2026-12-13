/**
 * episode.js — episode 2, The Claims Desk: from claims data to triangles. Scenes in play
 * order, the finale quiz (ten new questions, five from episode 1) and the cheat sheet.
 */

import { ep02Scene1, ep02Scene2 } from "./scenes_open.js";
import { ep02Scene3, ep02Scene4 } from "./scenes_age.js";
import { ep02Scene5, ep02Scene6 } from "./scenes_sums.js";
import { ep02Scene7, ep02Scene8 } from "./scenes_close.js";
import { ep02Decision1, ep02Decision2 } from "./decisions.js";
import { ep02Decision3, ep02Decision4 } from "./decisions_b.js";
import { ep02Q01, ep02Q02, ep02Q03, ep02Q04, ep02Q05 } from "./questions_new.js";
import { ep02Q06, ep02Q07, ep02Q08, ep02Q09, ep02Q10 } from "./questions_new_b.js";
import { ep02Q11, ep02Q12, ep02Q13, ep02Q14, ep02Q15 } from "./questions_review.js";
import { ep02CheatLines, ep02GlossaryTerms } from "./sheet.js";

/** Episode 2. */
export const ep02Episode = {
  id: "ep02",
  number: 2,
  title: "From claims data to triangles",
  world: "ep02",
  background: "#0F3D33",
  scenes: [
    ep02Scene1, ep02Scene2, ep02Scene3, ep02Decision1, ep02Scene4, ep02Decision2,
    ep02Scene5, ep02Decision3, ep02Scene6, ep02Scene7, ep02Decision4, ep02Scene8,
  ],
  quiz: [ep02Q01, ep02Q02, ep02Q03, ep02Q04, ep02Q05, ep02Q06, ep02Q07, ep02Q08, ep02Q09, ep02Q10, ep02Q11, ep02Q12, ep02Q13, ep02Q14, ep02Q15],
  sheet: { lines: ep02CheatLines, terms: ep02GlossaryTerms },
};
