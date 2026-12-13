/**
 * scenes_margin.js — episode 12, scene 8: why a margin above the best estimate. The spread of
 * outcomes, the cost-of-capital idea (illustrative capital; 6% now and 4.75% from 30 January
 * 2027 in Solvency II) and the IFRS 17 risk adjustment at a stated confidence level.
 */

import { ep12Ra, ep12Coc, ep12Lic, ep12AsOf, ep12AsOfNb, ep12M, ep12P, ep12D, ep12Table, ep12Swap } from "./ep12_world.js";
import { sceneText } from "../shared/scene_draw.js";

const ep12s8State = { panels: [], ra: null };
const ep12Sd = 150;
const ep12BellX = 800;
const ep12Base = 420;

/** The spread of outcomes: a bell curve, the best estimate line, and (hidden) the 75% marker. */
function ep12s8Bell(ctx) {
  const g = ctx.el("g", { style: "opacity:0" });
  const pts = [];
  for (let k = -3.2; k <= 3.2; k += 0.1) pts.push(`${(ep12BellX + k * ep12Sd).toFixed(1)},${(ep12Base - 260 * Math.exp(-k * k / 2)).toFixed(1)}`);
  ctx.el("polyline", { points: pts.join(" "), style: "fill:none;stroke:var(--tone-ultimate);stroke-width:4" }, g);
  ctx.el("line", { x1: ep12BellX - 3.4 * ep12Sd, y1: ep12Base, x2: ep12BellX + 3.4 * ep12Sd, y2: ep12Base, style: "stroke:rgba(255,255,255,0.5);stroke-width:2" }, g);
  ctx.el("line", { x1: ep12BellX, y1: ep12Base - 280, x2: ep12BellX, y2: ep12Base + 10, style: "stroke:var(--tone-accent);stroke-width:4" }, g);
  sceneText(ctx, g, `best estimate ${ep12M(ep12Lic.best_estimate)}`, ep12BellX, ep12Base + 52, { anchor: "middle", size: 28, tone: "accent" });
  sceneText(ctx, g, "possible total costs of the claims", ep12BellX, ep12Base + 92, { anchor: "middle", size: 24, cls: "scene-note" });
  sceneText(ctx, g, "cheaper than expected", ep12BellX - 3.0 * ep12Sd, ep12Base - 60, { anchor: "middle", size: 24, tone: "paid" });
  sceneText(ctx, g, "dearer than expected", ep12BellX + 3.0 * ep12Sd, ep12Base - 60, { anchor: "middle", size: 24, tone: "case" });
  const ra = ctx.el("g", { style: "opacity:0" }, g);
  const x = ep12BellX + ep12Ra.z * ep12Sd;
  ctx.el("line", { x1: x, y1: ep12Base - 230, x2: x, y2: ep12Base + 10, style: "stroke:var(--tone-reserve);stroke-width:4;stroke-dasharray:10 6" }, ra);
  ctx.el("line", { x1: ep12BellX, y1: ep12Base + 135, x2: x, y2: ep12Base + 135, style: "stroke:var(--tone-reserve);stroke-width:5" }, ra);
  sceneText(ctx, ra, `risk adjustment ${ep12M(ep12Ra.ra)}`, ep12BellX + 60, ep12Base + 178, { anchor: "start", size: 28, tone: "reserve" });
  sceneText(ctx, ra, `${ep12Ra.level_pct}% confidence level`, x + 14, ep12Base - 200, { size: 26, tone: "reserve" });
  ep12s8State.ra = ra;
  return g;
}

/** A table of the cost of capital at one or both rates. */
function ep12s8Coc(ctx, both) {
  const g = ctx.el("g", { style: "opacity:0" });
  const now = ep12Coc.now;
  const later = ep12Coc.from_2027;
  sceneText(ctx, g, "Illustrative capital: 25% of the claims still to pay at the start of each year", 220, 150, { size: 28 });
  const rows = now.rows.map((r, i) => (both
    ? [`${r.year}`, ep12M(r.capital), ep12M(r.pv), ep12M(later.rows[i].pv)]
    : [`${r.year}`, ep12M(r.owed), ep12M(r.capital), ep12M(r.cost), ep12M(r.pv)]));
  rows.push(both ? ["Margin", "", ep12M(now.margin), ep12M(later.margin)] : ["Margin", "", "", ep12M(now.rows.reduce((s, r) => s + r.cost, 0)), ep12M(now.margin)]);
  ep12Table(ctx, g, both
    ? { x: 160, y: 240, widths: [200, 280, 400, 440], header: ["Year", "Capital held", `Cost at ${ep12P(now.rate_pct, 0)}, present value`, `Cost at ${ep12P(later.rate_pct, 2)}, present value`], rows, tones: ["factor", "paid", "reserve", "accent"], left: true, size: 30, step: 62 }
    : { x: 220, y: 240, widths: [200, 280, 260, 260, 300], header: ["Year", "Still to pay", "Capital (25%)", `Cost at ${ep12P(now.rate_pct, 0)}`, "Present value"], rows, tones: ["factor", "paid", "ultimate", "case", "reserve"], left: true, size: 30, step: 62 });
  return g;
}

/** Episode 12, scene 8: risk margins. */
export const ep12Scene8 = {
  id: "ep12-s8",
  title: "A margin for risk",
  kind: "film",
  setup(ctx) {
    ep12s8State.panels = [ep12s8Bell(ctx), ep12s8Coc(ctx, false), ep12s8Coc(ctx, true)];
  },
  beats: [
    {
      caption: `The best estimate, ${ep12M(ep12Lic.best_estimate)}, is the mean of the possible outcomes: right on average, but real payments land above or below. Whoever carries that risk wants paying for it.`,
      run: (ctx) => ep12Swap(ctx, null, ep12s8State.panels[0]),
    },
    {
      caption: `Solvency II prices risk as a cost of capital: holding capital against unpaid claims costs 6% a year. With illustrative capital of 25% of what is unpaid, the margin is ${ep12M(ep12Coc.now.margin)}.`,
      more: {
        title: "The cost-of-capital method, step by step",
        text: [
          `Still to pay at the start of each year: ${ep12Coc.now.rows.map((r) => `${r.year}: ${ep12M(r.owed)}`).join(", ")}. Capital held, 25%: ${ep12Coc.now.rows.map((r) => ep12M(r.capital)).join(", ")}.`,
          `Cost each year = 6% × capital: ${ep12Coc.now.rows.map((r) => ep12M(r.cost)).join(", ")}. Discount each (${ep12Coc.now.rows.map((r) => ep12D(r.factor)).join(", ")}): ${ep12Coc.now.rows.map((r) => ep12M(r.pv)).join(" + ")} = ${ep12M(ep12Coc.now.margin)}.`,
          "The 25% is a teaching assumption. A real calculation projects the required capital year by year from the insurer's own model; the course does not attempt that.",
        ],
      },
      run: (ctx) => ep12Swap(ctx, ep12s8State.panels[0], ep12s8State.panels[1]),
    },
    {
      caption: `In the Solvency II rules the rate is 6% now and 4.75% from 30 January 2027 (as of ${ep12AsOfNb}). Same capital, smaller margin: ${ep12M(ep12Coc.now.margin)} becomes ${ep12M(ep12Coc.from_2027.margin)}.`,
      more: {
        title: "A rate that changes",
        text: [
          `Solvency II sets technical provisions as best estimate plus risk margin, and the margin by the cost of providing capital. The cost-of-capital rate was 6% in the original rules; an amendment makes it 4.75% from 30 January 2027, and says it must stay between 4% and 5% in future reviews. As of ${ep12AsOf} that is the position the course checked.`,
          `At 4.75% the yearly costs fall to ${ep12Coc.from_2027.rows.map((r) => ep12M(r.cost)).join(", ")} and the margin to ${ep12M(ep12Coc.from_2027.margin)}. The amendment also adjusts how projected capital is reduced over time; the illustration ignores that. Check the current text for a real calculation.`,
        ],
      },
      run: (ctx) => ep12Swap(ctx, ep12s8State.panels[1], ep12s8State.panels[2]),
    },
    {
      caption: `IFRS 17's risk adjustment is the compensation for uncertainty about amount and timing. No technique is named, but the confidence level must be disclosed. At 75%: ${ep12M(ep12Ra.ra)}.`,
      more: {
        title: "A risk adjustment at a confidence level",
        text: [
          "IFRS 17 defines the risk adjustment as the compensation the insurer requires for bearing the uncertainty about the amount and timing of the cash flows that arises from non-financial risk. It does not say how to estimate it, but the insurer must disclose the confidence level the adjustment corresponds to (or, if it uses another technique, state the technique and the confidence level its result corresponds to).",
          `One illustration: assume the outcomes follow a normal curve with the Mack standard error ${ep12M(ep12Ra.se)}. The 75% point is ${ep12Ra.z} standard errors above the mean: ${ep12Ra.z} × ${ep12M(ep12Ra.se)} = ${ep12M(ep12Ra.ra)}. Choose a different level and the answer changes: that is why the level must be disclosed.`,
          `The Solvency II illustration of ${ep12M(ep12Coc.now.margin)} corresponds, on the same curve, to a confidence level of only about ${ep12P(ep12Coc.now.level_pct, 1)}. Because the capital here is a teaching assumption, do not read that as a finding about either framework.`,
        ],
      },
      run: async (ctx) => {
        await ep12Swap(ctx, ep12s8State.panels[2], ep12s8State.panels[0]);
        await ep12Swap(ctx, null, ep12s8State.ra);
      },
    },
  ],
};
