/**
 * episode.js — episode 4, The Ladder: the chain ladder. Scenes in play order, the finale
 * quiz (ten new questions, five from earlier episodes) and the cheat sheet.
 */

import { ep04Scene1, ep04Scene2 } from "./scenes_open.js";
import { ep04Decision1, ep04Decision2, ep04Decision3 } from "./decisions.js";
import { ep04Scene3, ep04Scene4 } from "./scenes_ladder.js";
import { ep04Scene5, ep04Scene6 } from "./scenes_cdf.js";
import { ep04Scene7, ep04Scene8 } from "./scenes_close.js";
import { ep04Q01, ep04Q02, ep04Q03, ep04Q04, ep04Q05 } from "./questions_new.js";
import { ep04Q06, ep04Q07, ep04Q08, ep04Q09, ep04Q10 } from "./questions_new_b.js";
import { ep04Q11, ep04Q12, ep04Q13, ep04Q14, ep04Q15 } from "./questions_review.js";
import { ep04CheatLines, ep04GlossaryTerms } from "./sheet.js";

/** Episode 4. */
export const ep04Episode = {
  id: "ep04",
  number: 4,
  title: "The chain ladder",
  world: "ep04",
  background: "#0E4A52",
  scenes: [ep04Scene1, ep04Scene2, ep04Decision1, ep04Scene3, ep04Scene4, ep04Scene5, ep04Decision2, ep04Scene6, ep04Scene7, ep04Decision3, ep04Scene8],
  quiz: [ep04Q01, ep04Q02, ep04Q03, ep04Q04, ep04Q05, ep04Q06, ep04Q07, ep04Q08, ep04Q09, ep04Q10, ep04Q11, ep04Q12, ep04Q13, ep04Q14, ep04Q15],
  sheet: { lines: ep04CheatLines, terms: ep04GlossaryTerms },
};
