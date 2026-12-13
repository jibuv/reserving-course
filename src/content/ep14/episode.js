/**
 * episode.js — episode 14, The Repair Shop: traps and failures. Scenes in play order, the
 * finale quiz (ten new questions, five from earlier episodes) and the cheat sheet.
 */

import { ep14Scene1, ep14Scene2 } from "./scenes_open.js";
import { ep14Decision1, ep14Decision2, ep14Decision3 } from "./decisions.js";
import { ep14Decision4, ep14Decision5, ep14Decision6 } from "./decisions_b.js";
import { ep14Scene3 } from "./scenes_plan.js";
import { ep14Scene4 } from "./scenes_sens.js";
import { ep14Scene5 } from "./scenes_code.js";
import { ep14Scene6 } from "./scenes_memo.js";
import { ep14Q01, ep14Q02, ep14Q03, ep14Q04, ep14Q05 } from "./questions_new.js";
import { ep14Q06, ep14Q07, ep14Q08, ep14Q09, ep14Q10 } from "./questions_new_b.js";
import { ep14Q11, ep14Q12, ep14Q13, ep14Q14, ep14Q15 } from "./questions_review.js";
import { ep14CheatLines, ep14GlossaryTerms } from "./sheet.js";

/** Episode 14. */
export const ep14Episode = {
  id: "ep14",
  number: 14,
  title: "Traps and failures",
  world: "ep14",
  background: "#262626",
  scenes: [
    ep14Scene1, ep14Decision1, ep14Scene2, ep14Decision2, ep14Decision3, ep14Decision4,
    ep14Decision5, ep14Scene3, ep14Decision6, ep14Scene4, ep14Scene5, ep14Scene6,
  ],
  quiz: [ep14Q01, ep14Q02, ep14Q03, ep14Q04, ep14Q05, ep14Q06, ep14Q07, ep14Q08, ep14Q09, ep14Q10, ep14Q11, ep14Q12, ep14Q13, ep14Q14, ep14Q15],
  sheet: { lines: ep14CheatLines, terms: ep14GlossaryTerms },
};
