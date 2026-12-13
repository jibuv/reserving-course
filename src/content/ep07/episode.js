/**
 * episode.js — episode 7, The Cape: the Cape Cod (Stanard-Bühlmann) method. Scenes in play
 * order, the finale quiz (ten new questions, five from earlier episodes) and the cheat sheet.
 */

import { ep07Scene1, ep07Scene2 } from "./scenes_open.js";
import { ep07Scene3, ep07Scene4 } from "./scenes_pool.js";
import { ep07Scene5 } from "./scenes_bf.js";
import { ep07Scene6, ep07Scene7, ep07Scene8 } from "./scenes_level.js";
import { ep07Scene9 } from "./scenes_decay.js";
import { ep07Scene10 } from "./scenes_code.js";
import { ep07Decision1, ep07Decision2 } from "./decisions.js";
import { ep07Decision3, ep07Decision4 } from "./decisions_b.js";
import { ep07Q01, ep07Q02, ep07Q03, ep07Q04, ep07Q05 } from "./questions_new.js";
import { ep07Q06, ep07Q07, ep07Q08, ep07Q09, ep07Q10 } from "./questions_new_b.js";
import { ep07Q11, ep07Q12, ep07Q13, ep07Q14, ep07Q15 } from "./questions_review.js";
import { ep07CheatLines, ep07GlossaryTerms } from "./sheet.js";

/** Episode 7. */
export const ep07Episode = {
  id: "ep07",
  number: 7,
  title: "Cape Cod",
  world: "ep07",
  background: "#0D3B57",
  scenes: [
    ep07Scene1, ep07Scene2, ep07Decision1, ep07Scene3, ep07Decision2, ep07Scene4, ep07Scene5, ep07Decision3,
    ep07Scene6, ep07Decision4, ep07Scene7, ep07Scene8, ep07Scene9, ep07Scene10,
  ],
  quiz: [ep07Q01, ep07Q02, ep07Q03, ep07Q04, ep07Q05, ep07Q06, ep07Q07, ep07Q08, ep07Q09, ep07Q10, ep07Q11, ep07Q12, ep07Q13, ep07Q14, ep07Q15],
  sheet: { lines: ep07CheatLines, terms: ep07GlossaryTerms },
};
