/**
 * scenes_curve.js — episode 12, scene 5: a yield curve (one rate per maturity, illustrative)
 * and the calendar-year trap in numbers (every payment placed a year late).
 */

import { ep12X, ep12Pv, ep12Cf, ep12M, ep12D, ep12P, ep12Table } from "./ep12_world.js";
import { sceneFadeIn, sceneText } from "../shared/scene_draw.js";

const ep12s5State = { tables: [] };
const ep12Cv = ep12X.curve;
const ep12Wrong = ep12X.wrong_year;

/** Episode 12, scene 5: a yield curve, and the timing trap. */
export const ep12Scene5 = {
  id: "ep12-s5",
  title: "Yield curves and timing slips",
  kind: "film",
  setup(ctx) {
    const curve = ctx.el("g", { style: "opacity:0" });
    sceneText(ctx, curve, "A yield curve: a different rate for each maturity (illustrative, not market rates)", 220, 150, { size: 28 });
    const rows = ep12Cv.terms.map((t) => [`${t.year}`, `${t.t}`, ep12P(t.rate_pct, 2), ep12D(t.factor), ep12M(t.flow), ep12M(t.pv)]);
    rows.push(["Total", "", "", "", ep12M(ep12Cf.total), ep12M(ep12Cv.pv)]);
    const tone = ["factor", "factor", "factor", "factor", "paid", "reserve"];
    ep12Table(ctx, curve, { x: 220, y: 240, widths: [200, 120, 200, 240, 220, 220], header: ["Paid in", "t", "Rate", "Factor (1 + r)ᵗ", "Payment", "Present value"], rows, tones: tone, left: true, size: 30, step: 62 });
    sceneText(ctx, curve, `Flat 3% gave ${ep12M(ep12Pv.pv)}; this curve gives ${ep12M(ep12Cv.pv)}.`, 220, 590, { size: 30, tone: "accent" });
    ep12s5State.tables[0] = curve;

    const wrong = ctx.el("g", { style: "opacity:0" });
    sceneText(ctx, wrong, "The same payments, placed in the right year and a year late (flat 3%)", 220, 150, { size: 28 });
    const wrows = ep12Pv.terms.map((t, i) => [`${t.year}`, ep12M(t.flow), ep12M(t.pv), `${ep12Wrong.flows[i].year}`, ep12M(ep12Wrong.flows[i].pv)]);
    wrows.push(["Total", ep12M(ep12Cf.total), ep12M(ep12Pv.pv), "", ep12M(ep12Wrong.pv)]);
    ep12Table(ctx, wrong, { x: 220, y: 240, widths: [200, 220, 300, 260, 300], header: ["Right year", "Payment", "Present value", "Wrong year", "Present value"], rows: wrows, tones: ["factor", "paid", "reserve", "case", "case"], left: true, size: 30, step: 62 });
    sceneText(ctx, wrong, `Too low by ${ep12M(ep12Wrong.gap)}: the money looks further away than it is.`, 220, 590, { size: 30, tone: "case" });
    ep12s5State.tables[1] = wrong;
  },
  beats: [
    {
      caption: "Rates differ by maturity. A yield curve gives one rate for each: here 2.50%, 3.00% and 3.25% for one, two and three years. Each payment uses its own rate.",
      more: {
        title: "Discounting with a curve",
        text: [
          `Each term uses its own rate: ${ep12Cv.terms.map((t) => `${ep12M(t.flow)} ÷ (1 + ${t.rate})^${t.t} = ${ep12M(t.flow)} ÷ ${ep12D(t.factor)} = ${ep12M(t.pv)}`).join("; ")}.`,
          `Present value ${ep12M(ep12Cv.pv)}. These rates are illustrative, chosen to teach: where the curve comes from (government bonds, swap rates, or a rule set by a regulator or by the accounting standard) is a decision for the framework. Check the current rules before using any curve in a report.`,
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep12s5State.tables[0], 900),
    },
    {
      caption: `The timing trap in numbers: place every payment a year late, forgetting the − 1, and the present value falls from ${ep12M(ep12Pv.pv)} to ${ep12M(ep12Wrong.pv)}.`,
      run: async (ctx) => {
        await ctx.animate(ep12s5State.tables[0], [{ opacity: 1 }, { opacity: 0 }], { duration: 400 });
        ep12s5State.tables[0].style.opacity = "0";
        await sceneFadeIn(ctx, ep12s5State.tables[1], 900);
      },
    },
  ],
};

