/**
 * scenes_log.js — episode 5, scene 5: the excess development f − 1 shrinking, exponential
 * decay, and the logarithm from scratch. Its chart helpers are shared with scenes_snap.js.
 */

import { ep05Cl, ep05Ls, ep05Kx, ep05Yof, ep05Axes, ep05F } from "./ep05_world.js";
import { sceneFadeIn, sceneText } from "../shared/scene_draw.js";
import { resText, resRound } from "../shared/reserving_math.js";
import { formulaDraw } from "../../interfaces/formula/formula_draw.js";
import { fOp, fRow, fSup, fText, fVar } from "../../domain/formula/formula_nodes.js";

const ep05Fs = ep05Cl.factors.map((f) => f.f);
const ep05Ex = ep05Ls.excess;
export const ep05YOrd = ep05Yof(0, 0.6);
export const ep05YLog = ep05Yof(-4, 0);
const ep05PanelX = 1080;
const ep05Ratio = ep05Ex[1] / ep05Ex[0];

/** e to a power, drawn as a formula. @returns {Object} The node. */
function ep05Pow(base, power, tone) {
  return fSup(fVar(base, { tone }), fText(power, { tone }));
}

/** A small text group on the right-hand panel, hidden until its beat. */
export function ep05Lines(ctx, lines, y, gap = 40) {
  const g = ctx.el("g", { style: "opacity:0" });
  lines.forEach(([text, tone, size], i) => sceneText(ctx, g, text, ep05PanelX, y + i * gap, { size: size || 26, tone }));
  return g;
}

/** Dots for the three excess values at a y-mapping, with labels. */
export function ep05Dots(ctx, g, yOf, values, places) {
  return values.map((v, i) => {
    const k = i + 1;
    const dot = ctx.el("circle", { cx: ep05Kx(k), cy: yOf(v), r: 12, style: "fill:var(--tone-factor)" }, g);
    const label = sceneText(ctx, g, resText(v, places), ep05Kx(k), yOf(v) - 24, { size: 24, tone: "factor", anchor: "middle" });
    return { dot, label };
  });
}

const ep05s5State = { dots: null, curve: null, panels: [] };

/** The decay curve f − 1 = e^(a + b·k), drawn faintly on the ordinary scale. */
function ep05Curve(ctx, yOf, from, to) {
  const pts = [];
  for (let k = from; k <= to + 1e-9; k += 0.1) pts.push(`${ep05Kx(k).toFixed(1)},${yOf(Math.exp(ep05Ls.a + ep05Ls.b * k)).toFixed(1)}`);
  return ctx.el("polyline", { points: pts.join(" "), style: "fill:none;stroke:var(--tone-accent);stroke-width:3;opacity:0" });
}

/** Episode 5, scene 5: the excess and the logarithm. */
export const ep05Scene5 = {
  id: "ep05-s5",
  title: "What is left to grow",
  kind: "film",
  setup(ctx) {
    const axes = ctx.el("g", {});
    ep05Axes(ctx, axes, { ticks: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6], yOf: ep05YOrd, label: "f − 1, the growth left in each step", places: 1 });
    ep05s5State.curve = ep05Curve(ctx, ep05YOrd, 0.9, 8.5);
    ep05s5State.dots = ctx.el("g", { style: "opacity:0" });
    ep05Dots(ctx, ep05s5State.dots, ep05YOrd, ep05Ex, 4);
    ep05s5State.panels = [
      ep05Lines(ctx, ep05Fs.map((f, i) => [`k = ${i + 1}: ${ep05F(f)} − 1 = ${ep05F(ep05Ex[i])}`, "factor"]), 170),
      ctx.el("g", { style: "opacity:0" }),
      ep05Lines(ctx, [["ln(x): the power of e that gives x"], [`ln(${ep05F(ep05Ex[0])}) = ${ep05F(ep05Ls.ln4[0])}`, "accent"]], 470),
      ctx.el("g", { style: "opacity:0" }),
    ];
    sceneText(ctx, ep05s5State.panels[1], `e = ${ep05F(ep05Ls.check_e)}…`, ep05PanelX, 400, { size: 26 });
    formulaDraw(ctx, fRow([fText("f − 1"), fOp("="), ep05Pow("e", "a + b·k", "accent")]), { x: ep05PanelX, y: 340, size: 34, parent: ep05s5State.panels[1] });
    formulaDraw(ctx, fRow([fText("ln(f − 1)"), fOp("="), fVar("a"), fOp("+"), fVar("b"), fText("·"), fVar("k")]), { x: ep05PanelX, y: 610, size: 38, parent: ep05s5State.panels[3] });
  },
  beats: [
    {
      caption: `Take 1 off each factor to keep only the growth: f − 1 is ${ep05Ex.map(ep05F).join(", ").replace(/, ([^,]+)$/, " and $1")}. This excess development shrinks fast, step by step.`,
      more: {
        title: "The excess development",
        text: [
          `A factor of ${ep05F(ep05Fs[0])} means paid claims grow by half: the "1" keeps what was there, the ${ep05F(ep05Ex[0])} is the growth. Taking 1 away leaves only the growth, the part that must die away if claims ever finish.`,
          `Here k counts the steps: k = 1 is 12→24 months, k = 2 is 24→36, k = 3 is 36→48. The growth falls from ${ep05F(ep05Ex[0])} to ${ep05F(ep05Ex[1])} to ${ep05F(ep05Ex[2])}. A tail asks: what would k = 4, 5, 6 and beyond have shown?`,
        ],
      },
      run: (ctx) => Promise.all([sceneFadeIn(ctx, ep05s5State.dots, 800), sceneFadeIn(ctx, ep05s5State.panels[0], 800)]),
    },
    {
      caption: "If each step kept the same fraction of the one before, that is exponential decay: f − 1 = e to the power (a + b·k), never quite reaching zero.",
      more: {
        title: "Exponential decay, in plain words",
        text: [
          `e is a fixed number, about ${ep05F(ep05Ls.check_e)}, that mathematicians use as the base of powers because it makes growth and decay simplest to describe. Your calculator has it as eˣ.`,
          "e to the power (a + b·k) is e to the a, times e to the b, k times over. So the curve starts at e to the a and is multiplied by the same number, e to the b, at every step. When b is negative that number is below 1, and each step keeps the same fraction of the last: that is exponential decay.",
          "a and b are the curve's two settings, to be chosen so it follows the three points as closely as possible.",
        ],
      },
      run: async (ctx) => {
        await Promise.all([sceneFadeIn(ctx, ep05s5State.panels[1], 700), ctx.animate(ep05s5State.curve, [{ opacity: 0 }, { opacity: 0.8 }], { duration: 900 })]);
        ep05s5State.curve.style.opacity = "0.8";
      },
    },
    {
      caption: `A logarithm undoes a power. ln(x) is the power you raise e to, to get x. So ln(${ep05F(ep05Ex[0])}) = ${ep05F(ep05Ls.ln4[0])}, because e to the ${ep05F(ep05Ls.ln4[0])} is ${ep05F(ep05Ex[0])}.`,
      more: {
        title: "The logarithm, from the start",
        text: [
          "Start with tens. 10 × 10 × 10 = 1000, so 1000 is 10 to the power 3, and the logarithm of 1000 (base 10) is 3: the power that turns 10 into 1000. Likewise the base-10 logarithm of 100 is 2 and of 10 is 1.",
          "Numbers below 1 have negative logarithms: 0.1 is 10 to the power −1, because 10 to the −1 means 1 ÷ 10.",
          `The natural logarithm, written ln, does the same with e instead of 10. ln(1) = 0. ln(${ep05F(ep05Ex[0])}) = ${ep05F(ep05Ls.ln4[0])}, ln(${ep05F(ep05Ex[1])}) = ${ep05F(ep05Ls.ln4[1])}, ln(${ep05F(ep05Ex[2])}) = ${ep05F(ep05Ls.ln4[2])}. Check one: eˣ of ${ep05F(ep05Ls.ln4[0])} on a calculator gives ${ep05F(ep05Ex[0])}.`,
          "There is no logarithm of zero or of a negative number. A factor below 1 gives a negative f − 1, so such a point cannot go on the log chart; it is left out of the fit, with a note.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep05s5State.panels[2], 700),
    },
    {
      caption: "Logarithms turn multiplying into adding. Multiplying by the same number each step becomes adding the same amount each step: ln(f − 1) = a + b·k, a straight line.",
      more: {
        title: "Why the curve becomes a line",
        text: [
          `The key rule: ln(x × y) = ln(x) + ln(y). For example ${ep05F(ep05Ex[0])} × ${ep05F(ep05Ratio)} = ${ep05F(ep05Ex[1])}, and ln(${ep05F(ep05Ex[0])}) + ln(${ep05F(ep05Ratio)}) = ${ep05F(ep05Ls.ln4[0])} + (${ep05F(Math.log(ep05Ratio))}) = ${ep05F(ep05Ls.ln4[0] + resRound(Math.log(ep05Ratio), 4))}, which is ln(${ep05F(ep05Ex[1])}) = ${ep05F(ep05Ls.ln4[1])} to rounding. Multiplying inside becomes adding outside.`,
          "On the decay curve each step multiplies f − 1 by e to the b. On the log scale each step therefore adds ln(e to the b), which is just b. A quantity that goes up or down by the same amount every step draws a straight line: ln(f − 1) = a + b·k, with a its height at k = 0 and b its slope.",
          "That is the whole trick: a curve is hard to fit by eye, a line is easy, and the logarithm turns one into the other.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep05s5State.panels[3], 800),
    },
  ],
};
