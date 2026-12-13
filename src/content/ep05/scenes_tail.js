/**
 * scenes_tail.js — episode 5, scene 7: the fitted line runs past the triangle's edge. Undo
 * the logarithm for the decay, read the fitted factors beyond 48 months, multiply them into
 * the tail factor; then the inverse power curve and a line through two points, for contrast.
 */

import { ep05X, ep05Ls, ep05Tail, ep05Kx, ep05Yof, ep05Axes, ep05F, ep05List } from "./ep05_world.js";
import { sceneFadeIn, sceneText } from "../shared/scene_draw.js";
import { resText } from "../shared/reserving_math.js";

const ep05YTail = ep05Yof(-10, 1);
const ep05Steps = ep05X.tail_steps.factors;
const ep05PowFit = ep05X.inverse_power;
const ep05TwoFit = ep05X.two_points;
const ep05s7State = { groups: [] };
const ep05Px = 1080;

/** A polyline for y = fn(k) from k0 to k1 on the tail chart. */
function ep05Path(ctx, g, fn, k0, k1, style) {
  const pts = [];
  for (let k = k0; k <= k1 + 1e-9; k += 0.1) pts.push(`${ep05Kx(k).toFixed(1)},${ep05YTail(fn(k)).toFixed(1)}`);
  return ctx.el("polyline", { points: pts.join(" "), style: `fill:none;${style}` }, g);
}

/** A hidden group of panel lines. */
function ep05Panel(ctx, lines, y, gap = 38) {
  const g = ctx.el("g", { style: "opacity:0" });
  lines.forEach(([t, tone], i) => sceneText(ctx, g, t, ep05Px, y + i * gap, { size: 24, tone }));
  return g;
}

/** Draw every layer of the tail chart, each hidden until its beat. */
function ep05s7Draw(ctx) {
  ep05Axes(ctx, ctx.el("g", {}), { ticks: [-10, -8, -6, -4, -2, 0], yOf: ep05YTail, label: "ln(f − 1), the line followed past the edge", places: 0 });
  const line = ctx.el("g", {});
  ep05Path(ctx, line, (k) => ep05Ls.a + ep05Ls.b * k, 0.5, 3.5, "stroke:var(--tone-accent);stroke-width:4");
  ep05Ls.ln4.forEach((y, i) => ctx.el("circle", { cx: ep05Kx(i + 1), cy: ep05YTail(y), r: 11, style: "fill:var(--tone-factor)" }, line));
  const decay = ep05Panel(ctx, [[`decay: e to the ${ep05F(ep05Ls.b)} = ${ep05F(ep05X.decay)}`, "accent"]], 160);
  const beyond = ctx.el("g", { style: "opacity:0" });
  ep05Path(ctx, beyond, (k) => ep05Ls.a + ep05Ls.b * k, 3.5, 8.6, "stroke:var(--tone-accent);stroke-width:4;stroke-dasharray:12 8");
  ep05Steps.forEach((s) => ctx.el("circle", { cx: ep05Kx(s.k), cy: ep05YTail(Math.log(s.excess)), r: 10, style: "fill:none;stroke:var(--tone-accent);stroke-width:4" }, beyond));
  ep05Steps.forEach((s, i) => sceneText(ctx, beyond, `${s.age - 12}→${s.age} months: ${ep05F(s.f)}`, ep05Px, 214 + i * 36, { size: 24, tone: "factor" }));
  const prod = ep05Panel(ctx, [[ep05Steps.map((s) => ep05F(s.f)).slice(0, 3).join(" × ") + " ×"], [`${ep05Steps.map((s) => ep05F(s.f)).slice(3).join(" × ")} = ${ep05F(ep05X.tail_steps.product)}`, "factor"], ["the tail factor", "accent"]], 418, 34);
  const power = ctx.el("g", { style: "opacity:0" });
  ep05Path(ctx, power, (k) => ep05PowFit.ln_c + ep05PowFit.slope * Math.log(k), 0.6, 8.6, "stroke:var(--tone-ultimate);stroke-width:3;stroke-dasharray:4 6");
  sceneText(ctx, power, `inverse power: tail ${ep05F(ep05PowFit.tail)}`, ep05Px, 548, { size: 24, tone: "ultimate" });
  const two = ctx.el("g", { style: "opacity:0" });
  ep05Path(ctx, two, (k) => ep05TwoFit.a + ep05TwoFit.b * k, 1.6, 8.6, "stroke:var(--tone-wrong);stroke-width:3;stroke-dasharray:2 6");
  sceneText(ctx, two, `two points only: tail ${ep05F(ep05TwoFit.tail)}`, ep05Px, 590, { size: 24, tone: "wrong" });
  return [decay, beyond, prod, power, two];
}

/** Episode 5, scene 7: the tail runs past the edge. */
export const ep05Scene7 = {
  id: "ep05-s7",
  title: "The tail runs past the edge",
  kind: "film",
  setup(ctx) { ep05s7State.groups = ep05s7Draw(ctx); },
  beats: [
    {
      caption: `Undo the logarithm: e to the b, e to the ${ep05F(ep05Ls.b)}, is ${ep05F(ep05X.decay)}. On the fitted curve each step's excess development is ${ep05F(ep05X.decay)} of the step before.`,
      more: {
        title: "Reading the slope as a decay",
        text: [
          `Each step adds b = ${ep05F(ep05Ls.b)} to ln(f − 1). Adding on the log scale is multiplying on the ordinary scale, by e to the b: e to the ${ep05F(ep05Ls.b)} = ${ep05F(ep05X.decay)}, so each step keeps about a third of the excess of the step before.`,
          `The actual points did not shrink so evenly: from ${ep05F(ep05Ls.excess[0])} to ${ep05F(ep05Ls.excess[1])} keeps ${ep05F(ep05Ls.excess[1] / ep05Ls.excess[0])} of it, from ${ep05F(ep05Ls.excess[1])} to ${ep05F(ep05Ls.excess[2])} keeps ${ep05F(ep05Ls.excess[2] / ep05Ls.excess[1])}. The fitted ${ep05F(ep05X.decay)} is the line's compromise between them.`,
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep05s7State.groups[0], 700),
    },
    {
      caption: `Follow the line past the edge. From 48 to 60 months: 1 + e to the (${ep05F(ep05Ls.a)} − ${ep05F(-ep05Ls.b)} × 4) = ${ep05F(ep05Steps[0].f)}. Then ${ep05List(ep05Steps.slice(1).map((s) => ep05F(s.f)))}.`,
      more: {
        title: "The fitted factors, step by step",
        text: [
          ...ep05Steps.map((s) => `k = ${s.k} (${s.age - 12}→${s.age} months): ${ep05F(ep05Ls.a)} − ${ep05F(-ep05Ls.b)} × ${s.k} = ${resText(ep05Ls.a + ep05Ls.b * s.k, 4)}; e to that is ${resText(s.excess, 6)}; the factor is ${ep05F(s.f)}.`),
          `From k = ${ep05X.tail_steps.first_unit} on, every factor shows as 1.0000 to four decimals: the excess is still there, but too small to see.`,
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep05s7State.groups[1], 1200),
    },
    {
      caption: `Multiply them all: the product is ${ep05F(ep05Tail.tail)}. That is the development from 48 months to ultimate: the tail factor.`,
      more: {
        title: "Why the tail is a product",
        text: [
          "Each fitted factor takes paid claims one year further, just as the chain ladder's factors do inside the triangle. Going from 48 months to ultimate means taking every one of those steps, so the factors multiply, exactly as factors multiply into a CDF.",
          `${ep05Steps.map((s) => ep05F(s.f)).join(" × ")} = ${ep05F(ep05X.tail_steps.product)}. The factors after them are 1.0000 to four decimals; the computer multiplies them all, out to many years, and the answer is still ${ep05F(ep05Tail.tail)}.`,
          `The tail adds ${resText((ep05Tail.tail - 1) * 100, 2)}% to whatever is paid at 48 months.`,
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep05s7State.groups[2], 800),
    },
    {
      caption: `Another curve, the inverse power curve, falls more slowly. Fitted to the same three factors, it gives a tail of ${ep05F(ep05PowFit.tail)} over the next ${ep05PowFit.years_extended} years.`,
      more: {
        title: "The inverse power curve",
        text: [
          `It says f − 1 = c × k to the power −d. Taking logarithms: ln(f − 1) = ln(c) − d × ln(k), a straight line against ln(k) instead of k. The ln(k) values are ${ep05PowFit.ln_k.map((v) => resText(v, 6)).join(", ")}.`,
          `Least squares on those gives ln(c) = ${ep05F(ep05PowFit.ln_c)} and d = ${ep05F(ep05PowFit.d)}, so c = ${ep05F(ep05PowFit.c)}. Its first factors past 48 months are ${ep05List(ep05PowFit.next_factors.map((s) => ep05F(s.f)))}: larger than the exponential curve's, and shrinking far more slowly.`,
          `It never fades fast enough to stop on its own, so it is cut off, here after ${ep05PowFit.years_extended} more years: ${ep05F(ep05PowFit.tail)} against ${ep05F(ep05Tail.tail)}. Same data, a very different tail. The choice of curve is a judgement; check it against benchmarks and against incurred.`,
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep05s7State.groups[3], 900),
    },
    {
      caption: `A warning: a straight line always passes exactly through two points, so a fit to two points cannot fail. Through the last two alone, the tail would be ${ep05F(ep05TwoFit.tail)}.`,
      more: {
        title: "Extrapolating from two points",
        text: [
          `Through k = 2 and k = 3 only: b = ${ep05F(ep05Ls.ln4[2])} − (${ep05F(ep05Ls.ln4[1])}) = ${ep05F(ep05TwoFit.b)}, a decay of ${ep05F(ep05TwoFit.decay)} per step, and a tail of ${ep05F(ep05TwoFit.tail)}: about ${resText((ep05TwoFit.tail - 1) / (ep05Tail.tail - 1), 1)} times the extra development of the three-point fit.`,
          "With two points the misses are always zero, so nothing warns you if the points are unusual. With three or more, the misses show how well the curve fits; large misses say the curve is the wrong shape or a point is an outlier.",
          "Real triangles have more ages, and the fit should use the later ones, where development has settled into its decay. Never trust a tail that rests on two numbers.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep05s7State.groups[4], 900),
    },
  ],
};
