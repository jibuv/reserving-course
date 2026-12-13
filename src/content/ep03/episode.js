/**
 * episode.js — episode 3, The Grid: reading a triangle. Scenes in play order, the finale
 * quiz (ten new questions, five from earlier episodes) and the cheat sheet.
 */

import { ep03Scene1, ep03Scene2 } from "./scenes_grid.js";
import { ep03Decision1 } from "./decisions.js";
import { ep03Scene3, ep03Scene4 } from "./scenes_columns.js";
import { ep03Decision2, ep03Scene5, ep03Decision3, ep03Decision4 } from "./scenes_signals.js";
import { ep03Scene6, ep03Scene7 } from "./scenes_close.js";
import { ep03Scene8 } from "./scenes_code.js";
import { ep03Q01, ep03Q02, ep03Q03, ep03Q04, ep03Q05 } from "./questions_new.js";
import { ep03Q06, ep03Q07, ep03Q08, ep03Q09, ep03Q10 } from "./questions_new_b.js";
import { ep03Q11, ep03Q12, ep03Q13, ep03Q14, ep03Q15 } from "./questions_review.js";
import { ep03CheatLines, ep03GlossaryTerms } from "./sheet.js";

/** Episode 3. */
export const ep03Episode = {
  id: "ep03",
  number: 3,
  title: "Reading a triangle",
  world: "ep03",
  background: "#1F1D4F",
  scenes: [ep03Scene1, ep03Scene2, ep03Decision1, ep03Scene3, ep03Scene4, ep03Decision2, ep03Scene5, ep03Decision3, ep03Decision4, ep03Scene6, ep03Scene7, ep03Scene8],
  quiz: [ep03Q01, ep03Q02, ep03Q03, ep03Q04, ep03Q05, ep03Q06, ep03Q07, ep03Q08, ep03Q09, ep03Q10, ep03Q11, ep03Q12, ep03Q13, ep03Q14, ep03Q15],
  sheet: { lines: ep03CheatLines, terms: ep03GlossaryTerms },
};
