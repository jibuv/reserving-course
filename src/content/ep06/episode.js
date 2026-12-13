/**
 * episode.js — episode 6, The Compass: the expected loss ratio method, Bornhuetter-Ferguson
 * and Benktander. Scenes in play order, the finale quiz (ten new questions, five from earlier
 * episodes) and the cheat sheet.
 */

import { ep06Scene1, ep06Scene2 } from "./scenes_open.js";
import { ep06Decision1, ep06Decision2 } from "./decisions.js";
import { ep06Scene3 } from "./scenes_bf.js";
import { ep06Scene4 } from "./scenes_blend.js";
import { ep06Decision3, ep06Decision4 } from "./decisions_b.js";
import { ep06Scene5 } from "./scenes_compass.js";
import { ep06Scene6, ep06Scene7 } from "./scenes_close.js";
import { ep06Scene8 } from "./scenes_code.js";
import { ep06Q01, ep06Q02, ep06Q03, ep06Q04, ep06Q05 } from "./questions_new.js";
import { ep06Q06, ep06Q07, ep06Q08, ep06Q09, ep06Q10 } from "./questions_new_b.js";
import { ep06Q11, ep06Q12, ep06Q13, ep06Q14, ep06Q15 } from "./questions_review.js";
import { ep06CheatLines, ep06GlossaryTerms } from "./sheet.js";

/** Episode 6. */
export const ep06Episode = {
  id: "ep06",
  number: 6,
  title: "Expected loss ratio and Bornhuetter-Ferguson",
  world: "ep06",
  background: "#13294B",
  scenes: [
    ep06Scene1, ep06Scene2, ep06Decision1, ep06Scene3, ep06Decision2, ep06Scene4, ep06Decision3,
    ep06Scene5, ep06Decision4, ep06Scene6, ep06Scene7, ep06Scene8,
  ],
  quiz: [ep06Q01, ep06Q02, ep06Q03, ep06Q04, ep06Q05, ep06Q06, ep06Q07, ep06Q08, ep06Q09, ep06Q10, ep06Q11, ep06Q12, ep06Q13, ep06Q14, ep06Q15],
  sheet: { lines: ep06CheatLines, terms: ep06GlossaryTerms },
};
