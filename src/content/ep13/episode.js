/**
 * episode.js — episode 13, The Check-up: monitoring, actual versus expected. Scenes in play
 * order, the finale quiz (ten new questions, five from earlier episodes) and the cheat sheet.
 */

import { ep13Scene1, ep13Scene2 } from "./scenes_open.js";
import { ep13Decision1, ep13Decision2 } from "./decisions.js";
import { ep13Decision3 } from "./decisions_b.js";
import { ep13Scene3, ep13Scene4 } from "./scenes_noise.js";
import { ep13Scene5, ep13Scene6 } from "./scenes_dash.js";
import { ep13Scene7, ep13Scene8 } from "./scenes_runoff.js";
import { ep13Scene9, ep13Scene10 } from "./scenes_back.js";
import { ep13Scene11 } from "./scenes_python.js";
import { ep13Q01, ep13Q02, ep13Q03, ep13Q04, ep13Q05 } from "./questions_new.js";
import { ep13Q06, ep13Q07, ep13Q08, ep13Q09, ep13Q10 } from "./questions_new_b.js";
import { ep13Q11, ep13Q12, ep13Q13, ep13Q14, ep13Q15 } from "./questions_review.js";
import { ep13CheatLines, ep13GlossaryTerms } from "./sheet.js";

/** Episode 13. */
export const ep13Episode = {
  id: "ep13",
  number: 13,
  title: "Monitoring: actual versus expected",
  world: "ep13",
  background: "#0E3A46",
  scenes: [
    ep13Scene1, ep13Scene2, ep13Decision1, ep13Scene3, ep13Scene4, ep13Scene5, ep13Decision2, ep13Scene6,
    ep13Scene7, ep13Decision3, ep13Scene8, ep13Scene9, ep13Scene10, ep13Scene11,
  ],
  quiz: [ep13Q01, ep13Q02, ep13Q03, ep13Q04, ep13Q05, ep13Q06, ep13Q07, ep13Q08, ep13Q09, ep13Q10, ep13Q11, ep13Q12, ep13Q13, ep13Q14, ep13Q15],
  sheet: { lines: ep13CheatLines, terms: ep13GlossaryTerms },
};
