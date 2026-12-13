/**
 * scenes_snap.js — episode 5, scene 6, the showpiece: on a log scale the three points snap
 * onto a straight line, fitted by least squares worked with the actual numbers.
 */

import { ep05Ls, ep05Kx, ep05Axes, ep05F, ep05L } from "./ep05_world.js";
import { ep05YOrd, ep05YLog, ep05Dots, ep05Lines } from "./scenes_log.js";
import { sceneFadeIn, sceneText } from "../shared/scene_draw.js";
import { resText, resRound } from "../shared/reserving_math.js";

const ep05SnapEx = ep05Ls.excess;
const ep05Shift = resText(ep05Ls.up.fitted[0] - ep05Ls.best.fitted[0], 1);

const ep05s6State = { dots: [], fit: null, misses: null, panels: [], labels: null, guide: null };
const ep05Best = ep05Ls.best;
const ep05Dev = ep05Ls.y.map((y) => resRound(y - ep05Ls.y_mean, 6));

/** The fitted line inside the triangle, with its miss segments. */
function ep05FitLine(ctx) {
  const g = ctx.el("g", { style: "opacity:0" });
  const at = (k) => ep05YLog(ep05Ls.a + ep05Ls.b * k);
  ctx.el("line", { x1: ep05Kx(0.7), y1: at(0.7), x2: ep05Kx(3.5), y2: at(3.5), style: "stroke:var(--tone-accent);stroke-width:4" }, g);
  const misses = ctx.el("g", {}, g);
  ep05Ls.y.forEach((y, i) => {
    const k = i + 1;
    ctx.el("line", { x1: ep05Kx(k), y1: ep05YLog(y), x2: ep05Kx(k), y2: at(k), style: "stroke:var(--tone-wrong);stroke-width:3;stroke-dasharray:6 5" }, misses);
    sceneText(ctx, misses, resText(ep05Best.misses[i], 4), ep05Kx(k) + (k === 1 ? 18 : -18), (ep05YLog(y) + at(k)) / 2 + 8, { anchor: k === 1 ? "start" : "end", size: 22, tone: "wrong" });
  });
  return g;
}

/** Episode 5, scene 6: the showpiece. */
export const ep05Scene6 = {
  id: "ep05-s6",
  title: "Snap to a line",
  kind: "film",
  setup(ctx) {
    ep05Axes(ctx, ctx.el("g", {}), { ticks: [-4, -3, -2, -1, 0], yOf: ep05YLog, label: "ln(f − 1), on the log scale", places: 0 });
    const te = ep05Ls.through_ends;
    ep05s6State.guide = ctx.el("line", { x1: ep05Kx(0.7), y1: ep05YLog(te.a + te.b * 0.7), x2: ep05Kx(3.4), y2: ep05YLog(te.a + te.b * 3.4), style: "stroke:var(--colour-paper);stroke-width:2;stroke-dasharray:4 8;opacity:0" });
    ep05s6State.fit = ep05FitLine(ctx);
    const g = ctx.el("g", {});
    ep05s6State.dots = ep05Dots(ctx, g, ep05YLog, ep05Ls.ln4, 4);
    ep05s6State.dots.forEach((d) => { d.label.style.opacity = "0"; });
    ep05s6State.panels = [
      ep05Lines(ctx, ep05Ls.ln4.map((y, i) => [`k = ${i + 1}: ln(${ep05F(ep05SnapEx[i])}) = ${ep05F(y)}`, "factor", 24]), 160, 36),
      ep05Lines(ctx, [[`misses: ${ep05Best.misses.map((m) => resText(m, 4)).join(" · ")}`, "wrong", 24], [`squared: ${ep05Best.squares.map((m) => resText(m, 4)).join(" + ")}`, null, 24], [`total: ${resText(ep05Best.total, 4)}`, "right", 24]], 300, 36),
      ep05Lines(ctx, [[`line up ${ep05Shift}: ${resText(ep05Ls.up.total, 4)}`, null, 24], [`line down ${ep05Shift}: ${resText(ep05Ls.down.total, 4)}`, null, 24]], 430, 36),
      ep05Lines(ctx, [[`b = ${ep05L(ep05Ls.sxy)} ÷ ${resText(ep05Ls.sxx, 0)} = ${ep05F(ep05Ls.b)}`, "accent", 26]], 534),
      ep05Lines(ctx, [[`a = ${ep05L(ep05Ls.y_mean)} + 2 × ${ep05F(-ep05Ls.b)} = ${ep05F(ep05Ls.a)}`, "accent", 26]], 586),
    ];
    ep05s6State.labels = ctx.el("g", { style: "opacity:0" });
    sceneText(ctx, ep05s6State.labels, `ln(f − 1) = ${ep05F(ep05Ls.a)} − ${ep05F(-ep05Ls.b)}·k`, ep05Kx(3.7), ep05YLog(-1.2), { size: 26, tone: "accent" });
  },
  beats: [
    {
      caption: `Now plot ln(f − 1) instead: ${ep05Ls.ln4.map(ep05F).join(", ").replace(/, ([^,]+)$/, " and $1")}. On the log scale the three points snap almost onto a straight line.`,
      run: async (ctx) => {
        await Promise.all(ep05s6State.dots.map(async (d, i) => {
          const from = ep05YOrd(ep05SnapEx[i]) - ep05YLog(ep05Ls.ln4[i]);
          await ctx.animate(d.dot, [{ transform: `translateY(${from}px)` }, { transform: "translateY(0px)" }], { duration: 1200, easing: "cubic-bezier(.3,1.4,.6,1)" });
        }));
        await sceneFadeIn(ctx, ep05s6State.panels[0], 500);
        await ctx.animate(ep05s6State.guide, [{ opacity: 0 }, { opacity: 0.5 }], { duration: 600 });
        ep05s6State.guide.style.opacity = "0.5";
      },
    },
    {
      caption: "Which line? Any line misses each point by some vertical distance. Least squares picks the line whose squared misses add up to the smallest total.",
      more: {
        title: "Why square the misses",
        text: [
          `A miss is the point's height minus the line's height at the same k. For the line drawn: ${ep05Ls.ln4.map((y, i) => `${ep05F(y)} − (${ep05F(ep05Best.fitted[i])}) = ${resText(ep05Best.misses[i], 4)}`).join("; ")}.`,
          "Some misses are above the line and some below. Adding them as they are would let them cancel, so a bad line could score zero. Squaring makes every miss count as positive, and makes one big miss cost more than two small ones.",
          `Squared: ${ep05Best.squares.map((m) => resText(m, 4)).join(" + ")} = ${resText(ep05Best.total, 4)}. A line drawn through the first and last points, by eye, misses the middle point by ${resText(ep05Ls.through_ends.misses[1], 4)}: total ${resText(ep05Ls.through_ends.total, 4)}, worse.`,
        ],
      },
      run: (ctx) => Promise.all([sceneFadeIn(ctx, ep05s6State.fit, 800), sceneFadeIn(ctx, ep05s6State.panels[1], 800)]),
    },
    {
      caption: `Move the line up by ${ep05Shift} and the total rises to ${resText(ep05Ls.up.total, 4)}; down by ${ep05Shift}, to ${resText(ep05Ls.down.total, 4)}. The best height is where the misses above and below balance.`,
      more: {
        title: "The best height: the misses balance",
        text: [
          `Keep the slope and move the line up and down. The total of squared misses is smallest in between: ${resText(ep05Ls.up.total, 4)} above, ${resText(ep05Best.total, 4)} here, ${resText(ep05Ls.down.total, 4)} below. Plot the total against the height and you get a U shape; its bottom is where the misses add to zero: ${ep05Best.misses.map((m) => resText(m, 4)).join(" + ")} = 0, to rounding.`,
          `Misses that add to zero mean the line passes through the centre of the points: the average k, ${resText(ep05Ls.x_mean, 0)}, and the average ln(f − 1), (${ep05Ls.y.map(ep05L).join(" + ")}) ÷ 3 = ${ep05L(ep05Ls.y_mean)}. So a = average height − b × 2.`,
        ],
      },
      run: async (ctx) => {
        const px = ep05YLog(0) - ep05YLog(Number(ep05Shift));
        await ctx.animate(ep05s6State.fit, [{ transform: "translateY(0px)" }, { transform: `translateY(${-px}px)` }, { transform: `translateY(${px}px)` }, { transform: "translateY(0px)" }], { duration: 1500 });
        await sceneFadeIn(ctx, ep05s6State.panels[2], 600);
      },
    },
    {
      caption: `Tilting the line the same way gives the slope: b = ${ep05F(ep05Ls.b)}. Least squares has a formula for it, worked here with the logarithms to six decimals.`,
      more: {
        title: "The slope, worked",
        text: [
          "The formula: b = Σ (k − average k) × (y − average y) ÷ Σ (k − average k)², where y is ln(f − 1) and Σ means add up over the points. It comes from the same idea: tilt the line about the centre until the squared misses are smallest.",
          `k − 2 is −1, 0 and 1. y − ${ep05L(ep05Ls.y_mean)} is ${ep05Dev.map(ep05L).join(", ")}. Products: ${ep05Dev.map((d, i) => ep05L(d * (i - 1))).join(", ")}; their sum is ${ep05L(ep05Ls.sxy)}. Σ (k − 2)² = 1 + 0 + 1 = ${resText(ep05Ls.sxx, 0)}.`,
          `b = ${ep05L(ep05Ls.sxy)} ÷ ${resText(ep05Ls.sxx, 0)} = ${ep05F(ep05Ls.b)}, to four decimals. With three equally spaced points this is simply (last y − first y) ÷ 2.`,
          "Why six decimals? Rounding each logarithm to four first would move a in its last digit. The working keeps six, then shows a and b to four.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep05s6State.panels[3], 700),
    },
    {
      caption: `Then the height: a = ${ep05L(ep05Ls.y_mean)} + 2 × ${ep05F(-ep05Ls.b)} = ${ep05F(ep05Ls.a)}. The fitted line is ln(f − 1) = ${ep05F(ep05Ls.a)} − ${ep05F(-ep05Ls.b)}·k.`,
      more: {
        title: "The height, worked",
        text: [
          `The line passes through the centre (2, ${ep05L(ep05Ls.y_mean)}), so ${ep05L(ep05Ls.y_mean)} = a + b × 2. Rearranged: a = ${ep05L(ep05Ls.y_mean)} − 2 × (${ep05F(ep05Ls.b)}) = ${ep05L(ep05Ls.y_mean)} + ${ep05F(-2 * ep05Ls.b)} = ${resText(ep05Ls.y_mean - 2 * ep05Ls.b, 6)}, which is ${ep05F(ep05Ls.a)} to four decimals.`,
          `Check at k = 2: ${ep05F(ep05Ls.a)} − ${ep05F(-ep05Ls.b)} × 2 = ${ep05F(ep05Best.fitted[1])}, the line's height above the middle point. This is least squares: the line, out of all possible lines, with the smallest total of squared misses.`,
        ],
      },
      run: (ctx) => Promise.all([sceneFadeIn(ctx, ep05s6State.panels[4], 700), sceneFadeIn(ctx, ep05s6State.labels, 700)]),
    },
  ],
};
