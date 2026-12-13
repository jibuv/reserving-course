/**
 * episode.js — episode 9, The Price Tag: counts, severity and inflation. Scenes in play
 * order, the finale quiz (ten new questions, five from earlier episodes) and the cheat sheet.
 */

import { ep09Scene1, ep09Scene2, ep09Scene3 } from "./scenes_open.js";
import { ep09Decision1, ep09Decision2 } from "./decisions.js";
import { ep09Decision3, ep09Decision4 } from "./decisions_b.js";
import { ep09Scene4, ep09Scene5 } from "./scenes_severity.js";
import { ep09Scene6, ep09Scene7 } from "./scenes_claims.js";
import { ep09Scene8 } from "./scenes_deflate.js";
import { ep09Scene9 } from "./scenes_close.js";
import { ep09Scene10 } from "./scenes_code.js";
import { ep09Q01, ep09Q02, ep09Q03, ep09Q04, ep09Q05 } from "./questions_new.js";
import { ep09Q06, ep09Q07, ep09Q08, ep09Q09, ep09Q10 } from "./questions_new_b.js";
import { ep09Q11, ep09Q12, ep09Q13, ep09Q14, ep09Q15 } from "./questions_review.js";
import { ep09CheatLines, ep09GlossaryTerms } from "./sheet.js";

/** Episode 9. */
export const ep09Episode = {
  id: "ep09",
  number: 9,
  title: "Counts, severity and inflation",
  world: "ep09",
  background: "#1C3A24",
  scenes: [ep09Scene1, ep09Scene2, ep09Scene3, ep09Decision1, ep09Scene4, ep09Scene5, ep09Decision2, ep09Scene6, ep09Scene7, ep09Decision3, ep09Scene8, ep09Decision4, ep09Scene9, ep09Scene10],
  quiz: [ep09Q01, ep09Q02, ep09Q03, ep09Q04, ep09Q05, ep09Q06, ep09Q07, ep09Q08, ep09Q09, ep09Q10, ep09Q11, ep09Q12, ep09Q13, ep09Q14, ep09Q15],
  sheet: { lines: ep09CheatLines, terms: ep09GlossaryTerms },
};
