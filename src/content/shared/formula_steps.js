/**
 * formula_steps.js — build a drawn formula term by term (the course's "maths is animated"
 * rule): hide the parts, then reveal them in order with a short pause between.
 */

import { formulaHide, formulaReveal } from "../../interfaces/formula/formula_draw.js";

/**
 * Reveal formula parts one after another.
 *
 * @param {Object} ctx Scene context.
 * @param {{parts: Map<string, Element>}} drawing From formulaDraw.
 * @param {string[]} ids Part ids, in order.
 * @param {number} [gap] Pause between parts, ms.
 * @returns {Promise<void>}
 */
export async function formulaSteps(ctx, drawing, ids, gap = 250) {
  formulaHide(drawing, ids);
  for (const id of ids) {
    await formulaReveal(ctx, drawing, id, 400);
    await ctx.wait(gap);
  }
}
