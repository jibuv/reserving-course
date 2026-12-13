/**
 * episode.js — episode 12, The Balance Sheet: from reserve to balance sheet. Scenes in play
 * order, the finale quiz (ten new questions, five from earlier episodes) and the cheat sheet.
 */

import { ep12Scene1 } from "./scenes_flows.js";
import { ep12Decision1, ep12Decision2 } from "./decisions.js";
import { ep12Decision3 } from "./decisions_b.js";
import { ep12Scene2, ep12Scene3 } from "./scenes_discount.js";
import { ep12Scene4 } from "./scenes_rate.js";
import { ep12Scene5 } from "./scenes_curve.js";
import { ep12Scene6 } from "./scenes_expenses.js";
import { ep12Scene7 } from "./scenes_code.js";
import { ep12Scene8 } from "./scenes_margin.js";
import { ep12Scene9 } from "./scenes_frame.js";
import { ep12Q01, ep12Q02, ep12Q03, ep12Q04, ep12Q05 } from "./questions_new.js";
import { ep12Q06, ep12Q07, ep12Q08, ep12Q09, ep12Q10 } from "./questions_new_b.js";
import { ep12Q11, ep12Q12, ep12Q13, ep12Q14, ep12Q15 } from "./questions_review.js";
import { ep12CheatLines, ep12GlossaryTerms } from "./sheet.js";

/** Episode 12. */
export const ep12Episode = {
  id: "ep12",
  number: 12,
  title: "From reserve to balance sheet",
  world: "ep12",
  background: "#3A2A14",
  scenes: [ep12Scene1, ep12Decision1, ep12Scene2, ep12Scene3, ep12Decision2, ep12Scene4, ep12Scene5, ep12Scene6, ep12Scene7, ep12Scene8, ep12Scene9, ep12Decision3],
  quiz: [ep12Q01, ep12Q02, ep12Q03, ep12Q04, ep12Q05, ep12Q06, ep12Q07, ep12Q08, ep12Q09, ep12Q10, ep12Q11, ep12Q12, ep12Q13, ep12Q14, ep12Q15],
  sheet: { lines: ep12CheatLines, terms: ep12GlossaryTerms },
};
