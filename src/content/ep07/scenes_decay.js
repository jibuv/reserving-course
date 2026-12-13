/**
 * scenes_decay.js — episode 7, scene 9: the decay factor (generalised Cape Cod, an
 * introduction): AY2024's ELR with nearby years counting more, worked at D = 0.5, then a
 * slider from D = 0 (the chain ladder) to D = 1 (the Cape Cod).
 */

import { ep07Years, ep07Premium, ep07Cc, ep07Cl, ep07X, ep07F, ep07M, ep07List, ep07Equation } from "./ep07_world.js";
import { sceneFadeIn, sceneText } from "../shared/scene_draw.js";
import { resText } from "../shared/reserving_math.js";

const ep07Dc = ep07X.decay;
const ep07DcEx = ep07Dc.example.find((r) => r.year === ep07Dc.target_year);
const ep07DcStop = (d) => ep07Dc.stops.find((s) => Math.abs(s.decay - d) < 1e-9);
const ep07DcCols = [560, 780, 1000, 1220];
const ep07DcRowY = [230, 290, 350, 410];
const ep07DcUnpaid = ep07Cc.rows.find((r) => r.year === ep07Dc.target_year).unpaid;
const ep07s9State = { rows: [], eqs: [], readout: null, widget: null };
const ep07D = (v) => resText(v, 2);

/** The values a row shows for one stop. */
function ep07DcValues(stop, i) {
  if (i === 0) return stop.rows.map((r) => `${r.distance}`);
  if (i === 1) return stop.rows.map((r) => ep07F(r.power));
  if (i === 2) return stop.rows.map((r) => ep07M(r.weight));
  return stop.rows.map((r) => ep07M(r.paid));
}

/** The totals a row shows for one stop. */
function ep07DcTotal(stop, i) {
  if (i === 2) return ep07M(stop.weight_total);
  if (i === 3) return ep07M(stop.paid_total);
  return "";
}

/** Draw the table rows (hidden) for the worked example. */
function ep07DcTable(ctx) {
  const labels = [`Years from ${ep07Dc.target_year}`, "D to that power", "Used-up × weight", "Paid × weight"];
  const tones = [null, "accent", "premium", "paid"];
  return labels.map((label, i) => {
    const g = ctx.el("g", { style: "opacity:0" });
    sceneText(ctx, g, label, 160, ep07DcRowY[i], { size: 26, tone: tones[i] });
    const cells = ep07DcValues(ep07DcEx, i).map((v, j) => sceneText(ctx, g, v, ep07DcCols[j], ep07DcRowY[i], { anchor: "middle", size: 30, tone: tones[i] }));
    const total = sceneText(ctx, g, ep07DcTotal(ep07DcEx, i), 1440, ep07DcRowY[i], { anchor: "middle", size: 30, tone: tones[i] });
    return { g, cells, total };
  });
}

/** Show one stop in the table and the readout. */
function ep07DcShow(stop) {
  ep07s9State.rows.forEach((row, i) => {
    ep07DcValues(stop, i).forEach((v, j) => { row.cells[j].textContent = v; });
    row.total.textContent = ep07DcTotal(stop, i);
  });
  const [a, b, c] = ep07s9State.readout.lines;
  a.textContent = `D = ${ep07D(stop.decay)}`;
  b.textContent = `AY${ep07Dc.target_year} ELR ${ep07F(stop.elr)}`;
  c.textContent = `reserve ${ep07M(stop.reserve)}`;
}

/** Episode 7, scene 9: the decay factor. */
export const ep07Scene9 = {
  id: "ep07-s9",
  title: "The decay factor",
  kind: "film",
  setup(ctx) {
    sceneText(ctx, ctx.root, `Generalised Cape Cod: AY${ep07Dc.target_year}'s ELR with D = ${ep07D(ep07Dc.example_decay)}`, 160, 96, { size: 30 });
    sceneText(ctx, ctx.root, "AED thousands", 160, 128, { cls: "scene-note" });
    ep07Years.forEach((y, j) => sceneText(ctx, ctx.root, `${y}`, ep07DcCols[j], 176, { anchor: "middle", size: 28 }));
    sceneText(ctx, ctx.root, "Total", 1440, 176, { anchor: "middle", size: 28 });
    ep07s9State.rows = ep07DcTable(ctx);
    const readout = ctx.el("g", { style: "opacity:0" });
    readout.lines = [
      sceneText(ctx, readout, "", 1120, 560, { size: 30, tone: "accent" }),
      sceneText(ctx, readout, "", 1120, 606, { size: 30, tone: "premium" }),
      sceneText(ctx, readout, "", 1120, 652, { size: 30, tone: "reserve" }),
    ];
    ep07s9State.readout = readout;
    ep07s9State.widget = ctx.el("g", {});
    ep07s9State.eqs = [];
  },
  beats: [
    {
      caption: `The generalised Cape Cod adds a decay factor, D, from 0 to 1. For AY${ep07Dc.target_year}'s ELR, a year one step away counts D times, two steps D × D, and so on.`,
      more: {
        title: "What the decay factor does",
        text: [
          `In the plain Cape Cod every year's used-up premium counts fully, however far it lies from the year being reserved. The decay factor shrinks the weight of distant years. With D = ${ep07D(ep07Dc.example_decay)}: one year away counts ${ep07F(ep07DcEx.rows[2].power)}, two years ${ep07F(ep07DcEx.rows[1].power)}, three years ${ep07F(ep07DcEx.rows[0].power)} (D × D × D, written D³).`,
          "Each year gets its own ELR, because each sits at a different distance from the others. The idea is that neighbouring years were sold at similar prices to similar customers, so they are better evidence than years long past. It is the exponential decay you met at The Horizon, now applied to weights.",
          "Both the paid and the used-up premium of a year are multiplied by the same weight, then pooled as before.",
        ],
      },
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep07s9State.rows[0].g, 500);
        await sceneFadeIn(ctx, ep07s9State.rows[1].g, 600);
      },
    },
    {
      caption: `AY${ep07Dc.target_year} with D = ${ep07D(ep07Dc.example_decay)}: weighted paid ${ep07M(ep07DcEx.paid_total)} over weighted used-up premium ${ep07M(ep07DcEx.weight_total)}, an ELR of ${ep07F(ep07DcEx.elr)} and a reserve of ${ep07M(ep07DcEx.reserve)}.`,
      more: {
        title: "The worked example",
        text: [
          `Weighted used-up premium: ${ep07DcEx.rows.map((r) => `${ep07M(ep07Cc.used_premium[r.year])} × ${ep07F(r.power)} = ${ep07M(r.weight)}`).join("; ")}. Total ${ep07M(ep07DcEx.weight_total)}.`,
          `Weighted paid: ${ep07DcEx.rows.map((r) => ep07M(r.paid)).join(" + ")} = ${ep07M(ep07DcEx.paid_total)}. ELR ${ep07M(ep07DcEx.paid_total)} ÷ ${ep07M(ep07DcEx.weight_total)} = ${ep07F(ep07DcEx.elr)}. Then BF: ${ep07F(ep07DcEx.elr)} × ${ep07Premium[ep07Dc.target_year]} is ${ep07M(ep07DcEx.expected)}, and ${ep07F(ep07DcUnpaid)} × ${ep07M(ep07DcEx.expected)} = ${ep07M(ep07DcEx.reserve)}.`,
          `Done for every year with D = ${ep07D(ep07Dc.example_decay)}, the ELRs are ${ep07List(ep07Dc.example.map((r) => ep07F(r.elr)))} for AY2021 to AY2024, and the total reserve is ${ep07M(ep07Dc.example_total_reserve)}, between the Cape Cod's ${ep07M(ep07Cc.total_reserve)} and the chain ladder's ${ep07M(ep07Cl.total_reserve)}.`,
        ],
      },
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep07s9State.rows[2].g, 500);
        await sceneFadeIn(ctx, ep07s9State.rows[3].g, 500);
        ep07s9State.eqs.push(await ep07Equation(ctx, ["ELR", "=", [ep07M(ep07DcEx.paid_total), "paid"], "÷", [ep07M(ep07DcEx.weight_total), "premium"], "=", [ep07F(ep07DcEx.elr), "premium"]], { x: 160, y: 510, size: 36 }));
        ep07s9State.eqs.push(await ep07Equation(ctx, ["reserve", "=", [ep07F(ep07DcUnpaid), "factor"], "×", [ep07M(ep07DcEx.expected), "premium"], "=", [ep07M(ep07DcEx.reserve), "reserve"]], { x: 160, y: 580, size: 36 }));
      },
    },
    {
      caption: `Move D yourself. At 1 every year counts fully: the Cape Cod, ${ep07F(ep07DcStop(1).elr)}. At 0 only AY${ep07Dc.target_year} counts, ${ep07F(ep07DcStop(0).elr)}, and BF gives back the chain ladder.`,
      more: {
        title: "From the chain ladder to the Cape Cod",
        text: [
          `${ep07Dc.stops.map((s) => `D = ${ep07D(s.decay)}: ELR ${ep07F(s.elr)}, reserve ${ep07M(s.reserve)}`).join(". ")}.`,
          `At D = 0 the other years get weight 0, so AY${ep07Dc.target_year}'s ELR is its own ratio, paid ÷ used-up, which is its chain-ladder loss ratio. BF with that ELR gives the chain-ladder reserve, ${ep07M(ep07Cl.rows[3].reserve)}; the ${ep07M(ep07DcStop(0).reserve)} here differs only by rounding.`,
          "So D is a dial between trusting each year alone and pooling all years equally. There is no formula for the right D: it is a judgement about how alike the years are, and it should be written down with its reason.",
        ],
      },
      run: async (ctx) => {
        ep07s9State.eqs.forEach((d) => d.group.remove());
        ep07DcShow(ep07DcStop(ep07Dc.example_decay));
        await sceneFadeIn(ctx, ep07s9State.readout, 400);
        const stops = ep07Dc.stops.map((s) => ({ value: s.decay, label: s.decay === 0 ? "0 chain ladder" : s.decay === 1 ? "1 Cape Cod" : ep07D(s.decay) }));
        await ctx.ask({
          type: "slider", root: ep07s9State.widget, prompt: "Move the decay factor", x1: 260, x2: 960, y: 620,
          min: 0, max: 1, step: 0.25, value: ep07Dc.example_decay, stops, format: (v) => `D = ${ep07D(v)}`,
          onChange: (v) => { const s = ep07DcStop(v); if (s) ep07DcShow(s); },
          until: (v, visited) => visited.has(0) && visited.has(1),
        });
      },
    },
  ],
};
