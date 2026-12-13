/**
 * scenes_open.js — episode 11, scene 1: why one number is not enough (Mack's standard error
 * from The Fog), then simulation from scratch: two dice thrown 10, 100 and 1,000 times stack
 * into a histogram, and the first percentile is read off it.
 */

import { ep11T, ep11Dice, ep11M, ep11K } from "./ep11_world.js";
import { sceneFadeIn, sceneFadeOut, sceneText, scenePill } from "../shared/scene_draw.js";
import { resText } from "../shared/reserving_math.js";

const ep11s1Mack = ep11T.mack;
const ep11s1Totals = Array.from({ length: 11 }, (_, i) => i + 2);
const ep11s1Bar = { x: 330, y: 600, step: 90, width: 70, height: 300 };
const ep11s1State = { mack: null, dice: null, pills: null, bars: [], counts: [], head: null, shade: null };

/** The Mack picture: the reserve on a line with a band one standard error each side. */
function ep11s1MackPicture(ctx) {
  const g = ctx.el("g", { style: "opacity:0" });
  const lo = 60;
  const hi = 260;
  const xOf = (v) => 250 + ((v - lo) / (hi - lo)) * 1100;
  const r = ep11s1Mack.total_reserve;
  const se = ep11s1Mack.total_se;
  sceneText(ctx, g, "Tiny Triangle, paid reserve · AED thousands", 250, 170, { size: 28 });
  ctx.el("line", { x1: xOf(lo), y1: 400, x2: xOf(hi), y2: 400, style: "stroke:rgba(255,255,255,0.5);stroke-width:3" }, g);
  ctx.el("rect", { x: xOf(r - se), y: 360, width: xOf(r + se) - xOf(r - se), height: 80, rx: 12, style: "fill:var(--tone-reserve);fill-opacity:0.22" }, g);
  ctx.el("line", { x1: xOf(r), y1: 330, x2: xOf(r), y2: 470, style: "stroke:var(--tone-reserve);stroke-width:5" }, g);
  sceneText(ctx, g, `chain ladder ${ep11M(r)}`, xOf(r), 312, { anchor: "middle", size: 30, tone: "reserve" });
  sceneText(ctx, g, `− ${ep11M(se)}`, xOf(r - se), 500, { anchor: "middle", size: 26 });
  sceneText(ctx, g, `+ ${ep11M(se)}`, xOf(r + se), 500, { anchor: "middle", size: 26 });
  sceneText(ctx, g, `Mack standard error ${ep11M(se)} (CV ${resText(ep11s1Mack.total_cv, 1)}%)`, 250, 580, { size: 28, tone: "reserve" });
  sceneText(ctx, g, "How likely is a reserve far above it? One number cannot say.", 250, 632, { size: 26 });
  return g;
}

/** The dice picture: a row of throws and a histogram of totals 2 to 12. */
function ep11s1DicePicture(ctx) {
  const g = ctx.el("g", { style: "opacity:0" });
  ep11s1State.head = sceneText(ctx, g, "Two dice, added · the first 10 throws", 120, 110, { size: 28 });
  ep11s1State.pills = ctx.el("g", {}, g);
  ep11Dice.first.forEach((t, i) => scenePill(ctx, ep11s1State.pills, `${t}`, 330 + i * 95, 170, { size: 30, tone: "accent" }));
  const b = ep11s1Bar;
  ep11s1State.shade = ctx.el("g", { style: "opacity:0" }, g);
  ep11s1State.bars = [];
  ep11s1State.counts = [];
  ep11s1Totals.forEach((t, k) => {
    const x = b.x + k * b.step;
    ep11s1State.bars.push(ctx.el("rect", { x, y: b.y, width: b.width, height: 0, rx: 6, style: "fill:var(--tone-accent);fill-opacity:0.8" }, g));
    ep11s1State.counts.push(sceneText(ctx, g, "", x + b.width / 2, b.y - 10, { anchor: "middle", size: 22 }));
    sceneText(ctx, g, `${t}`, x + b.width / 2, b.y + 34, { anchor: "middle", size: 26 });
  });
  ctx.el("line", { x1: b.x - 20, y1: b.y, x2: b.x + 11 * b.step, y2: b.y, style: "stroke:rgba(255,255,255,0.5);stroke-width:2" }, g);
  sceneText(ctx, g, "total of the two dice", b.x + 11 * b.step + 10, b.y + 34, { size: 22 });
  return g;
}

/** Show one stage of the dice histogram (counts scaled to the tallest bar). */
function ep11s1Stage(stage) {
  const top = Math.max(...stage.counts);
  stage.counts.forEach((c, k) => {
    const h = (c / top) * ep11s1Bar.height;
    ep11s1State.bars[k].setAttribute("y", String(ep11s1Bar.y - h));
    ep11s1State.bars[k].setAttribute("height", String(h));
    ep11s1State.counts[k].setAttribute("y", String(ep11s1Bar.y - h - 10));
    ep11s1State.counts[k].textContent = `${c}`;
  });
  ep11s1State.head.textContent = `Two dice, added · ${ep11K(stage.throws)} throws · how many gave each total`;
}

const ep11s1Stages = ep11Dice.stages;
const ep11s1P75 = ep11Dice.p75;

/** Episode 11, scene 1: one number is not enough; simulation from scratch. */
export const ep11Scene1 = {
  id: "ep11-s1",
  title: "One number is not enough",
  kind: "film",
  setup(ctx) {
    ep11s1State.mack = ep11s1MackPicture(ctx);
    ep11s1State.dice = ep11s1DicePicture(ctx);
  },
  beats: [
    {
      caption: `At The Fog, Mack gave the Tiny Triangle's reserve of ${ep11M(ep11s1Mack.total_reserve)} a standard error of ${ep11M(ep11s1Mack.total_se)}: one number for the spread. The board wants the whole shape: how bad could it get?`,
      more: {
        title: "What a standard error does not tell you",
        text: [
          `Mack's model gave the paid chain-ladder reserve, ${ep11M(ep11s1Mack.total_reserve)}, a standard error of ${ep11M(ep11s1Mack.total_se)}: a typical distance between the reserve you will really need and the estimate. Its coefficient of variation is ${ep11M(ep11s1Mack.total_se)} ÷ ${ep11M(ep11s1Mack.total_reserve)} = ${resText(ep11s1Mack.total_cv, 1)}%.`,
          "A standard error is one number. It does not say whether bad outcomes are more likely than good ones, or how far out the worst one in a hundred lies. For that you need every possible outcome with its likelihood: a distribution.",
          "This episode builds that distribution by simulation: let a computer play out thousands of possible futures and count how often each reserve comes up.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep11s1State.mack, 800),
    },
    {
      caption: "Simulation starts with random numbers: a computer throws two dice and adds them, in a blink. Each throw is one trial. Here are the first ten totals.",
      more: {
        title: "Random numbers and trials",
        text: [
          "A computer makes random numbers with a generator: a recipe that turns a starting number, the seed, into a long stream of numbers that behave like dice, with no pattern you could use to predict the next one.",
          `Here the generator throws two dice ${ep11K(ep11Dice.n)} times, with seed 2026. The same seed always gives the same stream, so these figures can be checked and repeated; a different seed gives different throws.`,
          "One throw is one trial. A simulation is many trials of the same random experiment, so you can count how often each outcome happens instead of working it out with formulas.",
        ],
      },
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep11s1State.mack, 400);
        ep11s1Stage(ep11s1Stages[0]);
        await sceneFadeIn(ctx, ep11s1State.dice, 800);
      },
    },
    {
      caption: `Many trials: after ${ep11K(ep11s1Stages[1].throws)} throws, then ${ep11K(ep11s1Stages[2].throws)}, a shape appears. Seven comes up most, 2 and 12 rarely. This bar chart of outcomes, a histogram, is the simulation's answer.`,
      more: {
        title: "Why the shape settles down",
        text: [
          `With ${ep11s1Stages[0].throws} throws the bars are ragged: ${ep11s1Stages[0].counts.join(", ")} for totals 2 to 12. Chance dominates.`,
          `With ${ep11K(ep11s1Stages[2].throws)} throws the counts are ${ep11s1Stages[2].counts.join(", ")}. Seven can be made six ways (1+6, 2+5, 3+4, 4+3, 5+2, 6+1) out of 36, so about 1 throw in 6 gives seven; 2 and 12 can be made only one way each, about 1 in 36.`,
          "A histogram groups the outcomes into bins (here one bin per total) and draws a bar for each bin's count. The more trials, the closer the bars come to the true likelihoods.",
        ],
      },
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep11s1State.pills, 300);
        ep11s1Stage(ep11s1Stages[1]);
        await ctx.wait(900);
        ep11s1Stage(ep11s1Stages[2]);
      },
    },
    {
      caption: `Read it: ${resText(ep11Dice.share_at_most_p75, 1)}% of the throws gave ${ep11s1P75} or less, but only ${resText(ep11Dice.share_at_most_below, 1)}% gave ${ep11s1P75 - 1} or less. So ${ep11s1P75} is the 75th percentile: 75% of trials fall at or below it.`,
      more: {
        title: "A percentile, worked on the dice",
        text: [
          `Count the throws from the left: totals 2 up to ${ep11s1P75 - 1} account for ${ep11K(ep11Dice.at_most[ep11s1P75 - 3])} of the ${ep11K(ep11Dice.n)} throws, ${resText(ep11Dice.share_at_most_below, 1)}%. Adding the ${ep11s1Stages[2].counts[ep11s1P75 - 2]} throws of ${ep11s1P75} brings it to ${ep11K(ep11Dice.at_most[ep11s1P75 - 2])}, ${resText(ep11Dice.share_at_most_p75, 1)}%.`,
          `The 75th percentile is the smallest value with at least 75% of the trials at or below it. ${ep11s1P75 - 1} is not enough (${resText(ep11Dice.share_at_most_below, 1)}%), ${ep11s1P75} is, so the 75th percentile is ${ep11s1P75}.`,
          "The same reading, on a histogram of simulated reserves, answers the board's question: what reserve is enough in 75% of the futures, or in 99.5%?",
        ],
      },
      run: async (ctx) => {
        const shade = ep11s1State.shade;
        shade.replaceChildren();
        const b = ep11s1Bar;
        const right = b.x + (ep11s1P75 - 1) * b.step - (b.step - b.width) / 2;
        ctx.el("rect", { x: b.x - 10, y: b.y - b.height - 50, width: right - b.x + 10, height: b.height + 50, rx: 12, style: "fill:var(--tone-accent);fill-opacity:0.12" }, shade);
        sceneText(ctx, shade, `${resText(ep11Dice.share_at_most_p75, 1)}% at ${ep11s1P75} or less`, b.x, b.y - b.height - 64, { size: 26, tone: "accent" });
        await sceneFadeIn(ctx, shade, 700);
      },
    },
  ],
};
