/**
 * scenes_expenses.js — episode 12, scene 6: the cost of handling claims. ALAE and ULAE, the
 * paid-to-paid ratio from illustrative ULAE payments, the ULAE reserve by calendar year and its
 * present value. Forgetting expenses is one of the episode's traps.
 */

import { ep12Ulae, ep12Cf, ep12Pv, ep12M, ep12D, ep12P, ep12Table, ep12Equation, ep12X } from "./ep12_world.js";
import { sceneFadeIn, sceneText } from "../shared/scene_draw.js";

const ep12s6State = { panels: [], eqs: [] };
const ep12Ratio = ep12Ulae.ratio;

/** Episode 12, scene 6: expenses. */
export const ep12Scene6 = {
  id: "ep12-s6",
  title: "The cost of handling claims",
  kind: "film",
  setup(ctx) {
    ep12s6State.eqs = [];
    const defs = ctx.el("g", { style: "opacity:0" });
    ctx.el("rect", { x: 160, y: 130, width: 600, height: 420, rx: 18, style: "fill:rgba(255,255,255,0.05);stroke:var(--tone-paid);stroke-width:2" }, defs);
    sceneText(ctx, defs, "ALAE", 190, 190, { size: 38, tone: "paid" });
    sceneText(ctx, defs, "allocated loss adjustment expenses", 190, 238, { size: 24 });
    ["Costs you can charge to one claim:", "a legal fee, an engineer's report,", "an appraiser's visit. They belong", "to the claim, so the claim file", "records them."].forEach((l, i) => sceneText(ctx, defs, l, 190, 300 + i * 40, { size: 25 }));
    ctx.el("rect", { x: 840, y: 130, width: 600, height: 420, rx: 18, style: "fill:rgba(255,255,255,0.05);stroke:var(--tone-case);stroke-width:2" }, defs);
    sceneText(ctx, defs, "ULAE", 870, 190, { size: 38, tone: "case" });
    sceneText(ctx, defs, "unallocated loss adjustment expenses", 870, 238, { size: 24 });
    ["The claims department itself:", "salaries, premises, systems.", "No single claim owns them, so they", "are spread over all claims", "by a rule."].forEach((l, i) => sceneText(ctx, defs, l, 870, 300 + i * 40, { size: 25 }));
    ep12s6State.panels[0] = defs;

    const ratio = ctx.el("g", { style: "opacity:0" });
    sceneText(ctx, ratio, "ULAE paid and claims paid in each calendar year (ULAE amounts are illustrative)", 220, 150, { size: 28 });
    const rows = ep12Ulae.rows.map((r) => [`${r.year}`, ep12M(r.ulae), ep12M(r.claims), ep12P(r.ratio * 100, 2)]);
    rows.push(["2022–2024", ep12M(ep12Ulae.total_ulae), ep12M(ep12Ulae.total_claims), ep12P(ep12Ulae.ratio_pct, 2)]);
    ep12Table(ctx, ratio, { x: 220, y: 240, widths: [260, 280, 280, 300], header: ["Calendar year", "ULAE paid", "Claims paid", "Paid-to-paid ratio"], rows, tones: ["factor", "case", "paid", "accent"], left: true, size: 30, step: 62 });
    ep12s6State.panels[1] = ratio;

    const flows = ctx.el("g", { style: "opacity:0" });
    sceneText(ctx, flows, "Future ULAE: the ratio times each calendar year's claim payments", 220, 150, { size: 28 });
    const frows = ep12Ulae.flows.map((f) => [`${f.year}`, ep12M(f.claims), ep12M(f.ulae), ep12D(f.factor), ep12M(f.pv)]);
    frows.push(["Total", ep12M(ep12Cf.total), ep12M(ep12Ulae.reserve), "", ep12M(ep12Ulae.pv)]);
    ep12Table(ctx, flows, { x: 220, y: 240, widths: [200, 280, 280, 240, 280], header: ["Paid in", "Claims", "ULAE", "Factor", "ULAE PV"], rows: frows, tones: ["factor", "paid", "case", "factor", "reserve"], left: true, size: 30, step: 62 });
    ep12s6State.panels[2] = flows;
  },
  beats: [
    {
      caption: "Paying a claim costs money too. ALAE, allocated expenses, belong to one claim: a legal fee, an expert's report. ULAE, unallocated, are the claims department's own costs.",
      more: {
        title: "Two kinds of claims expense",
        text: [
          "ALAE can be traced to a claim, so it is usually kept with the claim file and often sits inside the paid and incurred figures of the triangle. Check what your data holds: if the triangle already includes ALAE, the reserve already includes it, and adding it again would count it twice.",
          "ULAE has no claim to hang on. Handlers, buildings and systems work on every open claim at once. A reserve that stops at the claims leaves out the cost of working through them: the second trap of this episode, forgetting expenses.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep12s6State.panels[0], 800),
    },
    {
      caption: `The paid-to-paid ratio spreads ULAE by what is paid: ULAE paid in a calendar year ÷ claims paid in that year. Over 2022–2024, ${ep12M(ep12Ulae.total_ulae)} ÷ ${ep12M(ep12Ulae.total_claims)} = ${ep12P(ep12Ulae.ratio_pct, 2)}.`,
      more: {
        title: "The paid-to-paid ratio, year by year",
        text: [
          `Claims paid in a calendar year are a diagonal of the incremental triangle, summed: 2022 is ${ep12M(ep12Ulae.rows[0].claims)}, 2023 ${ep12M(ep12Ulae.rows[1].claims)}, 2024 ${ep12M(ep12Ulae.rows[2].claims)}. The ULAE paid in those years (illustrative figures) are ${ep12Ulae.rows.map((r) => ep12M(r.ulae)).join(", ")}.`,
          `Year by year the ratios are ${ep12Ulae.rows.map((r) => ep12P(r.ratio * 100, 2)).join(", ")}. Using the three-year totals, ${ep12M(ep12Ulae.total_ulae)} ÷ ${ep12M(ep12Ulae.total_claims)} = ${ep12P(ep12Ulae.ratio_pct, 2)}, so each unit of claims paid carries about ${ep12Ratio} of handling cost.`,
          "The approach assumes the cost of handling follows payments. It is a convention, not a law of nature: check it against how the claims department's cost behaves.",
        ],
      },
      run: async (ctx) => {
        await ctx.animate(ep12s6State.panels[0], [{ opacity: 1 }, { opacity: 0 }], { duration: 400 });
        ep12s6State.panels[0].style.opacity = "0";
        await sceneFadeIn(ctx, ep12s6State.panels[1], 900);
      },
    },
    {
      caption: `Apply the ratio to the future payments: ${ep12Ulae.flows.map((f) => `${ep12P(ep12Ratio * 100, 0)} × ${ep12M(f.claims)} = ${ep12M(f.ulae)}`).join(", ")}. The ULAE reserve is ${ep12M(ep12Ulae.reserve)}.`,
      more: {
        title: "The ULAE reserve by calendar year",
        text: [
          `${ep12Ulae.flows.map((f) => `${f.year}: ${ep12Ratio} × ${ep12M(f.claims)} = ${ep12M(f.ulae)}`).join("; ")}. Total ${ep12M(ep12Ulae.reserve)}, the same as ${ep12Ratio} × ${ep12M(ep12Cf.total)}.`,
          `A common variant counts only half of the ratio on case reserves (the claim is already open and mostly handled): with ${ep12Ulae.classic.case} of case reserves and ${ep12M(ep12Ulae.classic.rest)} of other reserve, the base is 0.5 × ${ep12Ulae.classic.case} + ${ep12M(ep12Ulae.classic.rest)} = ${ep12M(ep12Ulae.classic.base)} and the ULAE ${ep12M(ep12Ulae.classic.reserve)}. The course uses the plain ratio.`,
        ],
      },
      run: async (ctx) => {
        await ctx.animate(ep12s6State.panels[1], [{ opacity: 1 }, { opacity: 0 }], { duration: 400 });
        ep12s6State.panels[1].style.opacity = "0";
        await sceneFadeIn(ctx, ep12s6State.panels[2], 900);
      },
    },
    {
      caption: `Discounted like the claims, the ULAE is worth ${ep12M(ep12Ulae.pv)}. Claims ${ep12M(ep12Pv.pv)} + ULAE ${ep12M(ep12Ulae.pv)} = ${ep12M(ep12X.lic.best_estimate)}, the discounted best estimate.`,
      run: async (ctx) => {
        ep12s6State.eqs.push(await ep12Equation(ctx, [[ep12M(ep12Pv.pv), "reserve"], "+", [ep12M(ep12Ulae.pv), "case"], "=", [ep12M(ep12X.lic.best_estimate), "accent"]], { x: 800, y: 640, size: 42, align: "centre" }));
      },
    },
  ],
};
