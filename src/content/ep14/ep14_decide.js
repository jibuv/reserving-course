/**
 * ep14_decide.js — the shape every repair ticket decision shares: the symptom is drawn (and
 * its evidence, on a second page when there is one), the learner picks the cause with
 * `decisionChoice` (each wrong option names its mistake), then the measured effect plays out.
 */

import { decisionChoice } from "../shared/decision_choice.js";
import { sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";

/**
 * Build one "diagnose, then reveal" decision scene.
 *
 * @param {{id: string, title: string, build: function(Object): {symptom: Element, evidence?: Element, reveal: Element[]},
 *   symptom: Object, evidence?: Object, ask: Object, reveal: Object}} spec Pages: each `{caption, more?}`;
 *   `ask` is `{caption, choice}` with decisionChoice's spec.
 * @returns {Object} The scene.
 */
export function ep14Decide(spec) {
  const state = {};
  const beats = [{
    caption: spec.symptom.caption, more: spec.symptom.more,
    run: (ctx) => sceneFadeIn(ctx, state.symptom, 800),
  }];
  if (spec.evidence) {
    beats.push({
      caption: spec.evidence.caption, more: spec.evidence.more,
      run: (ctx) => sceneFadeIn(ctx, state.evidence, 800),
    });
  }
  beats.push({
    caption: spec.ask.caption,
    run: (ctx) => decisionChoice(ctx, state.widget, { x: 186, y: 490, width: 600, height: 78, perRow: 2, ...spec.ask.choice }),
  });
  beats.push({
    caption: spec.reveal.caption, more: spec.reveal.more,
    run: async (ctx) => {
      state.widget.replaceChildren();
      if (state.evidence) await sceneFadeOut(ctx, state.evidence, 300);
      for (const piece of state.reveal) await sceneFadeIn(ctx, piece, 450);
    },
  });
  return {
    id: spec.id, title: spec.title, kind: "decision",
    setup(ctx) {
      Object.assign(state, spec.build(ctx));
      state.widget = ctx.el("g", {});
      state.symptom.style.opacity = "0";
      if (state.evidence) state.evidence.style.opacity = "0";
    },
    beats,
  };
}
