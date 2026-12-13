/**
 * episode.js — episode 10, The Fog: how sure are we? The Mack model. Scenes in play order,
 * the finale quiz (ten new questions, five from earlier episodes) and the cheat sheet.
 */

import { ep10Scene1, ep10Scene2 } from "./scenes_open.js";
import { ep10Scene3 } from "./scenes_spread.js";
import { ep10Scene4, ep10Scene5 } from "./scenes_model.js";
import { ep10Scene6 } from "./scenes_check.js";
import { ep10Scene7, ep10Scene8 } from "./scenes_error.js";
import { ep10Scene9, ep10Scene10 } from "./scenes_fog.js";
import { ep10Scene11 } from "./scenes_python.js";
import { ep10Decision1, ep10Decision2, ep10Decision3 } from "./decisions.js";
import { ep10Q01, ep10Q02, ep10Q03, ep10Q04, ep10Q05 } from "./questions_new.js";
import { ep10Q06, ep10Q07, ep10Q08, ep10Q09, ep10Q10 } from "./questions_new_b.js";
import { ep10Q11, ep10Q12, ep10Q13, ep10Q14, ep10Q15 } from "./questions_review.js";
import { ep10CheatLines, ep10GlossaryTerms } from "./sheet.js";

/** Episode 10. */
export const ep10Episode = {
  id: "ep10",
  number: 10,
  title: "How sure are we? The Mack model",
  world: "ep10",
  background: "#2A3540",
  scenes: [
    ep10Scene1, ep10Scene2, ep10Scene3, ep10Scene4, ep10Scene5, ep10Decision1, ep10Scene6, ep10Scene7, ep10Scene8,
    ep10Decision2, ep10Scene9, ep10Decision3, ep10Scene10, ep10Scene11,
  ],
  quiz: [ep10Q01, ep10Q02, ep10Q03, ep10Q04, ep10Q05, ep10Q06, ep10Q07, ep10Q08, ep10Q09, ep10Q10, ep10Q11, ep10Q12, ep10Q13, ep10Q14, ep10Q15],
  sheet: { lines: ep10CheatLines, terms: ep10GlossaryTerms },
};
