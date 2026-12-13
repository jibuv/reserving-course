/**
 * episode.js — episode 5, The Horizon: choosing factors and the tail. Scenes in play order,
 * the finale quiz (ten new questions, five from earlier episodes) and the cheat sheet.
 */

import { ep05Scene1, ep05Scene2 } from "./scenes_select.js";
import { ep05Scene3, ep05Scene4 } from "./scenes_record.js";
import { ep05Scene5 } from "./scenes_log.js";
import { ep05Scene6 } from "./scenes_snap.js";
import { ep05Scene7 } from "./scenes_tail.js";
import { ep05Scene8, ep05Scene9 } from "./scenes_effect.js";
import { ep05Scene10 } from "./scenes_code.js";
import { ep05Decision1, ep05Decision2, ep05Decision3 } from "./decisions.js";
import { ep05Q01, ep05Q02, ep05Q03, ep05Q04, ep05Q05 } from "./questions_new.js";
import { ep05Q06, ep05Q07, ep05Q08, ep05Q09, ep05Q10 } from "./questions_new_b.js";
import { ep05Q11, ep05Q12, ep05Q13, ep05Q14, ep05Q15 } from "./questions_review.js";
import { ep05CheatLines, ep05GlossaryTerms } from "./sheet.js";

/** Episode 5. */
export const ep05Episode = {
  id: "ep05",
  number: 5,
  title: "Choosing factors and the tail",
  world: "ep05",
  background: "#2E1F47",
  scenes: [ep05Scene1, ep05Scene2, ep05Decision1, ep05Scene3, ep05Decision2, ep05Scene4, ep05Scene5, ep05Scene6, ep05Scene7, ep05Scene8, ep05Decision3, ep05Scene9, ep05Scene10],
  quiz: [ep05Q01, ep05Q02, ep05Q03, ep05Q04, ep05Q05, ep05Q06, ep05Q07, ep05Q08, ep05Q09, ep05Q10, ep05Q11, ep05Q12, ep05Q13, ep05Q14, ep05Q15],
  sheet: { lines: ep05CheatLines, terms: ep05GlossaryTerms },
};
