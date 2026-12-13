/**
 * episode.js — episode 11, The Thousand Futures: simulation, the over-dispersed Poisson model
 * and the bootstrap. Scenes in play order, the finale quiz (ten new questions, five from
 * earlier episodes) and the cheat sheet.
 */

import { ep11Scene1 } from "./scenes_open.js";
import { ep11Scene2 } from "./scenes_odp.js";
import { ep11Scene3 } from "./scenes_resid.js";
import { ep11Decision1, ep11Decision2 } from "./decisions.js";
import { ep11Scene4 } from "./scenes_pseudo.js";
import { ep11Scene5 } from "./scenes_futures.js";
import { ep11Scene6 } from "./scenes_read.js";
import { ep11Scene7 } from "./scenes_traps.js";
import { ep11Decision3 } from "./decisions_b.js";
import { ep11Scene8 } from "./scenes_code.js";
import { ep11Q01, ep11Q02, ep11Q03, ep11Q04, ep11Q05 } from "./questions_new.js";
import { ep11Q06, ep11Q07, ep11Q08, ep11Q09, ep11Q10 } from "./questions_new_b.js";
import { ep11Q11, ep11Q12, ep11Q13, ep11Q14, ep11Q15 } from "./questions_review.js";
import { ep11CheatLines, ep11GlossaryTerms } from "./sheet.js";

/** Episode 11. */
export const ep11Episode = {
  id: "ep11",
  number: 11,
  title: "Bootstrapping a thousand futures",
  world: "ep11",
  background: "#24133F",
  scenes: [ep11Scene1, ep11Scene2, ep11Scene3, ep11Decision1, ep11Scene4, ep11Scene5, ep11Decision2, ep11Scene6, ep11Scene7, ep11Decision3, ep11Scene8],
  quiz: [ep11Q01, ep11Q02, ep11Q03, ep11Q04, ep11Q05, ep11Q06, ep11Q07, ep11Q08, ep11Q09, ep11Q10, ep11Q11, ep11Q12, ep11Q13, ep11Q14, ep11Q15],
  sheet: { lines: ep11CheatLines, terms: ep11GlossaryTerms },
};
