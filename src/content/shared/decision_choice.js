/**
 * decision_choice.js — the course's standard decision point: a row (or grid) of labelled
 * options drawn on the picture; a wrong pick shows that option's own hint on the caption line,
 * waits, and asks again; the right pick returns. Every option names its mistake, so a learner
 * who is wrong learns why before trying again.
 */

/**
 * Lay out options in rows and ask until the right one is chosen.
 *
 * @param {Object} ctx Scene context.
 * @param {Element} root An empty group for the widget (cleared before each ask).
 * @param {{prompt: string, answer: string, options: {id: string, label: string, hint?: string}[],
 *   x?: number, y?: number, width?: number, height?: number, gap?: number, perRow?: number}} spec The decision.
 * @returns {Promise<number>} How many tries it took.
 */
export async function decisionChoice(ctx, root, spec) {
  const width = spec.width || 330;
  const height = spec.height || 84;
  const gap = spec.gap || 28;
  const perRow = spec.perRow || spec.options.length;
  const rowWidth = perRow * width + (perRow - 1) * gap;
  const left = spec.x === undefined ? (1600 - rowWidth) / 2 : spec.x;
  const top = spec.y || 560;
  const options = spec.options.map((option, i) => ({
    id: option.id, label: option.label, width, height,
    x: left + (i % perRow) * (width + gap), y: top + Math.floor(i / perRow) * (height + 20),
  }));
  for (let tries = 1; ; tries += 1) {
    root.replaceChildren();
    const chosen = await ctx.ask({ type: "choice", root, prompt: spec.prompt, options, answer: spec.answer });
    if (chosen === spec.answer) return tries;
    const hint = (spec.options.find((o) => o.id === chosen) || {}).hint || "Not quite. Look again.";
    ctx.hint(hint, 4500);
    await ctx.wait(4500);
  }
}
