/**
 * scenes_check.js — episode 10, scene 6: σ² for the last step by Mack's rule, then residuals
 * and the plots that test the three assumptions: on the Tiny Triangle (too few points to
 * judge) and on episode 3's illustration triangle with its calendar-year push (a failed check).
 */

import { ep10X, ep10Mack, ep10F, ep10A, ep10Equation, ep10ResidualPlot } from "./ep10_world.js";
import { sceneFadeIn, sceneText } from "../shared/scene_draw.js";
import { resText } from "../shared/reserving_math.js";

const ep10Rule = ep10X.last_rule;
const ep10Res = ep10X.residuals_tiny;
const ep10Ill = ep10X.illustration;
const ep10ResEx = ep10Res.find((c) => c.year === 2022 && c.from === 12);
const ep10ExW = ep10X.sigma[0].terms.find((t) => t.year === 2022);
const ep10s6State = { rule: null, top: null, list: null, plots: null, ill: null };

/** The three candidates of Mack's rule, the smallest lit. */
function ep10s6Rule(ctx) {
  const g = ctx.el("g", {});
  sceneText(ctx, g, `σ² by step: ${ep10F(ep10Rule.s_first)} (12 → 24) · ${ep10F(ep10Rule.s_second)} (24 → 36) · ? (36 → 48)`, 120, 160, { size: 30 });
  sceneText(ctx, g, "36 → 48: one year only, so n − 1 = 0. Mack's rule: the smallest of", 120, 240, { size: 26 });
  const items = [`${ep10F(ep10Rule.s_second)}² ÷ ${ep10F(ep10Rule.s_first)} = ${ep10F(ep10Rule.ratio)}`, ep10F(ep10Rule.s_first), ep10F(ep10Rule.s_second)];
  items.forEach((text, i) => {
    const x = 120 + i * 470;
    const best = i === 0;
    ctx.el("rect", { x, y: 290, width: 430, height: 90, rx: 16, style: `fill:rgba(0,0,0,0.2);stroke:var(--tone-${best ? "accent" : "premium"});stroke-opacity:${best ? 1 : 0.3};stroke-width:${best ? 4 : 2}` }, g);
    sceneText(ctx, g, text, x + 215, 346, { anchor: "middle", size: 30, tone: best ? "accent" : null });
  });
  return g;
}

/** Episode 10, scene 6: the last step and the residual checks. */
export const ep10Scene6 = {
  id: "ep10-s6",
  title: "Last step and checks",
  kind: "film",
  setup(ctx) {
    ep10s6State.rule = ep10s6Rule(ctx);
    ep10s6State.top = null;
    ep10s6State.list = null;
    ep10s6State.plots = null;
  },
  beats: [
    {
      caption: `From 36 to 48 months only AY2021 is seen, so n − 1 = 0. Mack's rule takes the smallest of ${ep10F(ep10Rule.s_second)}² ÷ ${ep10F(ep10Rule.s_first)}, ${ep10F(ep10Rule.s_first)} and ${ep10F(ep10Rule.s_second)}: ${ep10F(ep10Rule.value)}.`,
      more: {
        title: "Why Mack's rule looks like this",
        text: [
          "With one year there is one miss, and it is zero: AY2021's own ratio is the factor. Dividing by n − 1 = 0 is impossible, so σ² has to be borrowed from the steps before.",
          `Wobble usually shrinks as years mature: here from ${ep10F(ep10Rule.s_first)} to ${ep10F(ep10Rule.s_second)}. Mack assumes it keeps shrinking at the same rate, so the next value is the last one times the ratio of the last two: ${ep10F(ep10Rule.s_second)} × (${ep10F(ep10Rule.s_second)} ÷ ${ep10F(ep10Rule.s_first)}) = ${ep10F(ep10Rule.s_second)}² ÷ ${ep10F(ep10Rule.s_first)} = ${ep10F(ep10Rule.ratio)}.`,
          `Taking the smallest of that and the two earlier values stops the guess from growing when the earlier values rise instead of fall. So the three σ² are ${ep10Mack.sigma2.map(ep10F).join(", ")}; the last is an extrapolation, not a measurement, and the notebook and the chainladder package use the same rule.`,
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep10s6State.rule, 800),
    },
    {
      caption: `A residual is a miss measured in standard deviations: (actual − expected) ÷ √(σ² × current). AY2022 from 12 to 24: ${ep10A(ep10ExW.miss)} ÷ √(${ep10F(ep10Mack.sigma2[0])} × ${ep10ExW.c}) = ${resText(ep10ResEx.residual, 2)}.`,
      more: {
        title: "Residuals, step by step",
        text: [
          `A miss of ${ep10A(ep10ExW.miss)} means little on its own: is that big for this step and this size of year? Dividing by the standard deviation the model expects, √(σ² × current), puts every miss on one scale.`,
          `AY2022: √(${ep10F(ep10Mack.sigma2[0])} × ${ep10ExW.c}) is the expected wobble, and ${ep10A(ep10ExW.miss)} divided by it is ${resText(ep10ResEx.residual, 2)}.`,
          `The Tiny Triangle's six residuals: ${ep10Res.map((c) => `AY${c.year} ${c.from}→${c.to}: ${resText(c.residual, 2)}`).join("; ")}. If the model is right, residuals scatter around 0 with no pattern, most between −2 and 2.`,
        ],
      },
      run: async (ctx) => {
        ep10s6State.rule.remove();
        ep10s6State.top = await ep10Equation(ctx, ["residual", "=", "(actual − expected)", "÷", "√(σ² × current)"], { x: 120, y: 170, size: 40 });
        const list = ctx.el("g", { style: "opacity:0" });
        sceneText(ctx, list, `AY2022, 12 → 24: ${ep10A(ep10ExW.miss)} ÷ √(${ep10F(ep10Mack.sigma2[0])} × ${ep10ExW.c}) = ${resText(ep10ResEx.residual, 2)}`, 120, 270, { size: 30, tone: "accent" });
        sceneText(ctx, list, `All six: ${ep10Res.map((c) => resText(c.residual, 2)).join(" · ")}`, 120, 340, { size: 30 });
        ep10s6State.list = list;
        await sceneFadeIn(ctx, list, 700);
      },
    },
    {
      caption: "Plot them. Against the current value, a slope or funnel breaks assumption one or two; against calendar year, a band out of line breaks three. Six points settle nothing.",
      more: {
        title: "Reading residual plots",
        text: [
          "Against the current value (left): if residuals drift up or down as values grow, the expected next value is not simply factor × current (assumption one). If they fan out like a funnel, or squeeze in, the variance is not proportional to the current value (assumption two).",
          "Against calendar year (right): if one calendar year's residuals are all high or all low, something hit every accident year at once, and the years are not independent (assumption three).",
          "The Tiny Triangle has six residuals, two of them zero by construction. That is far too few to see any pattern, so here the plots can only show you how to read them. On a real triangle with ten or more years they are the main test of whether Mack's standard errors can be trusted.",
        ],
      },
      run: async (ctx) => {
        if (ep10s6State.list) ep10s6State.list.remove();
        const plots = ctx.el("g", { style: "opacity:0" });
        ep10ResidualPlot(ctx, plots, { x: 170, y: 300, width: 560, height: 260, title: "Tiny Triangle: residual against current value", key: "current", min: 90, max: 190, ticks: [100, 125, 150, 175], points: ep10Res });
        ep10ResidualPlot(ctx, plots, { x: 900, y: 300, width: 560, height: 260, title: "against calendar year", key: "calendar", min: 2021.5, max: 2024.5, ticks: [2022, 2023, 2024], points: ep10Res });
        ep10s6State.plots = plots;
        await sceneFadeIn(ctx, plots, 800);
      },
    },
    {
      caption: `On a larger illustration triangle with the grid's ${ep10Ill.push_year} backlog payments, every ${ep10Ill.push_year} residual is positive. The check has failed: do not report the standard error.`,
      more: {
        title: "When a check fails",
        text: [
          `This is the six-year illustration triangle from the grid, where a new claims system cleared a backlog in ${ep10Ill.push_year} and every older accident year paid extra that year. Its residuals in calendar year ${ep10Ill.push_year} are ${ep10Ill.diagonal.filter((c) => c.calendar === ep10Ill.push_year).map((c) => resText(c.residual, 2)).join(", ")}: all positive, while nearly every other residual is negative.`,
          "The accident years moved together, so assumption three fails, and the factors are pulled up by a one-off. Mack's standard error would be computed as if none of that happened: it would look precise and be wrong.",
          "Ignoring a failed check is a classic trap. The right response is to find the cause, deal with it (for example by treating that diagonal separately), and only then measure the uncertainty, saying in the report what was done.",
        ],
      },
      run: async (ctx) => {
        if (ep10s6State.plots) ep10s6State.plots.remove();
        const ill = ctx.el("g", { style: "opacity:0" });
        sceneText(ctx, ill, ep10Ill.label, 170, 262, { size: 22, cls: "scene-note" });
        ep10ResidualPlot(ctx, ill, { x: 170, y: 320, width: 1290, height: 260, title: "", key: "calendar", min: ep10Ill.years[0] + 0.5, max: ep10Ill.years[ep10Ill.years.length - 1] + 0.5, ticks: ep10Ill.years.slice(1), points: ep10Ill.diagonal, band: ep10Ill.push_year });
        sceneText(ctx, ill, `calendar year ${ep10Ill.push_year}: all positive`, 1460, 312, { anchor: "end", size: 24, tone: "accent" });
        await sceneFadeIn(ctx, ill, 800);
      },
    },
  ],
};
