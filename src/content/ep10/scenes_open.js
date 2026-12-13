/**
 * scenes_open.js — episode 10, scenes 1 and 2: why one reserve figure is not enough (fog
 * over the projected cells), then variance and standard deviation from scratch on five quotes.
 */

import { ep10Cl, ep10Years, ep10Paid, ep10Ages, ep10Triangle, ep10FogDefs, ep10Fog, ep10A, ep10Equation, ep10List } from "./ep10_world.js";
import { ep10Qa, ep10QuotesDraw, ep10Whole } from "./ep10_quotes.js";
import { sceneFadeIn, sceneText } from "../shared/scene_draw.js";

const ep10s1State = { tri: null, total: null, fog: null };

/** Episode 10, scene 1: one number is not enough. */
export const ep10Scene1 = {
  id: "ep10-s1",
  title: "One number is not enough",
  kind: "film",
  setup(ctx) {
    ep10FogDefs(ctx);
    ep10s1State.tri = ep10Triangle(ctx, { projected: true });
    const total = ctx.el("g", { style: "opacity:0" });
    sceneText(ctx, total, "Chain-ladder reserve", 1120, 250, { size: 28 });
    sceneText(ctx, total, ep10A(ep10Cl.total_reserve), 1120, 330, { size: 64, tone: "reserve" });
    sceneText(ctx, total, "AED thousands", 1120, 370, { size: 22, cls: "scene-note" });
    ep10s1State.total = total;
    const fog = ctx.el("g", { style: "opacity:0" });
    const { cellW, cellH } = ep10s1State.tri.geometry;
    ep10Years.forEach((year, i) => {
      const first = ep10Paid[year].length;
      if (first >= ep10Ages.length) return;
      ep10Fog(ctx, fog, { x: 330 + first * cellW, y: 180 + i * cellH + 6, width: (ep10Ages.length - first) * cellW, height: cellH - 12, opacity: 0.18 + 0.14 * i });
    });
    sceneText(ctx, fog, "± ?", 1120, 450, { size: 56, tone: "accent" });
    ep10s1State.fog = fog;
  },
  beats: [
    {
      caption: `The chain ladder told you the Tiny Triangle still needs ${ep10A(ep10Cl.total_reserve)}, in AED thousands. That figure is an estimate of payments nobody has made yet.`,
      run: (ctx) => sceneFadeIn(ctx, ep10s1State.total, 800),
    },
    {
      caption: "Fog lies over the future cells: payments could come in higher or lower. By how much? One figure cannot say. Mack's model measures it, once you have the tools.",
      more: {
        title: "Why one number is not enough",
        text: [
          `Every outlined cell is a guess about payments that have not happened yet. The ${ep10A(ep10Cl.total_reserve)} is the chain ladder's central estimate: if the future follows the past on average, that is what will be paid.`,
          "Two reserves can show the same figure and still deserve very different trust. One might miss by a few thousand dirhams either way; another, resting on young years and few data, might miss by fifty. A board deciding how much capital to hold, an auditor signing the accounts and a pricing team all need to know which kind they have.",
          "So the course now measures the spread around the estimate. You will build three tools on five simple numbers (variance, standard deviation and standard error), then use them in the Mack model, which gives the chain ladder its own standard error.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep10s1State.fog, 1200),
    },
  ],
};

const ep10s2State = { q: null, eq: null, band: null };

/** Remove the previous page's equation, if any. */
function ep10s2Clear() {
  if (ep10s2State.eq) ep10s2State.eq.group.remove();
  ep10s2State.eq = null;
}

/** Episode 10, scene 2: variance on five numbers. */
export const ep10Scene2 = {
  id: "ep10-s2",
  title: "Variance on five numbers",
  kind: "film",
  setup(ctx) {
    ep10s2State.q = ep10QuotesDraw(ctx);
    ep10s2State.q.dots.style.opacity = "0";
    ep10s2State.band = ep10s2State.q.band(ep10Qa.sd_n);
    ep10s2State.eq = null;
  },
  beats: [
    {
      caption: `Five garages quote for the same repair: ${ep10List(ep10Qa.values.map(String))}, in AED thousands. Their mean, the ordinary average, is ${ep10Qa.sum} ÷ ${ep10Qa.n} = ${ep10A(ep10Qa.mean)}.`,
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep10s2State.q.dots, 700);
        await sceneFadeIn(ctx, ep10s2State.q.mean, 600);
        ep10s2State.eq = await ep10Equation(ctx, ["mean", "=", [`${ep10Qa.sum}`, "paid"], "÷", `${ep10Qa.n}`, "=", [ep10A(ep10Qa.mean), "ultimate"]], { x: 330, y: 620 });
      },
    },
    {
      caption: `How spread out are they? Each quote's distance from the mean: ${ep10List(ep10Qa.dist.map(ep10Whole))}. Added up they cancel to zero, so their plain average tells you nothing.`,
      more: {
        title: "Why the distances always cancel",
        text: [
          `The mean is the balance point of the numbers. Quotes above it pull one way, quotes below it pull the other, and by the definition of the mean the two pulls are equal: ${ep10Qa.dist.map(ep10Whole).join(" + ")} = ${ep10Whole(ep10Qa.dist_sum)}.`,
          "That is true for any set of numbers, so the plain average distance is always zero and cannot measure spread. We need a way to stop the signs cancelling.",
        ],
      },
      run: async (ctx) => {
        ep10s2Clear();
        await sceneFadeIn(ctx, ep10s2State.q.dist, 700);
        await sceneFadeIn(ctx, ep10s2State.q.table, 600);
      },
    },
    {
      caption: `Square each distance first, since squares are never negative: ${ep10List(ep10Qa.squares.map(ep10Whole))}. Their average, ${ep10Whole(ep10Qa.square_sum)} ÷ ${ep10Qa.n} = ${ep10A(ep10Qa.var_n)}, is the variance.`,
      more: {
        title: "Variance, in words and symbols",
        text: [
          "The variance is the average squared distance from the mean. In steps: find the mean; subtract it from each number; square each result; add the squares; divide by how many numbers there are.",
          `Here: (${ep10Qa.squares.map(ep10Whole).join(" + ")}) ÷ ${ep10Qa.n} = ${ep10Whole(ep10Qa.square_sum)} ÷ ${ep10Qa.n} = ${ep10A(ep10Qa.var_n)}.`,
          "Squaring does two jobs. It removes the signs, so distances cannot cancel, and it makes big distances count for much more than small ones: a quote 2 away adds 4, a quote 1 away adds only 1. One wild number therefore moves the variance a lot.",
          "The Greek letter σ (sigma) is the usual symbol, and the variance is written σ², sigma squared.",
          `The variance is in squared AED thousands, a unit nobody can picture. Its square root, √${ep10A(ep10Qa.var_n)} = ${ep10A(ep10Qa.sd_n)}, is back in AED thousands: the standard deviation, a typical distance from the mean.`,
        ],
      },
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep10s2State.q.squares, 600);
        ep10s2State.eq = await ep10Equation(ctx, ["variance", "=", `${ep10Whole(ep10Qa.square_sum)}`, "÷", `${ep10Qa.n}`, "=", [ep10A(ep10Qa.var_n), "accent"]], { x: 330, y: 620 });
      },
    },
    {
      caption: `Variance is in squared thousands of dirhams, which is hard to picture. Its square root, √${ep10A(ep10Qa.var_n)} = ${ep10A(ep10Qa.sd_n)}, is the standard deviation: a typical distance from the mean.`,
      run: async (ctx) => {
        ep10s2Clear();
        await sceneFadeIn(ctx, ep10s2State.band, 700);
        ep10s2State.eq = await ep10Equation(ctx, ["standard deviation", "=", `√${ep10A(ep10Qa.var_n)}`, "=", [ep10A(ep10Qa.sd_n), "accent"]], { x: 330, y: 620 });
      },
    },
  ],
};
