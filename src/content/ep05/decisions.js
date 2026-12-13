/**
 * decisions.js — episode 5's three decision points: which average to select for a step with
 * an outlier of known cause; what to do with a high ratio that has no cause (the trap of
 * excluding inconvenient points); and AY2023's ultimate once the tail is on.
 */

import { ep05T, ep05Sel, ep05Step1, ep05Big, ep05Tail, ep05Effect, ep05Equation, ep05F, ep05M, ep05Ratios } from "./ep05_world.js";
import { ep05RatioPanel, ep05Averages } from "./scenes_select.js";
import { decisionChoice } from "../shared/decision_choice.js";
import { sceneFadeIn, sceneText } from "../shared/scene_draw.js";
import { resMoney } from "../shared/reserving_math.js";

const ep05Two = { width: 700, height: 70, perRow: 2, y: 500 };
const ep05d1State = { widget: null, list: null };
const ep05Avg = Object.fromEntries(ep05Averages.map((a) => [a.id, a]));

/** Decision 1: which average for 12 → 24 months. */
export const ep05Decision1 = {
  id: "ep05-d1",
  title: "Which average would you select?",
  kind: "decision",
  setup(ctx) {
    ep05RatioPanel(ctx, { x: 160, y: 130, gap: 48 });
    const list = ctx.el("g", { style: "opacity:0" });
    ep05Averages.forEach((a, i) => sceneText(ctx, list, `${a.name}: ${ep05F(a.value)}`, 620, 190 + i * 62, { size: 30, tone: "factor" }));
    ep05d1State.list = list;
    ep05d1State.widget = ctx.el("g", {});
  },
  beats: [
    {
      caption: `The four averages for 12 to 24 months, side by side. You know why AY${ep05Big.year} is high: one claim of ${ep05Big.amount}, a one-off.`,
      run: (ctx) => sceneFadeIn(ctx, ep05d1State.list, 700),
    },
    {
      caption: "Which average would you select here, and why?",
      run: (ctx) => decisionChoice(ctx, ep05d1State.widget, {
        prompt: "Which average would you select here, and why?", answer: "excl", ...ep05Two,
        options: [
          { id: "all", label: `${ep05F(ep05Avg.all.value)}: all six years`, hint: `One claim of ${ep05Big.amount} pulls the factor up, and every younger year would be projected as if it had the same claim.` },
          { id: "latest", label: `${ep05F(ep05Avg.latest.value)}: latest three years`, hint: `It misses AY${ep05Big.year} by luck, not by reason, and drops two normal years. Use the latest years when the pattern has changed.` },
          { id: "trim", label: `${ep05F(ep05Avg.trim.value)}: no highest or lowest`, hint: "It removes the outlier but also a normal low year, and records no cause. Here the cause is known: remove exactly that point." },
          { id: "excl", label: `${ep05F(ep05Avg.excl.value)}: without AY${ep05Big.year}` },
        ],
      }),
    },
    {
      caption: `${ep05F(ep05Step1.selected)}: AY${ep05Big.year} left out for a stated cause, every other year kept. Write the reason down, so anyone can check it.`,
      more: {
        title: "When each average is the right one",
        text: [
          `All years: when every year is a fair sample of the future. Here one claim of ${ep05Big.amount} makes AY${ep05Big.year} unfair, and the all-years average, ${ep05F(ep05Step1.all_simple)}, would carry it into every projection.`,
          `Latest years: when something has changed, such as faster payment. Nothing has changed here; ${ep05F(ep05Step1.latest3.f)} happens to avoid AY${ep05Big.year} only because it is old enough.`,
          `Without the highest and lowest: a good rule when you cannot see causes, with enough years. Here it gives ${ep05F(ep05Step1.trimmed.f)} but also throws away a normal year.`,
          `Without AY${ep05Big.year}, with the cause recorded: ${ep05F(ep05Step1.selected)}. It uses every point that describes ordinary development, and the record says exactly what was removed and why. Note how close the other careful choices are: the judgement matters most against the all-years average.`,
        ],
      },
      run: async (ctx) => {
        ep05d1State.widget.replaceChildren();
        sceneText(ctx, ep05d1State.widget, `Record: AY${ep05Big.year} left out, ${ep05Big.cause}`, 160, 510, { size: 26, tone: "accent" });
        await ep05Equation(ctx, ["selected factor, 12→24", "=", [ep05F(ep05Step1.selected), "factor"]], { x: 620, y: 600, size: 38 });
      },
    },
  ],
};

const ep05Step3 = ep05Sel.steps[ep05Sel.no_cause.step];
const ep05NoCause = ep05Sel.no_cause;
const ep05Kept3 = ep05Ratios(ep05Step3).filter((r) => !ep05Step3.excluded.includes(r.year));
const ep05d2State = { widget: null };

/** Decision 2: a high ratio with no cause. */
export const ep05Decision2 = {
  id: "ep05-d2",
  title: "An inconvenient point",
  kind: "decision",
  setup(ctx) {
    sceneText(ctx, ctx.root, `Link ratio, ${ep05Step3.from} → ${ep05Step3.to} (illustration)`, 160, 140, { size: 28 });
    ep05Ratios(ep05Step3).forEach((r, i) => {
      const out = ep05Step3.excluded.includes(r.year);
      const tone = r.year === ep05NoCause.year ? "accent" : "factor";
      const row = ctx.el("g", { style: out ? "opacity:0.35" : "" });
      sceneText(ctx, row, `AY${r.year}`, 160, 200 + i * 54, { size: 28 });
      sceneText(ctx, row, ep05F(r.r), 440, 200 + i * 54, { size: 30, anchor: "end", tone });
      if (out) sceneText(ctx, row, `out: the claim of ${ep05Big.amount}`, 480, 200 + i * 54, { size: 24 });
    });
    sceneText(ctx, ctx.root, `Claims file, AY${ep05NoCause.year}: no large claim, no one-off event, no data error found.`, 160, 440, { size: 26, tone: "accent" });
    ep05d2State.widget = ctx.el("g", {});
  },
  beats: [
    {
      caption: `From 36 to 48 months, AY${ep05NoCause.year}'s ratio is ${ep05F(ep05NoCause.ratio)}, well above the others. The claims file was checked: no large claim, no one-off event.`,
      run: (ctx) => ctx.wait(500),
    },
    {
      caption: `A colleague wants AY${ep05NoCause.year} left out because it raises the reserve. What do you do?`,
      run: (ctx) => decisionChoice(ctx, ep05d2State.widget, {
        prompt: `A colleague wants AY${ep05NoCause.year} left out. What do you do?`, answer: "keep", ...ep05Two,
        options: [
          { id: "drop", label: "Leave it out: it raises the reserve", hint: "Lowering the reserve is not a reason. With no cause found, the point is evidence that development can run this high." },
          { id: "keep", label: "Keep it, and note: checked, no cause" },
          { id: "swap", label: "Replace it with the others' average", hint: "That invents data. An observed ratio stays unless a cause is found to remove it." },
          { id: "high", label: "Drop every ratio above the average", hint: "That always removes the high half of the evidence, so the factor, and the reserve, would be biased low." },
        ],
      }),
    },
    {
      caption: `Keep it, and record that it was checked. Selected: the three ordinary years, ${ep05F(ep05Step3.selected)}. Excluding inconvenient points without a reason is a classic trap.`,
      more: {
        title: "A reason, or it stays",
        text: [
          `Selected factor from 36 to 48 months: (${ep05Kept3.map((r) => ep05F(r.r)).join(" + ")}) ÷ ${ep05Kept3.length} = ${ep05F(ep05Step3.selected)}. AY${ep05Big.year} is still out, for its known claim; AY${ep05NoCause.year} is in.`,
          `Leaving AY${ep05NoCause.year} out as well would give ${ep05F((ep05Kept3[0].r + ep05Kept3[2].r) / 2)}: a lower factor and a lower reserve, with nothing to show why. A reserve built by removing every point that costs money is too small by design.`,
          "If a cause turns up later, a data error for instance, the record is updated and the point can go. Until then it is part of the evidence.",
        ],
      },
      run: async (ctx) => {
        ep05d2State.widget.replaceChildren();
        await ep05Equation(ctx, ["selected factor, 36→48", "=", [ep05F(ep05Step3.selected), "factor"]], { x: 160, y: 600, size: 38 });
      },
    },
  ],
};

const ep05Ay23 = ep05Effect.rows[2];
const ep05d3State = { widget: null };

/** Decision 3: AY2023's ultimate with the tail. */
export const ep05Decision3 = {
  id: "ep05-d3",
  title: "The tail's effect",
  kind: "decision",
  setup(ctx) {
    sceneText(ctx, ctx.root, "CDFs with the tail, Tiny Triangle", 200, 150, { size: 28 });
    ep05T.ages.forEach((a, j) => {
      sceneText(ctx, ctx.root, `${a} months`, 200 + j * 300, 220, { size: 24, cls: "scene-note" });
      sceneText(ctx, ctx.root, ep05F(ep05T.tail.cdf_with_tail[`${a}`]), 200 + j * 300, 270, { size: 34, tone: "factor" });
    });
    sceneText(ctx, ctx.root, `AY2023: latest paid ${ep05Ay23.latest} at 24 months · without a tail, ultimate ${ep05M(ep05T.paid_cl.rows[2].ultimate)}`, 200, 380, { size: 28, tone: "paid" });
    ep05d3State.widget = ctx.el("g", {});
  },
  beats: [
    {
      caption: `AY2023's latest paid is ${ep05Ay23.latest}, at 24 months. Without a tail its CDF was ${ep05F(ep05Ay23.cdf)} and its ultimate ${ep05M(ep05T.paid_cl.rows[2].ultimate)}.`,
      run: (ctx) => ctx.wait(500),
    },
    {
      caption: `With the tail of ${ep05F(ep05Tail.tail)}, what is AY2023's ultimate?`,
      run: (ctx) => decisionChoice(ctx, ep05d3State.widget, {
        prompt: "With the tail, what is AY2023's ultimate?", answer: "right", y: 500,
        options: [
          { id: "old", label: ep05M(ep05T.paid_cl.rows[2].ultimate), hint: "That is the ultimate without a tail. The tail adds the development after 48 months." },
          { id: "right", label: ep05M(ep05Ay23.ultimate) },
          { id: "tailonly", label: ep05M(resMoney(ep05Ay23.latest * ep05Tail.tail)), hint: "That applies the tail alone. AY2023 still has to grow from 24 to 48 months first: use its CDF with the tail." },
          { id: "young", label: ep05M(resMoney(ep05Ay23.latest * ep05T.tail.cdf_with_tail["12"])), hint: "That uses the CDF at 12 months. AY2023 sits at 24 months." },
        ],
      }),
    },
    {
      caption: `${ep05Ay23.latest} × ${ep05F(ep05Ay23.cdf_tail)} = ${ep05M(ep05Ay23.ultimate)}: the CDF at 24 months already holds the tail. AY2023's reserve rises from ${ep05M(ep05Ay23.reserve_no_tail)} to ${ep05M(ep05Ay23.reserve)}.`,
      run: async (ctx) => {
        ep05d3State.widget.replaceChildren();
        await ep05Equation(ctx, [[`${ep05Ay23.latest}`, "paid"], "×", [ep05F(ep05Ay23.cdf_tail), "factor"], "=", [ep05M(ep05Ay23.ultimate), "ultimate"]], { x: 800, y: 600, align: "centre", size: 44 });
      },
    },
  ],
};
