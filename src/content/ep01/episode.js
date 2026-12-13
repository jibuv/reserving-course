/**
 * episode.js — episode 1, The Accident: why reserves exist. Scenes in play order, the
 * finale quiz (fifteen new questions; the first episode has none to review) and the cheat sheet.
 */

import { ep01Scene1 } from "./scenes_open.js";
import { ep01Scene2 } from "./scenes_crash.js";
import { ep01Scene3 } from "./scenes_road.js";
import { ep01Scene4 } from "./scenes_life.js";
import { ep01Decision1, ep01Decision2, ep01Decision3 } from "./decisions.js";
import { ep01Decision4, ep01Decision5 } from "./decisions_b.js";
import { ep01Scene5, ep01Scene6 } from "./scenes_close.js";
import { ep01Q01, ep01Q02, ep01Q03, ep01Q04, ep01Q05, ep01Q06, ep01Q07, ep01Q08 } from "./questions_new.js";
import { ep01Q09, ep01Q10, ep01Q11, ep01Q12, ep01Q13, ep01Q14, ep01Q15 } from "./questions_new_b.js";
import { ep01CheatLines, ep01GlossaryTerms } from "./sheet.js";

/** Episode 1. */
export const ep01Episode = {
  id: "ep01",
  number: 1,
  title: "Why reserves exist",
  world: "ep01",
  background: "#1E2433",
  scenes: [
    ep01Scene1, ep01Scene2, ep01Scene3, ep01Decision1, ep01Scene4, ep01Decision2, ep01Decision3,
    ep01Decision4, ep01Scene5, ep01Decision5, ep01Scene6,
  ],
  quiz: [ep01Q01, ep01Q02, ep01Q03, ep01Q04, ep01Q05, ep01Q06, ep01Q07, ep01Q08, ep01Q09, ep01Q10, ep01Q11, ep01Q12, ep01Q13, ep01Q14, ep01Q15],
  sheet: { lines: ep01CheatLines, terms: ep01GlossaryTerms },
};
