/**
 * scenes_memo.js — episode 14, scene 6 (the final scene): a one-page reserve memo with a best
 * estimate, a range, the key judgements and a sensitivity for each, then the two traps.
 */

import { ep14T, ep14Memo, ep14M, ep14F, ep14Pct, ep14Table, ep14Notes, ep14Sens } from "./ep14_world.js";
import { sceneFadeIn, sceneText } from "../shared/scene_draw.js";
import { resText } from "../shared/reserving_math.js";

const ep14s6State = { a: null, b: null, c: null, d: null };
const ep14s6Lo = 140;
const ep14s6Hi = 170;
const ep14s6X = (v) => 200 + ((v - ep14s6Lo) / (ep14s6Hi - ep14s6Lo)) * 540;

/** Episode 14, scene 6: the reserve memo. */
export const ep14Scene6 = {
  id: "ep14-s6",
  title: "The reserve memo",
  kind: "film",
  setup(ctx) {
    ctx.el("rect", { x: 130, y: 70, width: 1340, height: 590, rx: 18, style: "fill:rgba(255,255,255,0.05);stroke:rgba(255,255,255,0.3);stroke-width:2" });
    sceneText(ctx, ctx.root, "Reserve memo, motor, 31 December 2024, AED thousands", 170, 120, { size: 30 });
    const a = ctx.el("g", { style: "opacity:0" });
    sceneText(ctx, a, "1. Best estimate", 170, 190, { size: 28, tone: "accent" });
    sceneText(ctx, a, ep14M(ep14Memo.best), 170, 262, { size: 64, tone: "reserve" });
    sceneText(ctx, a, `Chain ladder AY2021 to AY2023: ${ep14Memo.parts.slice(0, 3).map(ep14M).join(", ")}`, 170, 316, { size: 24 });
    sceneText(ctx, a, `BF for AY2024: ${ep14M(ep14Memo.parts[3])}`, 170, 350, { size: 24 });
    ep14s6State.a = a;
    const b = ctx.el("g", { style: "opacity:0" });
    sceneText(ctx, b, "2. Range", 170, 410, { size: 28, tone: "accent" });
    ctx.el("line", { x1: ep14s6X(ep14Memo.low), y1: 500, x2: ep14s6X(ep14Memo.high), y2: 500, style: "stroke:var(--tone-accent);stroke-width:8;stroke-linecap:round" }, b);
    ep14Memo.tests.forEach((t) => ctx.el("circle", { cx: ep14s6X(t.reserve), cy: 500, r: 9, style: "fill:var(--tone-factor)" }, b));
    ctx.el("circle", { cx: ep14s6X(ep14Memo.best), cy: 500, r: 13, style: "fill:var(--tone-reserve)" }, b);
    sceneText(ctx, b, ep14M(ep14Memo.low), ep14s6X(ep14Memo.low), 548, { anchor: "middle", size: 24 });
    sceneText(ctx, b, ep14M(ep14Memo.high), ep14s6X(ep14Memo.high), 548, { anchor: "middle", size: 24 });
    sceneText(ctx, b, `best ${ep14M(ep14Memo.best)}`, ep14s6X(ep14Memo.best), 466, { anchor: "middle", size: 24, tone: "reserve" });
    sceneText(ctx, b, "dots: each sensitivity test on the estimate", 170, 620, { size: 22 });
    ep14s6State.b = b;
    const c = ctx.el("g", { style: "opacity:0" });
    sceneText(ctx, c, "3. Key judgements, each tested one at a time", 830, 190, { size: 28, tone: "accent" });
    ep14Table(ctx, c, {
      x: 830, y: 250, widths: [330, 150, 130], step: 46, size: 24,
      header: ["Change", "Reserve", "Move"],
      rows: ep14Memo.tests.map((t) => [t.label, ep14M(t.reserve), `${t.change >= 0 ? "+" : "−"}${resText(Math.abs(t.change), 2)}`]),
      tones: [null, "reserve", "accent"],
    });
    ep14s6State.c = c;
    const d = ep14Notes(ctx, [
      `Judgement 1: 12→24 factor ${ep14F(ep14Sens.base_factor)}, volume average.`,
      `Judgement 2: AY2024 ELR ${ep14Pct(ep14T.data.elr, 0)}; Cape Cod ${ep14Pct(ep14T.cape_cod.elr, 1)}.`,
      `Judgement 3: tail ${ep14F(ep14Sens.tail)} tested, not booked.`,
    ], { x: 830, y: 540, size: 22, step: 36 });
    ep14s6State.d = d;
  },
  beats: [
    {
      caption: `The reserve memo, on one page. The best estimate is ${ep14M(ep14Memo.best)}: chain ladder for the mature years, Bornhuetter-Ferguson for AY2024's ${ep14M(ep14Memo.parts[3])}. One number is where a memo begins, not where it ends.`,
      more: {
        title: "Which method for which year",
        text: [
          `AY2021 to AY2023 have enough payments for the chain ladder: reserves ${ep14Memo.parts.slice(0, 3).map(ep14M).join(", ")}. AY2024 has one cell, so BF reserves ${ep14M(ep14Memo.parts[3])}: ${ep14F(ep14Memo.bf_2024.unpaid)} unpaid × ${ep14M(ep14Memo.bf_2024.expected)}.`,
          `Total ${ep14Memo.parts.slice(0, 3).map(ep14M).join(" + ")} + ${ep14M(ep14Memo.parts[3])} = ${ep14M(ep14Memo.best)}. It sits between the paid ladder's ${ep14M(ep14Sens.base)} and Cape Cod's ${ep14M(ep14Sens.methods[3].reserve)}: a young year is judged, so the memo says so.`,
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep14s6State.a, 900),
    },
    {
      caption: `The range runs from ${ep14M(ep14Memo.low)} to ${ep14M(ep14Memo.high)}: the lowest and highest reserve from every test and every method. A reserve range tells the reader how much the estimate can move.`,
      more: {
        title: "Where the range comes from",
        text: [
          `Take the best estimate ${ep14M(ep14Memo.best)} and every sensitivity test: ${ep14Memo.tests.map((t) => `${t.label} ${ep14M(t.reserve)}`).join("; ")}. Add the four methods on the Tiny Triangle: ${ep14Sens.methods.map((m) => `${m.name} ${ep14M(m.reserve)}`).join("; ")}.`,
          `The lowest value is ${ep14M(ep14Memo.low)}, the highest ${ep14M(ep14Memo.high)}. The range is not a confidence interval: no probability is attached. Episodes 10 and 11 put probabilities on a reserve; this range is the spread of reasonable judgements.`,
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep14s6State.b, 900),
    },
    {
      caption: "Key judgements come next, each with its own test run one change at a time. The reader sees which choice matters most: here, the tail.",
      more: {
        title: "A sensitivity for each judgement",
        text: [
          `Each row changes one input and nothing else. Factor ${ep14F(ep14Sens.factor[0].f)} moves the estimate ${ep14M(Math.abs(ep14Memo.tests[0].change))} down; ${ep14F(ep14Sens.factor[1].f)}, ${ep14M(Math.abs(ep14Memo.tests[1].change))} up. The ELR at 75% and 85% moves it ${ep14M(Math.abs(ep14Memo.tests[2].change))} either way, since only AY2024 uses it.`,
          `The tail ${ep14F(ep14Sens.tail)} lifts every year: ${ep14M(ep14Memo.tests[4].reserve)}, ${ep14M(ep14Memo.tests[4].change)} above ${ep14M(ep14Memo.best)}. A reader who knows this can decide whether to ask for more evidence on the tail.`,
        ],
      },
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep14s6State.c, 900);
        await sceneFadeIn(ctx, ep14s6State.d, 700);
      },
    },
    {
      caption: "That is the whole course. A reserve is an estimate with a range, a list of judgements and a sensitivity for each. Never one number alone, and never several changes at once.",
      run: (ctx) => ctx.wait(1200),
    },
  ],
};
