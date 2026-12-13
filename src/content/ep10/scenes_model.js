/**
 * scenes_model.js — episode 10, scenes 4 and 5: Mack's three assumptions, then σ² for the
 * step from 12 to 24 months, worked year by year.
 */

import { ep10X, ep10Paid, ep10Projected, ep10Cl, ep10F, ep10A, ep10Equation } from "./ep10_world.js";
import { sceneFadeIn, sceneText } from "../shared/scene_draw.js";

const ep10Cards = [
  {
    title: "1 · Expected next value", rule: "expected Cₖ₊₁ = fₖ × Cₖ",
    lines: [`AY2024 at 12 months: ${ep10Paid["2024"][0]}`, "expected at 24 months:", `${ep10Paid["2024"][0]} × ${ep10F(ep10Cl.factors[0].f)} = ${ep10A(ep10Projected["2024"][1])}`, "the average over every", "future that could happen"],
  },
  {
    title: "2 · Variance grows with size", rule: "variance of Cₖ₊₁ = σₖ² × Cₖ",
    lines: ["σₖ²: one number per step", "a year 4 times as big has", "4 times the variance and", "2 times the standard deviation:", "half the wobble in percent"],
  },
  {
    title: "3 · Independent years", rule: "no year affects another",
    lines: ["what happens to AY2023's", "claims says nothing about", "AY2024's claims", "broken by a calendar-year", "effect: a diagonal out of line"],
  },
];
const ep10s4State = { cards: [] };

/** Draw one assumption card (hidden). */
function ep10s4Card(ctx, card, i) {
  const x = 90 + i * 500;
  const g = ctx.el("g", { style: "opacity:0" });
  ctx.el("rect", { x, y: 120, width: 440, height: 480, rx: 20, style: "fill:rgba(0,0,0,0.22);stroke:var(--tone-accent);stroke-opacity:0.5;stroke-width:2" }, g);
  sceneText(ctx, g, card.title, x + 28, 180, { size: 28, tone: "accent" });
  sceneText(ctx, g, card.rule, x + 28, 250, { size: 28, tone: "factor" });
  card.lines.forEach((line, j) => sceneText(ctx, g, line, x + 28, 330 + j * 50, { size: 25 }));
  return g;
}

/** Episode 10, scene 4: the three assumptions. */
export const ep10Scene4 = {
  id: "ep10-s4",
  title: "Mack's three assumptions",
  kind: "film",
  setup(ctx) { ep10s4State.cards = ep10Cards.map((c, i) => ep10s4Card(ctx, c, i)); },
  beats: [
    {
      caption: "In 1993 Thomas Mack asked what the chain ladder quietly assumes. His Mack model has three assumptions. First: the expected next value is the factor times the current value.",
      more: {
        title: "The first assumption, in symbols",
        text: [
          "Write C for a cumulative value and k for an age, so Cₖ is a year's value at age k and Cₖ₊₁ its value one step later. fₖ is the factor for that step.",
          `"Expected" means the average over all the futures that could happen, not a promise. AY2024 stands at ${ep10Paid["2024"][0]} at 12 months; the model expects ${ep10Paid["2024"][0]} × ${ep10F(ep10Cl.factors[0].f)} = ${ep10A(ep10Projected["2024"][1])} at 24 months, though the actual value will land above or below it.`,
          "This is exactly what the chain ladder does when it climbs the ladder. Mack's achievement was to show which extra assumptions make the chain ladder's factors the natural estimate, and what its standard error then is, without assuming any particular shape for the outcomes.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep10s4State.cards[0], 700),
    },
    {
      caption: "Second: the variance of the next value is proportional to the current value, σₖ² × Cₖ. A bigger year wobbles more in dirhams, but less in proportion.",
      more: {
        title: "Why bigger years wobble less in proportion",
        text: [
          "σₖ² is one number per step: how much that step wobbles, per unit of value. The variance of the next value is σₖ² times the current value, so it grows in step with the size of the year.",
          "But the standard deviation is the square root of the variance. A year four times as big has four times the variance and only √4 = 2 times the standard deviation, so relative to its size it wobbles half as much. Many claims average out; a few claims do not.",
          "This assumption is also why σ² is estimated by dividing each squared miss by the current value, as the following pages show.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep10s4State.cards[1], 700),
    },
    {
      caption: "Third: accident years are independent. What happens to AY2023's claims says nothing about AY2024's. A calendar-year effect, a diagonal out of line, would break this.",
      more: {
        title: "Independence, and what breaks it",
        text: [
          "Independent means that knowing how one accident year turned out tells you nothing about how another will. Each row of the triangle wobbles on its own.",
          "A calendar-year effect breaks it: a new claims system, a court ruling or a burst of inflation hits every accident year in the same calendar year, so a whole diagonal moves together. You learned to spot that on the grid. When it is there, the Mack model's standard error is too small, because it assumes the rows cannot all miss in the same direction at once.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep10s4State.cards[2], 700),
    },
  ],
};

/**
 * Draw the σ² working for one step: AY, C, actual, then (hidden) expected, miss and term.
 *
 * @param {Object} ctx Scene context.
 * @param {number} step 0 for 12→24, 1 for 24→36.
 * @param {number} [y] Header baseline.
 * @returns {{base: Element, expected: Element, misses: Element, working: Object}} The groups.
 */
export function ep10SigmaTable(ctx, step, y = 230) {
  const w = ep10X.sigma[step];
  const base = ctx.el("g", {});
  const expected = ctx.el("g", { style: "opacity:0" });
  const misses = ctx.el("g", { style: "opacity:0" });
  sceneText(ctx, base, `From ${w.from} to ${w.to} months · factor ${ep10F(w.f)} · AED thousands`, 120, y - 80, { size: 28 });
  sceneText(ctx, expected, `expected = ${ep10F(w.f)} × C · miss = actual − expected`, 120, y - 40, { size: 22, cls: "scene-note" });
  const cols = [[170, "AY", base], [370, `C at ${w.from}`, base], [580, `actual at ${w.to}`, base], [800, "expected", expected], [1010, "miss", misses], [1230, "miss² ÷ C", misses]];
  cols.forEach(([x, label, g]) => sceneText(ctx, g, label, x, y, { anchor: "middle", size: 22, cls: "scene-note" }));
  w.terms.forEach((t, i) => {
    const ry = y + 58 + i * 62;
    const values = [`${t.year}`, `${t.c}`, `${t.next}`, ep10A(t.expected), ep10A(t.miss), ep10F(t.term)];
    const tones = [null, "paid", "paid", "ultimate", "accent", "accent"];
    values.forEach((v, j) => sceneText(ctx, cols[j][2], v, cols[j][0], ry, { anchor: "middle", size: 30, tone: tones[j] }));
  });
  return { base, expected, misses, working: w };
}

const ep10s5State = { table: null };
const ep10s5W = ep10X.sigma[0];
const ep10s5T = ep10s5W.terms;

/** Episode 10, scene 5: σ² from 12 to 24 months. */
export const ep10Scene5 = {
  id: "ep10-s5",
  title: "Estimating σ²",
  kind: "film",
  setup(ctx) { ep10s5State.table = ep10SigmaTable(ctx, 0); },
  beats: [
    {
      caption: `σ² measures how much one step wobbles. From 12 to 24 months, compare each year's actual 24-month value with the factor's expectation: ${ep10s5T.map((t) => `${t.next} against ${ep10A(t.expected)}`).join(", ")}.`,
      run: (ctx) => sceneFadeIn(ctx, ep10s5State.table.expected, 700),
    },
    {
      caption: `Square each miss and divide by the current value, as assumption two says: (${ep10s5T[1].next} − ${ep10F(ep10s5W.f)} × ${ep10s5T[1].c})² ÷ ${ep10s5T[1].c} = ${ep10F(ep10s5T[1].term)}. AY2023 gives ${ep10F(ep10s5T[2].term)}; AY2021 misses by nothing.`,
      more: {
        title: "Why divide by the current value?",
        text: [
          `AY2022: expected ${ep10F(ep10s5W.f)} × ${ep10s5T[1].c} = ${ep10A(ep10s5T[1].expected)}; miss ${ep10s5T[1].next} − ${ep10A(ep10s5T[1].expected)} = ${ep10A(ep10s5T[1].miss)}; squared ${ep10A(ep10s5T[1].miss_sq)}; divided by ${ep10s5T[1].c}: ${ep10F(ep10s5T[1].term)}.`,
          `AY2023: expected ${ep10A(ep10s5T[2].expected)}; miss ${ep10A(ep10s5T[2].miss)}; squared ${ep10A(ep10s5T[2].miss_sq)}; divided by ${ep10s5T[2].c}: ${ep10F(ep10s5T[2].term)} (rounded). AY2021 paid exactly ${ep10A(ep10s5T[0].expected)}, so it adds 0.`,
          "Assumption two says a bigger year's variance is bigger in proportion to its size. Dividing each squared miss by the year's current value puts every year on the same footing before averaging.",
          `The same term can be read through the link ratio: current value × (link ratio − factor)². For AY2022: ${ep10s5T[1].c} × (${ep10F(ep10s5T[1].link)} − ${ep10F(ep10s5W.f)})² = ${ep10F(ep10s5T[1].term)}. So σ² is a weighted average of the squared gaps between each link ratio and the factor.`,
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep10s5State.table.misses, 700),
    },
    {
      caption: `Add them and divide by n − 1 = ${ep10s5W.divisor}, since the ${ep10s5W.n} years also gave us the factor. σ² from 12 to 24 months is ${ep10F(ep10s5W.sigma2)}.`,
      more: {
        title: "n − 1, and a note on rounding",
        text: [
          `Three years have both ages, but they were also used to estimate the factor ${ep10F(ep10s5W.f)}, just as the five quotes gave their own mean. So, as with the quotes, divide by n − 1 = ${ep10s5W.divisor}.`,
          `The terms on screen are rounded to four decimals. Mack's figures are computed at full precision, so the course does too: ${ep10s5T.map((t) => t.term_6).join(" + ")} = ${ep10s5W.term_sum_6}, and ${ep10s5W.term_sum_6} ÷ ${ep10s5W.divisor} = ${ep10F(ep10s5W.sigma2)}. Adding the rounded terms first would give a last digit one higher; that is rounding, not a different answer. The notebook prints both.`,
        ],
      },
      run: async (ctx) => {
        await ep10Equation(ctx, ["σ²₁₂₋₂₄", "=", "(", ...ep10s5T.flatMap((t, i) => (i ? ["+", ep10F(t.term)] : [t.term ? ep10F(t.term) : "0"])), ")", "÷", `${ep10s5W.divisor}`, "=", [ep10F(ep10s5W.sigma2), "accent"]], { x: 120, y: 540 });
        sceneText(ctx, ctx.root, "terms rounded to 4 decimals; Mack keeps full precision", 120, 600, { size: 22, cls: "scene-note" });
      },
    },
  ],
};
